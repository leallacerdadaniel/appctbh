-- 034: ritmo e datas previstas das faxinas no app, e a faxineira de cada faxina (29/12/2026, pedido do Daniel: "traz a
-- frequência e as datas que normalmente seriam feitas pra dentro do app, e a gente vai designando as faxineiras").
-- As faxinas do contrato nascem sem dia (cleaning_records.scheduled_date nulo). Agora o app mostra quando elas
-- normalmente cairiam, sem ninguém digitar nada; a equipe troca o dia por apto, marca e escolhe quem vai em Faxinas.
-- PRODUÇÃO (miucfiiporxhvvbefonh). Só aplicar com o ok do Daniel. Idempotente. Não muda nenhuma linha das tabelas do site:
-- acrescenta uma coluna vazia em cleaning_records, a tabela interna app_cleaning_default_days, um gatilho em
-- apartment_rentals que só escreve nessa tabela, três funções, e troca a app_home_for.

begin;

-- 1. Quem faz cada faxina. A coluna é nova e opcional: as telas de hoje continuam iguais.
alter table public.cleaning_records
  add column if not exists cleaner_id uuid references public.app_cleaners(id) on delete set null;
create index if not exists cleaning_records_cleaner_idx on public.cleaning_records (cleaner_id) where cleaner_id is not null;
comment on column public.cleaning_records.cleaner_id is
  'Faxineira desta faxina, escolhida pela equipe ao marcar (muda de uma faxina para a outra). O aluno vê o nome no app.';

-- 2a. O dia automático de cada contrato, guardado: dividido de segunda a sexta (primeiro os semanais, depois os quinzenais
--     e os mensais, para cada ritmo ficar espalhado). Fica guardado para não mudar quando outro contrato é apagado.
--     Só leitura interna: nem a equipe nem os alunos leem esta tabela direto.
create table if not exists public.app_cleaning_default_days (
  rental_id uuid primary key references public.apartment_rentals (id) on delete cascade,
  weekday smallint not null check (weekday between 1 and 5)
);
alter table public.app_cleaning_default_days enable row level security;
revoke all on public.app_cleaning_default_days from public, anon, authenticated;

insert into public.app_cleaning_default_days (rental_id, weekday)
select r.id, (row_number() over (
         order by (r.status = 'active') desc,
                  case when r.cleaning_frequency in ('semanal', 'weekly') then 1
                       when r.cleaning_frequency in ('quinzenal', 'biweekly') then 2 else 3 end,
                  r.created_at, r.id) - 1) % 5 + 1
from public.apartment_rentals r
where r.cleaning_frequency in ('semanal', 'quinzenal', 'mensal', 'weekly', 'biweekly', 'monthly')
on conflict (rental_id) do nothing;

-- Contrato novo (ou que ganhou ritmo): o dia com menos faxinas entre os contratos ativos. Nunca atrapalha o cadastro.
create or replace function public.app_cleaning_default_day_set()
returns trigger
language plpgsql security definer set search_path to 'public' as $function$
begin
  insert into public.app_cleaning_default_days (rental_id, weekday)
  select new.id, d.d
  from generate_series(1, 5) d(d)
  left join (
    select w.weekday,
           sum(case when r.cleaning_frequency in ('semanal', 'weekly') then 4
                    when r.cleaning_frequency in ('quinzenal', 'biweekly') then 2 else 1 end) as load
    from public.app_cleaning_default_days w
    join public.apartment_rentals r on r.id = w.rental_id and r.status = 'active'
    group by w.weekday
  ) l on l.weekday = d.d
  order by coalesce(l.load, 0), d.d
  limit 1
  on conflict (rental_id) do nothing;
  return null;
exception when others then
  raise warning 'app_cleaning_default_day_set: %', sqlerrm;
  return null;
end;
$function$;
revoke all on function public.app_cleaning_default_day_set() from public, anon, authenticated;

drop trigger if exists app_cleaning_default_day on public.apartment_rentals;
create trigger app_cleaning_default_day
  after insert or update of cleaning_frequency on public.apartment_rentals
  for each row
  when (new.cleaning_frequency in ('semanal', 'quinzenal', 'mensal', 'weekly', 'biweekly', 'monthly'))
  execute function public.app_cleaning_default_day_set();

-- 2. O dia da semana de cada contrato ("vc pode deixar a frequência e uma data qualquer, com a gente podendo ajustar por
--    apto ... dividir os que são às segundas, os que são às terças"), nesta ordem:
--    contract = a equipe escolheu (apartment_rentals.cleaning_day, em Faxinas ou na ficha do apto);
--    history  = o dia que mais se repete nas últimas 6 faxinas com data;
--    auto     = o dia guardado em app_cleaning_default_days (2a).
create or replace function public.app_cleaning_days(p_rentals uuid[])
returns table (rental_id uuid, weekday int, source text)
language sql stable set search_path to 'public' as $function$
  with chosen as (
    -- Sem dia guardado (não deveria acontecer), um dia fixo tirado do id.
    select r.id, coalesce(q.weekday, ('x' || substr(md5(r.id::text), 1, 7))::bit(28)::int % 5 + 1)::int as auto_day,
           case r.cleaning_day when 'segunda' then 1 when 'terca' then 2 when 'quarta' then 3
                               when 'quinta' then 4 when 'sexta' then 5 when 'sabado' then 6 end as contract_day,
           (select mode() within group (order by l.d)
            from (select extract(isodow from k.scheduled_date)::int as d
                  from public.cleaning_records k
                  where k.rental_id = r.id and k.scheduled_date is not null and extract(isodow from k.scheduled_date) <> 7
                  order by k.scheduled_date desc limit 6) l) as history_day
    from public.apartment_rentals r
    left join public.app_cleaning_default_days q on q.rental_id = r.id
    where r.id = any(p_rentals)
      and r.cleaning_frequency in ('semanal', 'quinzenal', 'mensal', 'weekly', 'biweekly', 'monthly')
  )
  select c.id, coalesce(c.contract_day, c.history_day, c.auto_day),
         case when c.contract_day is not null then 'contract' when c.history_day is not null then 'history' else 'auto' end
  from chosen c;
$function$;
revoke all on function public.app_cleaning_days(uuid[]) from public, anon, authenticated;

-- 3. As datas em que as faxinas sem dia marcado normalmente cairiam: 7 dias (semanal), 14 (quinzenal) ou 1 mês (mensal)
--    depois da última com data, no dia da semana do contrato; sem nenhuma com data, a partir da entrada (como o site
--    conta). Feriado passa para o dia útil seguinte. Se o dia previsto já passou sem ninguém marcar, a primeira data
--    fica no passado: a equipe vê o atraso e o app mostra "data a confirmar".
create or replace function public.app_cleaning_plan(p_rentals uuid[])
returns table (cleaning_id uuid, rental_id uuid, planned_date date)
language sql stable set search_path to 'public' as $function$
  with today as (select (now() at time zone 'America/Sao_Paulo')::date as d),
  rental as (
    select r.id, r.start_date, r.end_date, w.weekday,
           case when r.cleaning_frequency in ('semanal', 'weekly') then interval '7 days'
                when r.cleaning_frequency in ('quinzenal', 'biweekly') then interval '14 days'
                else interval '1 month' end as step,
           (select max(k.scheduled_date) from public.cleaning_records k where k.rental_id = r.id) as last_dated
    from public.app_cleaning_days(p_rentals) w
    join public.apartment_rentals r on r.id = w.rental_id
    cross join today
    where r.start_date is not null and coalesce(r.end_date, today.d) >= today.d
  ),
  raw as (
    select r.id, r.end_date, r.weekday, r.last_dated,
           (coalesce(r.last_dated, r.start_date)
            + r.step * (g.i + case when r.last_dated is null then 0 else 1 end))::date as d
    from rental r cross join generate_series(0, 120) g(i)
  ),
  on_weekday as (
    -- Da entrada em diante: o primeiro dia certo a partir dela. Depois de uma faxina: o dia certo mais perto.
    select w.id, w.end_date, w.weekday,
           w.d + case when w.last_dated is null
                      then (w.weekday - extract(isodow from w.d)::int + 7) % 7
                      else (w.weekday - extract(isodow from w.d)::int + 10) % 7 - 3 end as d
    from raw w
    where w.end_date is null or w.d <= w.end_date
  ),
  slot as (
    select s.id, f.d
    from on_weekday s
    cross join lateral (
      select min(x.d::date) as d
      from generate_series(s.d, s.d + 6, interval '1 day') x(d)
      where (extract(isodow from x.d) <= 5 or extract(isodow from x.d) = s.weekday)
        and not exists (select 1 from public.app_holidays h where h.day = x.d::date)
    ) f
    where s.end_date is null or f.d <= s.end_date
  ),
  ranked_slot as (
    -- Começa no último dia que passou sem faxina marcada (se houver); os mais antigos já não interessam.
    select s.id, s.d, row_number() over (partition by s.id order by s.d) as n
    from slot s cross join today
    where s.d >= coalesce((select max(p.d) from slot p where p.id = s.id and p.d < today.d), s.d)
  ),
  undated as (
    select k.id, k.rental_id, row_number() over (partition by k.rental_id order by k.created_at, k.id) as n
    from public.cleaning_records k
    where k.rental_id = any(p_rentals) and k.scheduled_date is null and not coalesce(k.completed, false)
  )
  select u.id, u.rental_id, s.d
  from undated u
  join ranked_slot s on s.id = u.rental_id and s.n = u.n;
$function$;
revoke all on function public.app_cleaning_plan(uuid[]) from public, anon, authenticated;

-- 4. O mesmo para o painel da equipe: uma linha por contrato ativo, com o dia e as datas ({ id da faxina: data }).
create or replace function public.app_team_cleaning_plan()
returns table (rental_id uuid, weekday int, source text, dates jsonb)
language plpgsql stable security definer set search_path to 'public' as $function$
declare
  v_ids uuid[];
begin
  if not (public.has_role(auth.uid(), 'admin') or public.has_role(auth.uid(), 'equipe')) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  v_ids := array(select r.id from public.apartment_rentals r where r.status = 'active');
  return query
    with plan as materialized (select * from public.app_cleaning_plan(v_ids))
    select w.rental_id, w.weekday, w.source,
           coalesce((select jsonb_object_agg(p.cleaning_id, p.planned_date) from plan p where p.rental_id = w.rental_id), '{}'::jsonb)
    from public.app_cleaning_days(v_ids) w;
end;
$function$;
revoke all on function public.app_team_cleaning_plan() from public, anon;
grant execute on function public.app_team_cleaning_plan() to authenticated;

-- 5. app_home_for: igual à 033, com a data prevista e a faxineira de cada faxina; 'cleaner' passa a ser a da próxima
--    faxina marcada (antes era a do apartamento, app_apartment_info.cleaner_id, que ninguém usa mais).
create or replace function public.app_home_for(p_cp uuid)
 returns jsonb
 language plpgsql
 stable security definer
 set search_path to 'public'
as $function$
declare
  v_rental uuid := public.app_rental_for(p_cp);
  v_rentals uuid[] := public.app_rentals_for(p_cp);
  v_today date := (now() at time zone 'America/Sao_Paulo')::date;
  v_in date;
  v_out date;
  v_codes boolean;
  result jsonb;
begin
  if v_rental is null then
    return null;
  end if;

  -- Janela dos códigos de acesso: de 7 dias antes da entrada até o dia da saída (do aluno; sem data, a da locação).
  select min(t.move_in_date), max(t.move_out_date) into v_in, v_out
  from public.rental_tenants t
  where t.rental_id = any(v_rentals) and t.counterparty_id = p_cp and t.is_active;
  v_in := coalesce(v_in, (select min(x.start_date) from public.apartment_rentals x where x.id = any(v_rentals)));
  v_out := coalesce(v_out, (select max(x.end_date) from public.apartment_rentals x where x.id = any(v_rentals)));
  v_codes := v_in is not null and v_today >= v_in - 7 and (v_out is null or v_today <= v_out);

  select jsonb_build_object(
    'student', (select jsonb_build_object('name', coalesce(nullif(trim(s.display_name), ''), c.name), 'email', c.email)
                from public.finance_counterparties c
                left join public.app_students s on s.counterparty_id = c.id
                where c.id = p_cp),
    'must_change_password', (select must_change_password from public.app_students where counterparty_id = p_cp),
    'apartment', jsonb_build_object(
      'title', a.title, 'location', a.location, 'address_complement', a.address_complement,
      'latitude', a.latitude, 'longitude', a.longitude,
      'photo', a.card_image_url, 'photos', to_jsonb(coalesce(a.images[1:12], '{}'::text[])),
      'amenities', to_jsonb(coalesce(a.amenities, '{}'::text[]))
    ),
    'rental', jsonb_build_object(
      'name', r.nickname,
      'semester', r.semester, 'start_date', r.start_date,
      'end_date', (select max(x.end_date) from public.apartment_rentals x where x.id = any(v_rentals)),
      'cleaning_day', r.cleaning_day, 'cleaning_frequency', r.cleaning_frequency,
      'cleaning_time', r.cleaning_time,
      'cleaning_weekday', (select w.weekday from public.app_cleaning_days(array[r.id]) w),
      'currency', case when r.contract_type = 'commission_eur' then 'EUR' else 'BRL' end,
      'contract_rent', case when r.contract_type = 'commission_eur' then r.contract_value_eur else r.monthly_rent end,
      'has_contract', exists (select 1 from public.rental_contracts k
                              where k.rental_id = r.id and k.contract_type = 'tenant' and k.file_path is not null)
    ),
    'tenant', (select jsonb_build_object('move_in_date', min(t.move_in_date), 'move_out_date', max(t.move_out_date),
                                         'rent', (array_agg(t.individual_rent) filter (where t.rental_id = r.id))[1])
               from public.rental_tenants t
               where t.rental_id = any(v_rentals) and t.counterparty_id = p_cp and t.is_active
               having count(*) > 0),
    'info', (select case when v_codes then x
                         else x #- '{building_info,access,door_code}' #- '{building_info,access,gate_code}' end
             from (select to_jsonb(i) - 'updated_by' - 'updated_at' - 'cleaner_id' as x
                   from public.app_apartment_info i where i.apartment_id = a.id) s),
    -- Quem faz a PRÓXIMA faxina marcada (a equipe escolhe em cada faxina; muda de uma para a outra).
    'cleaner', (select case when cl.id is not null then
                         jsonb_build_object('name', cl.name,
                                            'phone', case when cl.share_phone then cl.phone end,
                                            'photo', cl.photo_url) end
                from public.cleaning_records k
                left join public.app_cleaners cl on cl.id = k.cleaner_id and cl.active
                where k.rental_id = any(v_rentals) and not coalesce(k.completed, false) and k.scheduled_date >= v_today
                order by k.scheduled_date, k.scheduled_time nulls last
                limit 1),
    'roommates', coalesce((select jsonb_agg(coalesce(nullif(trim(s.display_name), ''), c.name)
                                            order by coalesce(nullif(trim(s.display_name), ''), c.name))
                           from public.rental_tenants t
                           join public.finance_counterparties c on c.id = t.counterparty_id
                           left join public.app_students s on s.counterparty_id = t.counterparty_id
                           where t.rental_id = r.id and t.is_active and t.counterparty_id <> p_cp), '[]'::jsonb),
    'cleanings', coalesce((select jsonb_agg(jsonb_build_object(
                              'id', k.id,
                              'date', k.scheduled_date, 'time', k.scheduled_time,
                              'completed', k.completed, 'completed_at', k.completed_at,
                              -- Sem data marcada: a data prevista pelo ritmo do contrato (aproximada).
                              'planned', pl.planned_date,
                              'cleaner', cl.name,
                              'feedback_until', greatest(k.scheduled_date, (k.completed_at at time zone 'America/Sao_Paulo')::date) + 7,
                              'feedback', (select jsonb_build_object('rating', f.rating, 'comment', f.comment)
                                           from public.app_cleaning_feedback f
                                           where f.cleaning_id = k.id and f.counterparty_id = p_cp))
                            order by coalesce(k.scheduled_date, pl.planned_date), k.scheduled_time nulls last)
                           from public.cleaning_records k
                           left join public.app_cleaning_plan(v_rentals) pl on pl.cleaning_id = k.id
                           left join public.app_cleaners cl on cl.id = k.cleaner_id and cl.active
                           where k.rental_id = any(v_rentals)), '[]'::jsonb),
    'payments', coalesce((select jsonb_agg(jsonb_build_object('month', m.month_year, 'paid', m.paid) order by m.month_year)
                          from (select p.month_year, bool_and(p.status = 'paid') as paid
                                from public.student_payments p
                                join public.rental_tenants t on t.id = p.tenant_id
                                where t.rental_id = any(v_rentals) and t.counterparty_id = p_cp
                                  and coalesce(lower(p.payment_type), 'rent') = 'rent'
                                group by p.month_year) m), '[]'::jsonb),
    'deposit', (select jsonb_build_object('amount', d.amount - coalesce((select sum(x.amount)
                                                                          from public.security_deposit_deductions x
                                                                          where x.deposit_id = d.id), 0),
                                          'currency', d.currency,
                                          'status', d.status, 'returned_date', d.returned_date)
                from public.security_deposits d
                where d.rental_id = any(v_rentals) and d.counterparty_id = p_cp
                  and coalesce(d.deposit_type, 'student') <> 'owner'
                order by (d.status = 'returned'), d.created_at desc
                limit 1)
  )
  into result
  from public.apartment_rentals r
  join public.apartments a on a.id = r.apartment_id
  where r.id = v_rental;

  return result;
end;
$function$;

revoke all on function public.app_home_for(uuid) from public, anon, authenticated;

commit;

-- Conferir depois de aplicar:
--   select count(*) from public.cleaning_records where cleaner_id is not null;                              -- 0
--   select count(*) from public.app_cleaning_plan(array(select id from public.apartment_rentals where status='active'));
--   select has_function_privilege('authenticated','public.app_cleaning_plan(uuid[])','execute');             -- false
--   select has_function_privilege('anon','public.app_team_cleaning_plan()','execute');                       -- false
