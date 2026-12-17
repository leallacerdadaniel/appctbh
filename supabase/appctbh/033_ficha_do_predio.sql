-- 033 (appctbh) / 009 (produção): a ficha do prédio de cada apto (17/12/2026, aprovada pelo Daniel: "tem aptos que
-- têm lavanderia no prédio, uns têm espaço gourmet ou não, uns têm portaria online, outros presencial" e "no caso de
-- a porta com fechadura eletrônica, temos que pôr o código pro cara poder acessar também").
--
-- Um lugar só para cada coisa:
-- * A vitrine do site (apartments.amenities, em inglês) continua dona de piscina, academia, sauna, varanda e
--   ar-condicionado. app_home_for passa a mandar essa lista ao app e à Charlotte (`apartment.amenities`).
-- * A ficha do app (app_apartment_info.building_info, que a equipe já grava em Informações dos aptos) ganha as chaves
--   abaixo. Nenhuma coluna nova e nenhum grant novo de tabela; a regra app_building_info_ok só aceita o previsto.
--
--   portaria          { type: 'h24' | 'hours' | 'remote' | 'none', from?: 'HH:MM', until?: 'HH:MM', packages?: bool }
--   portaria_whatsapp (já existia) número da portaria
--   access            { door?: 'key' | 'code', door_code?: texto, gate_code?: texto, how?: { fr, en } }
--   laundry           { where: 'apartment' | 'building' | 'both' | 'none', how?: { fr, en } }
--   gourmet           (já existia) espaço reservado pelo app
--   gourmet_building  { name?: { fr, en }, how?: { fr, en } }: tem espaço, mas se reserva com o prédio
--   amenities         o que a vitrine não tem: elevator, bbq, party_room, rooftop, bike, parking, coworking
--
-- Os códigos da porta e do portão só chegam ao aluno de 7 dias antes da entrada até o dia da saída: o app abre até
-- 30 dias depois da saída (para baixar documentos), mas a porta já não é dele. A equipe vê tudo pelo painel.
-- A IA do WhatsApp não recebe os códigos (manda o hóspede olhar no app ou passa para a equipe).

begin;

create or replace function public.app_building_info_ok(b jsonb)
returns boolean
language sql
immutable
set search_path to ''
as $$
  select b is not null
    and jsonb_typeof(b) = 'object'
    and length(b::text) <= 20000
    and (not (b ? 'portaria') or (
      jsonb_typeof(b -> 'portaria') = 'object'
      and coalesce(b -> 'portaria' ->> 'type', '') in ('h24', 'hours', 'remote', 'none')
      and (not (b -> 'portaria' ? 'from') or (b -> 'portaria' ->> 'from') ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$')
      and (not (b -> 'portaria' ? 'until') or (b -> 'portaria' ->> 'until') ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$')
      and (not (b -> 'portaria' ? 'packages') or jsonb_typeof(b -> 'portaria' -> 'packages') = 'boolean')))
    and (not (b ? 'access') or (
      jsonb_typeof(b -> 'access') = 'object'
      and (not (b -> 'access' ? 'door') or (b -> 'access' ->> 'door') in ('key', 'code'))
      and length(coalesce(b -> 'access' ->> 'door_code', '')) <= 40
      and length(coalesce(b -> 'access' ->> 'gate_code', '')) <= 40))
    and (not (b ? 'laundry') or (
      jsonb_typeof(b -> 'laundry') = 'object'
      and coalesce(b -> 'laundry' ->> 'where', '') in ('apartment', 'building', 'both', 'none')))
    and (not (b ? 'gourmet_building') or jsonb_typeof(b -> 'gourmet_building') = 'object')
    -- Ou o app reserva o espaço, ou o prédio: os dois juntos confundiriam o aluno.
    and not (b ? 'gourmet' and b ? 'gourmet_building')
    and (not (b ? 'amenities') or (
      jsonb_typeof(b -> 'amenities') = 'array'
      and not exists (
        select 1 from jsonb_array_elements(b -> 'amenities') e
        where jsonb_typeof(e) <> 'string'
           or (e #>> '{}') not in ('elevator', 'bbq', 'party_room', 'rooftop', 'bike', 'parking', 'coworking'))));
$$;

-- A regra roda com o papel de quem grava (o painel grava como authenticated).
revoke all on function public.app_building_info_ok(jsonb) from public, anon;
grant execute on function public.app_building_info_ok(jsonb) to authenticated, service_role;

alter table public.app_apartment_info drop constraint if exists app_apartment_info_building_ok;
alter table public.app_apartment_info
  add constraint app_apartment_info_building_ok check (public.app_building_info_ok(building_info));

-- app_home_for: igual à 029/006, mais `apartment.amenities` e os códigos de acesso só na janela da estadia.
-- Só troca se a função ainda é a de 27/11 (md5 abaixo) ou já é esta: outra versão no banco para tudo.
do $$
declare
  d text := pg_get_functiondef('public.app_home_for(uuid)'::regprocedure);
begin
  if md5(d) <> '840544535952a959ac98b3901a43d294' and position('v_codes' in d) = 0 then
    raise exception 'app_home_for mudou desde 27/11: conferir antes de aplicar a 033/009';
  end if;
end;
$$;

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
    'cleaner', (select jsonb_build_object('name', cl.name,
                                          'phone', case when cl.share_phone then cl.phone end,
                                          'photo', cl.photo_url)
                from public.app_apartment_info i
                join public.app_cleaners cl on cl.id = i.cleaner_id
                where i.apartment_id = a.id and cl.active),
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
                              'feedback_until', greatest(k.scheduled_date, (k.completed_at at time zone 'America/Sao_Paulo')::date) + 7,
                              'feedback', (select jsonb_build_object('rating', f.rating, 'comment', f.comment)
                                           from public.app_cleaning_feedback f
                                           where f.cleaning_id = k.id and f.counterparty_id = p_cp))
                            order by k.scheduled_date)
                           from public.cleaning_records k where k.rental_id = any(v_rentals)), '[]'::jsonb),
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

-- Igual a antes: só o servidor chama (app-api, app-assistant).
revoke all on function public.app_home_for(uuid) from public, anon, authenticated;

commit;

-- ---------- só no dev (appctbh): o apê de teste com a ficha do prédio completa ----------
update public.app_apartment_info
set building_info = building_info || jsonb_build_object(
  'portaria', jsonb_build_object('type', 'hours', 'from', '07:00', 'until', '22:00', 'packages', true),
  'access', jsonb_build_object(
    'door', 'code', 'door_code', '4821#', 'gate_code', '1357',
    'how', jsonb_build_object(
      'fr', 'Le portail s’ouvre avec le code ; après 22h, l’interphone appelle la portaria à distance. La porte de l’appartement a une serrure électronique : tapez le code puis #.',
      'en', 'The gate opens with the code; after 10 PM the intercom calls the remote front desk. The apartment door has an electronic lock: type the code, then #.')),
  'laundry', jsonb_build_object(
    'where', 'both',
    'how', jsonb_build_object(
      'fr', 'Machine à laver dans la cuisine. La laverie de l’immeuble (sous-sol) marche avec l’appli du syndic, de 8h à 22h.',
      'en', 'Washing machine in the kitchen. The building laundry (basement) works with the condo app, 8 AM to 10 PM.')),
  'amenities', jsonb_build_array('elevator', 'bbq', 'bike')
)
where apartment_id = '00000000-0000-4000-a000-000000000001';

update public.apartments
set amenities = array['Equipped kitchen', 'Wi-Fi', 'TV', 'Laundry', 'Pool', 'Gym', 'Balcony']
where id = '00000000-0000-4000-a000-000000000001';
