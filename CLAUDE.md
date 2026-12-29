@AGENTS.md

# Chez Toi BH: app do morador

App Expo (SDK 58, Expo Router) para os estudantes que moram nos apartamentos da Chez Toi BH.
O painel da equipe mora no **site da Chez Toi** (projeto Lovable "Chez's Lovable"), e site e app
leem o mesmo banco Supabase. Conversa com o dono do projeto em português.

**O app é sempre bilíngue, francês e inglês** (pedido do dono, 08/11/2026: "não se esqueça disso").
Todo texto que o aluno vê vai em `src/i18n/strings.ts` nas duas línguas (o tipo `Strings` acusa a que faltar);
conteúdo que mora fora dele (guia, apps, frases, regras, avisos do painel, respostas da Charlotte) também
tem as duas versões. Nada de texto fixo numa língua só na tela. Exceções de propósito: o português para
mostrar ao motorista ou à portaria e os nomes de marcas.

## O plano de ondas

O plano acordado está em [docs/ondas-app-chez-toi.html](docs/ondas-app-chez-toi.html), publicado como
artefato em https://claude.ai/artifact/LDoCU2oghUbvQDxeFmNv9D (as caixas marcadas lá ficam salvas no
próprio artefato).

1. **Mudou onda, muda o HTML.** Qualquer mudança de escopo, de item ou de estado de onda entra no HTML
   e o artefato é republicado no mesmo link.
2. **O carimbo `span#atualizado` muda junto**, com dia e hora de Brasília, antes de republicar.
3. **Não mudar a quantidade de itens** de uma onda que já tenha marcação. Os IDs são
   `w<onda>-<índice do array>`; tirar ou acrescentar item desloca as marcações. Para mudar escopo,
   reescreva o texto do item ou acrescente no fim.
4. Antes de republicar, ler a versão publicada (as marcações feitas no artefato não estão no arquivo
   local) e levar o bloco `<script id="estado">` dela para o arquivo.
5. Itens com `proposta` são ideias do Claude ainda não aprovadas pelo dono do projeto.

| Onda | O que é | Estado |
|---|---|---|
| 0 | O app demo | **Concluída** (05/11/2026) |
| 1 | Acessos e ambiente | Quase: Lovable, Supabase (admin) e GitHub do site liberados; **banco do app e as 10 funções na produção desde 12/11/2026** (homologação numa cópia passou); **painel no ar no site e segredos das funções na produção desde 13/11/2026**; a `main` do app recebeu a `onda-6-pedidos` em 13/11/2026 (PR #1) |
| 2, 3, 5, 7, 8, 11 | Banco, login, apartamento, faxinas, contas da casa, lugares | **Em parte pelo Arthur (27/10 a 07/11)**: `app-api` + tabelas `app_*`; caixas marcadas no plano em 08/11 |
| 6 | Pedidos e extras | **Pronta no desenvolvimento (08/11/2026)**: branch `onda-6-pedidos`, função `app-requests` e tabelas `app_requests*` só no `appctbh` |
| 5, 7, 9 (parte) | Pix, tarefas da casa, sino de avisos | **Prontos no desenvolvimento (08/11/2026)**: função `app-house`, tabelas `app_chores*`, `app_notices*`, `app_payment_info`, `app_devices` |
| 16 | Assistente de IA | **Pronto no desenvolvimento (08/11/2026)**: função `app-assistant` (Claude Opus 5.5, esforço baixo); falta o segredo `ANTHROPIC_API_KEY` no `appctbh` |
| Visual v3 | Navegação e cara nova (Airbnb + Revolut) | **Pronta no desenvolvimento (08/11/2026)**: abas Accueil · Explorer · Assistente no centro · Maison · Séjour; desenho em https://claude.ai/artifact/F8BRwXetJgskUp4xuh6nLj |
| 3 (resto) | Convite, esqueci a senha, sessão segura, fim do acesso, excluir conta | **Pronto no desenvolvimento (09/11/2026)**: `app-api` v3 e `app-admin` no `appctbh` |
| 14 | Feedback, pesquisa de satisfação, indicação | **Pronto no desenvolvimento (09/11/2026)**: função `app-feedback` |
| 15 | Comunidade: mural, viagens em grupo, eventos, denúncia e bloqueio, IA moderando | **Pronto no desenvolvimento (09/11/2026)**: função `app-community`; falta `ANTHROPIC_API_KEY` |
| 4 (parte) | Painel: preços dos extras e 11 telas do "App do aluno" | **No ar no site desde 13/11/2026** (`main` do site no commit `db965fd0`, publicada pelo Lovable); as 13 telas conferidas no ar com o login da equipe, sem gravar nada |
| Revisões V2 | Segurança, design e tour, lojas | **Feito no desenvolvimento (09/11/2026, noite)**: 021 (limites atômicos, grants, exclusão numa transação), as 9 funções republicadas, tour refeito, ajustes de UX, `app.json`/`eas.json`, abertura animada; resumo em `docs/v2-app-chez-toi.html` |
| 9 (parte) | Push | **Servidor pronto no desenvolvimento (09/11/2026)**: 022 + função `app-push` + `src/lib/push.ts`; chega ao celular só com build nativo, chave APNs e Firebase (`docs/eas-setup.md`) |
| 4 (resto), 9 (resto), 10, 12, 13, 16 a 18 | Ficha do morador e do apartamento, lembretes, chegada, emergência, línguas, lojas | Não iniciadas ou em parte (lojas: .aab Android 1.0.0 (4) pronto no EAS em 17/12/2026, com a produção, push pelo Firebase `chez-toi-bh-app-69e21` e a conta de demonstração; em 18/12/2026 o teste interno da Play está no ar com esse .aab, a ficha da loja em FR/EN/PT e a **produção enviada para revisão do Google** (todos os países, com o ok do Daniel; entra na loja sozinha quando aprovada), ver `docs/google-play.md`; Apple: a conta da Chez Toi segue em análise, então em 28/12/2026 o app do iPhone foi montado **provisoriamente na conta da Coutinho Lacerda** (decisão do Daniel; App Transfer para a Chez Toi depois): "CHEZ TOI BH App", `ascAppId` 6853252191, build 1.0.0 (2), ficha em FR/EN/PT, privacidade, idade 13+, 174 países sem a China continental, trader da UE declarado; **enviado para a revisão da Apple em 28/12/2026 às 17h28**, com o ok do Daniel (entra na loja sozinho quando aprovado); ver `docs/app-store.md`) |

## Onde mora cada coisa (08/11/2026)

- **Código:** repositório `leallacerdadaniel/appctbh` (remoto `origin`); o do Arthur (`arthurhp14/ctbh-app`)
  ficou como remoto `arthur`, só referência. O Arthur parou de mexer no app em 07/11/2026.
  Desde 13/11/2026 a `main` tem todo o trabalho da `onda-6-pedidos` (PR #1, merge `a03f0d2`, feito pelo Daniel no GitHub).
  Em 27/11/2026 a `main` recebeu a `painel-unificado` (PRs #2 e #3, merge `f599424`); trabalho novo sai da `main`.
- **Desenvolvimento:** projeto Supabase **`appctbh`** (`gxhvhacqemdwwebsftcd`, organização Chez Toi BH), com a
  estrutura das tabelas do site que o app lê, as tabelas `app_*`, a `app-api` e dados fictícios.
  SQL em `supabase/appctbh/` (001 estrutura do site, 002 tabelas e funções do app, 003 dados de teste,
  004 a 009 pedidos, assistente, casa e avisos, 010 aceite das regras da casa, 011 faxineira de cada
  apartamento: `app_cleaners` + `app_apartment_info.cleaner_id`; o telefone só sai com `share_phone`;
  012 visitas, encomendas e perfis: `app_visitors`, `app_packages` (gatilho → aviso no sino), `app_profiles`).
  Para marcar uma encomenda como chegada enquanto o painel não tem a tela: `update app_packages set status='arrived'`.
  013 agenda de BH: `app_bh_events` (robô `app-events-sync` todo dia 06:15, fontes em `docs/pesquisa/agenda-bh.md`),
  `app_bh_event_links` (links colados pela equipe: Sympla, 2LIV, Raro, Belotur); esconder evento com `hidden = true`.
  Link da Sympla Bileto (`bileto.sympla.com.br`) não traz dados no HTML: digitar `title`, `starts_at` e `venue` no link.
  Primeira curadoria (26 eventos da Sympla; a 2LIV não tinha nada à venda) em `docs/pesquisa/agenda-bh.md` 7.10.
  014 acesso e conta (`app_password_resets`, `app_account_deletions`, `app_access_until`: saída + 30 dias),
  015 comunidade (mural, comentários, `app_trips`, eventos da Chez Toi com presença, denúncia, bloqueio, suspensão,
  carta aceita, histórico de moderação; a equipe decide por `app_team_moderate` e `app_team_suspend`),
  016 feedback, pesquisa de satisfação e indicação (`app_feedback`, `app_surveys`, `app_referral_*`),
  017 políticas da equipe para o painel (pedidos, fotos dos chamados, faxineira, leituras dos avisos),
  018 dados fictícios da comunidade (posts de Hugo e Chloé, viagem a Ouro Preto, apéro de boas-vindas).
  020 primeiro acesso ligado à ficha do site (`app_first_access_attempts`, `app_profile_corrections`,
  `app_students.activated_at`; passaporte e dados fictícios para Hugo e Chloé testarem).
  019 nenhum link no que o aluno escreve (`app_has_link` + regras `*_no_links` em todas as tabelas de texto livre) e a
  conversa da viagem (`app_community_comments.trip_id`); a coluna do link do WhatsApp das viagens saiu (019b).
  021 segurança (09/11/2026): limites atômicos (`app_rate_take`, `app_reset_take_attempt`, `app_assistant_reserve`),
  `app_session_state` (fim do acesso em toda função), `app_account_delete` (tudo numa transação), `app_assistant_reports`,
  e **nenhum grant para anon** nas `app_*`; `authenticated` só tem o que os hooks do painel usam (tabela nova do app:
  revogar de anon na própria migration; tela nova do painel: dar o grant). Os hashes de senha e código não saem nem para a equipe.
  022 push: `app_devices.lang`, `app_notices.pushed_at`, gatilho em `app_notices` → função `app-push` (segredo no Vault).
  023 datas dos avisos por língua (`app_notice_when`: FR « 19/11 à 19h00 », EN « Nov 19, 7:00 PM »).
  024 a equipe marca como vista a resposta da Charlotte sinalizada (tela "Respostas da Charlotte" do painel).
  025 revisão independente do servidor (10/11/2026): contrato só `contract_type = 'tenant'`; locação `finished` vale
  até 30 dias depois do fim (antes o aluno perdia tudo no checkout); data de BH em `app_rental_for`; aparelhos de
  push desligados quando a sessão cai (`app_students_devices_off`); o aviso nunca falha por causa do push;
  `app_account_delete` mantém suspensão, bloqueios e log sobre o aluno e avisa os membros das viagens dele;
  `app_gourmet_book` (reserva atômica, por prédio); regra de links A–D (igual a `src/lib/no-links.ts`).
  026 painel junto com o site (27/11/2026, aplicada no dev e na produção como `supabase/producao/003_painel_unificado.sql`,
  com o ok do Daniel): a equipe lê `app_cleaning_feedback` e grava Wi-Fi, número, lixo e `building_info` em
  `app_apartment_info` (+ fotos no bucket público `app-apartment-files`, só JPEG); `app_requests.incident_id` liga o
  chamado de manutenção a uma ocorrência do site (`rental_incidents`) e o gatilho `app_incident_resolved` conclui o
  chamado quando a ocorrência é resolvida; `app_payment_info` e `app_settings` só para o papel admin.
  027 o aluno conclui o chamado de manutenção ("C'est réparé", rota `/app-requests/resolve`, função
  `app_request_student_resolve`): o chamado fica concluído "por você", sem aviso no sino para ele, e a ocorrência ligada
  é resolvida. Aplicada no dev e na produção em 27/11/2026 (`supabase/producao/004_aluno_conclui_chamado.sql`, ok do
  Daniel), com `app-requests`, `app-events-sync` e `app-assistant` publicadas nos dois projetos pelo CLI (logado nesta
  máquina desde 27/11; o CLI v3 roda da raiz do repositório e pede `--yes`).
  A conta de teste fica no `.env.local` (fora do Git); a senha da Léa no comentário do `.env.local` não entra mais
  no dev (27/11/2026), a do Hugo (`TEST_HUGO_PASSWORD`) entra.
- **Produção:** banco do site (`miucfiiporxhvvbefonh`), função `bright-service` (a `app-api` do Arthur) e
  tabelas `app_*`. Desde 12/11/2026 (18h08, com aprovação do Daniel): as 53 tabelas `app_*` e funções do banco iguais
  ao dev (`supabase/producao/001_app_do_aluno.sql`, uma transação, sem dados de teste), `pg_net`, bucket
  `app-request-photos`, agenda das 06:15, as duas senhas internas no Vault (`002_segredos_internos.sql`) e as 10
  funções do app publicadas com os mesmos nomes do dev. O site ficou igual (mesmas 80 tabelas, 51 funções e 192
  políticas, conferido por impressão digital antes e depois). A `bright-service` continua no ar, sem mudança.
  Em 13/11/2026 o Daniel pôs os segredos das funções (`ANTHROPIC_API_KEY`, `RESEND_API_KEY`, `RESEND_FROM`). A chave do
  Resend é de uma conta nova com o domínio verificado e vale também para os e-mails do próprio site (`send-email`,
  `send-password-reset`, `send-confirmation-email`, que usam `EMAIL_FROM`).
  **Nunca escrever no banco do site** sem aprovação do Daniel: lá só leitura do catálogo.
  Nunca escrever em `rental_tenants` nem `apartment_rentals` (gatilho refaz mensalidades e faxinas).
- O conector Supabase desta conta escreve nos dois projetos: conferir o `project_id` antes de cada
  `apply_migration`, `execute_sql` ou `deploy_edge_function`.
- O app fala só com a `app-api` (`src/lib/app-api.ts`), endereço em `EXPO_PUBLIC_APP_API_URL` no `.env.local`.
- Navegação v3 (aprovada em 08/11/2026, substitui a "por tarefa"): abas Accueil, Explorer, Maison e Séjour
  (`src/app/(tabs)/`), com o botão vermelho da Assistente no centro da barra (`src/components/tab-bar.tsx`,
  não é aba). A Agenda virou página (`src/app/calendar.tsx`). Abas têm o `TabHeader` (iniciais, pergunta à IA,
  sino) num canvas claro; telas empurradas mantêm a barra vermelha com o logo. SOS fica nos atalhos do Início.
  O Início da chegada (foto e 5 passos) aparece de 7 dias antes a 14 dias depois da chegada; para ver no
  simulador, abrir `exp://localhost:8081/--/?welcome=1`.
- Funções do app no `appctbh`: `app-api` (login e dados, com a correção da data de saída; desde 09/11 também
  "esqueci a senha", excluir a conta e o fim do acesso 30 dias depois da saída), `app-requests`, `app-house`,
  `app-assistant`, `app-community` (comunidade, com a IA moderando) e `app-feedback` (feedback, pesquisa,
  indicação). Todas usam o mesmo token; o app chega a elas por `houseApi`, `requestsApi`, `assistantApi`,
  `communityApi`, `feedbackApi` em `src/lib/app-api.ts`. A `app-admin` é do painel (JWT da equipe, papéis
  admin e equipe): lista alunos, convida (senha provisória mostrada uma vez), desliga e religa; nova senha para quem já
  tem senha só pelo papel admin. A `app-push` (sem JWT, segredo no cabeçalho) manda os avisos novos pela Expo Push API.
  Login com limite (10 erros por e-mail e 30 por IP em 15 min), sessão de 60 dias, `/app-api/logout` ao sair.
- Revisão independente de 10/11/2026 (3 revisores, 47 achados, todos corrigidos no dev): funções `app-api` v9,
  `app-house` v9, `app-requests` v6, `app-community` v7, `app-feedback` v6, `app-events` v6, `app-admin` v6,
  `app-assistant` v9. Contrato novo que o app segue: 500 `server` nunca tira da conta (só 401 = sessão recusada,
  `signOut('expired')` sem `/logout`); `change-password` pede `currentPassword` fora da troca obrigatória;
  `expenses` traz `former` (quem saiu) e `expense-save` responde `former`; `links` 400 em todo texto livre;
  `rules-accept` só aceita a versão do servidor (`RULES_VERSION`, mudar nos dois lados); report da Charlotte com
  `signature`. No app: toda chamada tem tempo-limite (`src/lib/app-api.ts`), estado por sessão
  (`src/lib/session-state.ts`), "hoje" de BH (`src/lib/bh-time.ts`), parâmetros de link (`src/lib/params.ts`).
- Testes: `npm test` (jest-expo, 135 testes, roda com o relógio em Paris e em BH) e `npm run test:api` (16 checagens
  de ponta a ponta no dev, só login certo do aluno de teste). O GitHub roda tipos, lint e testes a cada push
  (`.github/workflows/ci.yml`). Charlotte: `node scripts/assistant/build.mjs` regenera a base a partir dos textos do
  app e para se algo sumir; depois publicar `index.ts` e `knowledge.ts` juntos.
- Segredos que faltam no `appctbh` (o dev): para e-mail, `RESEND_API_KEY` + `RESEND_FROM` (na produção estão desde
  13/11/2026). A `ANTHROPIC_API_KEY` do dev foi recusada de 27/11 a 28/12/2026; o Daniel pôs uma nova em 28/12/2026 e a
  Charlotte voltou a responder na conta de demonstração (testado). Posts feitos no dev nesse intervalo ficaram `pending`. Sem e-mail, o "esqueci a senha" vira pedido na tela Acesso ao app do painel. Se a IA falhar ou faltar a chave, o que o
  aluno publica fica `pending` (fora do ar) até a equipe decidir. A Charlotte só relê respostas que ela assinou (`signature`).
- Primeiro acesso (09/11/2026, decisão do Daniel: nascimento + passaporte): `src/app/first-access.tsx` (3 passos:
  quem é você, seus dados da ficha, senha) e as rotas `first-access-verify` e `first-access-complete` da `app-api`.
  A ficha do site (`finance_counterparties`) só é lida; "Corriger" grava em `app_profile_corrections`, que aparece na
  tela Acesso ao app do painel. Só para conta sem senha: quem já tem senha recebe `hasAccount` e vai para o "esqueci a
  senha" (revisão de segurança, 09/11/2026). Telefone e contatos de emergência aparecem mascarados. Senha de teste do Hugo no
  `.env.local` (`TEST_HUGO_PASSWORD`). Login e primeiro acesso usam `src/components/auth-ui.tsx` (foto de BH,
  campos com ícone, botão com o gradiente).
- Login (09/11/2026): sessão no Keychain/Keystore (`expo-secure-store`, migra a de antes); `src/app/forgot-password.tsx`
  (fora do login) e `src/app/account-delete.tsx` (Perfil › Supprimer mon compte). Não sair da conta de teste no
  simulador: entrar de novo pede a senha do `.env.local`.
- Comunidade (09/11/2026, onda 15): `src/app/community/` (mural com Tout le monde / Mon appart, viagens em grupo,
  eventos, carta, denúncia, bloqueio), entradas em Maison (tile 🤝) e Explorer › Voyages ("Partir en groupe").
  A carta (`COMMUNITY_TERMS_VERSION` em `src/lib/community.ts` e na função) é pedida antes do primeiro post.
  Decisão do Daniel: a IA modera e a equipe participa; 3 denúncias escondem o conteúdo até a equipe decidir.
- **Nenhum link do aluno, em lugar nenhum** (Daniel, 09/11/2026: "se for malicioso nos complicamos"). Três barreiras:
  o cliente (`src/lib/no-links.ts`, checado em `call()` de `src/lib/app-api.ts` para todo corpo, menos a Charlotte e o
  `track`; erro `links` → `t.common.noLinks`), a `app-community` (erro `links`) e o banco (019). O Instagram do perfil
  continua só como nome de usuário. As viagens não têm mais grupo do WhatsApp: a conversa é dentro do app, só de quem vai.
- Transição em teste (09/11/2026): zoom nativo do iOS 18+ (`Link.AppleZoom`, Expo Router, alfa) dos cartões de destino
  em Explorer › Voyages (`src/components/explorer-content.tsx`) para `src/app/travel/[id].tsx` (`Link.AppleZoomTarget`).
  O filho do `Link asChild` precisa de estilo achatado (`StyleSheet.flatten`).
- Regras da casa obrigatórias (08/11/2026): `src/app/rules-intro.tsx` abre por cima das abas até o aluno
  assinar a versão atual (`RULES_VERSION` em `src/lib/rules-intro.ts`; mudou a regra, sobe a versão). O aceite
  vai para `app_rules_acceptances` pela `app-house` (`rules-status`, `rules-accept`).
- A assistente se chama **Charlotte** (rosto: a mascote de `src/components/charlotte.tsx`). Português no app:
  `src/app/portuguese/` (frases com áudio pelo `expo-speech`, lição, sequência de dias guardada no celular).
- Novidades de 09/11/2026 (desenvolvimento): tour do app com a Charlotte (`src/lib/tour.tsx`, abre uma vez depois
  das regras; refazer em Séjour › Aide), modo sem internet (cópia dos dados em `src/lib/home.tsx`, apagada ao sair),
  cartão para a família (Séjour › Aide), celular roubado (`src/app/phone-stolen/`, fontes em `src/lib/phone-stolen.ts`;
  o 1058 da Vivo foi conferido pelo Daniel em 09/11/2026), retrospectiva (`src/app/recap.tsx`, check-ins "J'y suis allé" no celular),
  visitas, encomendas e perfis (`src/app/house/`). O widget espera o build de desenvolvimento (onda 9).
- Recap mensal (09/11/2026): `src/app/recap/` (central, histórias, linha do tempo, "carte de BH"), dados só no celular
  (`src/lib/journal.ts`: pontos de localização arredondados, fotos do mês, português por mês). Localização só com
  opt-in; os nomes de cidade vêm do geocodificador da Apple/Google (decisão do Daniel em 09/11/2026: manter, avisando
  na tela de opt-in que a posição arredondada passa por esse serviço). Em segundo plano, só com o build da onda 9.
- Pesquisas para as próximas ondas: `docs/pesquisa/agenda-bh.md` (fontes de eventos) e `docs/pesquisa/saude-bh.md`
  (seção Saúde; só publicar o que a equipe confirmar). Seção Saúde pronta em 09/11/2026 (`src/app/health/`,
  `src/lib/health.ts`, entradas no SOS e em Explorer › Pratique) com as respostas da equipe na seção 9 da pesquisa;
  SUS para estrangeiros, seguro da SKEMA e vacinas ficam de fora a pedido da equipe. A Charlotte conhece a seção desde 10/11/2026.
- Mais bem avaliados do Google perto de casa (09/11/2026): `scripts/nearby.py` (`TOP_RATED`: restaurantes, bares e cafés a
  até 15 min a pé, nota ponderada pelo número de avaliações) grava em `app_apartment_places.nearby.topRated`; no app,
  `src/components/top-rated-near-home.tsx` na Explorer, com toque para o Google Maps. Some enquanto o apartamento não tem a lista.
  Em 09/11/2026 o Daniel decidiu seguir sem a chave; **em 27/11/2026 voltou atrás**: chave do Google no projeto
  "Chez Toi BH app" da conta Google da Chez Toi (Places API New + Routes API, só essas duas; a linha `GOOGLE_MAPS_API_KEY`
  fica no `.env.local`). `scripts/nearby.py` foi migrado das APIs antigas (que projeto novo não ativa) para as novas, e
  pede o tempo de carro só acima de 20 min a pé (o que o app mostra). Os **31 apartamentos de 2027/1 foram calculados**
  em 27/11/2026 (Perto de casa, mieux notés e o tempo a pé até os 107 lugares do guia): 13.395 elementos de rota, 778
  buscas por texto, 175 buscas por proximidade. Rodar de novo só para apartamento novo na janela do app (o script pula
  os prontos), quando o guia ganhar lugares (`--force`) ou uma vez por ano. Na produção, sem gravar a chave secreta do
  Supabase: a linha de comando está no topo de `scripts/apartment_places.py`. As fotos do guia (`place-photo`) também
  passaram para a chave da Chez Toi em 27/11/2026: Places API (New), segredo `GOOGLE_PLACES_API_KEY` na produção. O
  segredo antigo `GOOGLE_MAPS_API_KEY` (chave do Arthur) foi apagado da produção em 27/11/2026, com o ok do Daniel.
- Fora de casa, "Autour de moi" (`src/components/around-me.tsx`): botões que abrem o Google Maps buscando onde o aluno está
  (link do Maps, sem chave e sem custo). Busca ao vivo do Google dentro do app foi descartada pelo custo (09/11/2026:
  de US$ 70 a US$ 1.850 por mês para 100 alunos); se voltar, só no toque, com limite por aluno e alerta de gasto.
- Base de conhecimento da IA: `node scripts/assistant/build.mjs` gera
  `supabase/functions/app-assistant/knowledge.ts`; rodar de novo e republicar quando regras ou guia mudarem.
- O site tem o banco de produção fixo no código (`src/integrations/supabase/client.ts`): rodar o site
  localmente mexe em produção.
- Painel do app no site (**no ar desde 13/11/2026**): o grupo "App do aluno" no menu e 11 telas em
  `src/pages/admin/AdminApp*.tsx`, mais "Serviços extras do app"; hooks em `src/hooks/app-panel/` (cliente `appDb`
  tipado à parte: o `types.ts` do site é refeito pelo Lovable a partir de produção). Foi para a `main` do site pela
  branch `app/painel-producao` (merge `db965fd0` sobre a `main` de 12/11), com push do Daniel e publicação no Lovable.
  As tabelas e a `app-admin` já estão na produção; trocar `appDb` por `supabase` só quando o `types.ts` do site tiver
  as tabelas `app_*` (não é preciso para funcionar). Textos de um idioma só que o aluno lê: `team_note` dos pedidos e encomendas e a
  resposta do feedback (a equipe escreve na língua do aluno).
  **Um lugar só para cada coisa** (Daniel, 27/11/2026: "unificar o máximo de coisas possível ... na hora de gerenciar o
  app, aquela aba do painel tem que vir com tudo"). Branch `app/painel-unificado` do site (na `main` do site pelos PRs #9 e #10, merge `47f70efc`, 27/11/2026): as faxineiras e as notas que
  os alunos dão às faxinas moram na tela **Faxinas** (abas Faxineiras e Notas dos alunos; o item Faxineiras do App do
  aluno abre `/admin/cleanings?aba=faxineiras`); os chamados de manutenção do app aparecem em **Ocorrências** ("Registrar
  ocorrência" preenche e liga os dois); telas novas no App do aluno: **Informações dos aptos** (`/admin/app/apartamentos`:
  número, Wi-Fi, lixo FR/EN com fotos, WhatsApp da portaria, espaço gourmet) e **Configurações do app**
  (`/admin/app/configuracoes`, só admin: Pix, banco, IBAN e quem entra no app). Na produção, em 27/11 o Pix estava vazio
  (o app não mostrava como pagar) e só 2 aptos tinham ficha no app. Os dados de pagamento do portal antigo continuam fixos
  em `src/pages/student/StudentPayments.tsx` do site.
  **27/11/2026, produção:** o robô da agenda (`app-events-sync-daily`, 06:15) nunca tinha rodado desde 12/11 (nenhuma
  execução no `cron.job_run_details`); o agendamento foi recriado e o robô rodado à mão, com o ok do Daniel. A **Sympla
  bloqueia robôs no robots.txt** desde ~17/11/2026: o robô respeita e, desde 27/11, usa o título, a data e o local que a
  equipe digita no link (antes ele parava em `not_allowed` e o evento nunca aparecia). O catálogo de extras da produção
  estava vazio: os 5 serviços do dev foram copiados ligados (ménage R$ 120, laverie R$ 45, draps R$ 40, chef R$ 90,
  transfer R$ 180; a equipe revisa em Serviços extras do app).
  **App, 27/11/2026:** visitas escondidas na Maison (telas continuam, TODO); "Un problème ?" sem "(gratuit)"; "Mes
  demandes" em Problèmes · Demandes; Accueil com "Entre colocs" (contas e tarefas) e "Le mur des résidents" (2 últimos
  posts). Depois do teste no celular (27/11, noite): regras sem "Ce qui rend la vie facile ici" (saiu); "Colis" escondido
  na Maison como as visitas (telas continuam, TODO); atalho do Accueil **Voyages** no lugar de Colocs (abre Explorer ›
  Voyages); sem sugestões embaixo da busca da Explorer; Premiers pas mostra todos os apps de uma vez (o link "Toutes les
  applis utiles" saiu); o aviso `Link.AppleZoom … single native child` sumiu com `collapsable={false}` na View de dentro.
  **Explorer mais simples (27/11, noite: "deixa o explore mais simples, tá com muita coisa e pouco intuitivo"):** 5
  categorias que cabem na tela, **Pour vous · Voyages · Sortir · Manger · Pratique** (Culture e Sport entraram em Sortir;
  links antigos `category=culture|sport` caem em Sortir). Pour vous abre nas viagens ("Partir de BH", imperdíveis de
  Minas e do Brasil, e "Partir en groupe"), depois a semana em BH, o coup de cœur e os mieux notés. Sortir: semana,
  bares, "À voir à BH" (só os imperdíveis; a lista inteira em `src/app/attractions.tsx`), festivais e sport. Pratique:
  círculos perto de casa (o toque abre direto a lista do apto; o cartão "Chez moi / Où je suis" saiu porque o toque
  parecia não fazer nada), "L’essentiel" (Premiers pas, português, saúde, celular roubado) e "Autour de moi". Saíram
  "Everyday life", "Getting started", a frase do dia e "À pied de chez vous" (repetiam o resto). **Premiers pas no
  Accueil** (`src/components/first-steps-card.tsx`, `src/lib/first-steps-card.ts`): até o aluno esconder no X ou uma
  semana depois da chegada; continua em Explorer › Pratique.
  **Faxina com os dados do site (27/11):** na produção as faxinas do contrato nascem sem data (`cleaning_records`
  com `scheduled_date` nulo: 161 de 164 em 2027/1) e a equipe marca a data depois. O app conta as sem data
  (`cleaningsToSchedule` em `src/lib/home.tsx`) e mostra o ritmo do contrato (`apartment_rentals.cleaning_frequency`:
  mensal, quinzenal, semanal; outro valor não aparece): "Une fois par mois · date à venir" na Maison e "5 ménages prévus
  dans votre contrat" na tela Ménage, no lugar de "Aucun ménage pour l’instant".
  **Grupos da comunidade (27/11, pedido do Daniel: "comunidade ou é pra todos, ou pra grupos que ele deveria poder
  criar"):** "Mon appart" saiu do mural; um post é para todos (`scope 'all'`) ou para um grupo (`scope 'group'` +
  `group_id`). `app_community_groups` + `app_community_group_members` (032 no dev; `supabase/producao/008_grupos_da_comunidade.sql`,
  aplicada na produção em 27/11/2026 com o ok do Daniel, junto com a `app-community` e a `app-assistant` publicadas).
  Grupos abertos como as viagens: qualquer morador vê e entra; só membros leem e escrevem; post novo avisa os outros
  membros; a IA confere nome e descrição; quem cria edita ou arquiva (`archived`); conta excluída deixa o grupo sem
  criador (`creator_cp` nulo) ou o apaga se ninguém mais estava nele. Rotas `groups`, `group`, `group-save`,
  `group-join`, `group-leave`, `group-archive` e `feed { groupId }` na `app-community`; telas em `src/app/community/groups/`.
  No painel, os grupos entram nas filas de Comunidade e há a aba Grupos (`app_team_moderate` aceita `group`); a 008 já
  está na produção, então o site pode ser publicado (a mudança do painel está na branch `app/painel-unificado` do site). Para olhar o app na web contra o dev sem mexer no Metro
  do simulador: uma cópia da pasta com `node_modules` em link e `.env.local` do dev (o cache do Metro é dividido entre
  os servidores e guarda o endereço embutido; com a mesma pasta, a web foi para a produção).
  **Permissões na abertura (27/11/2026, decisão do Daniel):** depois das regras e antes do tour, uma vez por aluno no
  celular, `src/app/permissions-intro.tsx` explica e pede **notificações** (`requestPushPermission` em `src/lib/push.ts`,
  registra o aparelho na hora) e **localização** (o mesmo opt-in da carta de BH do recap, `enableLocation`). Fora de
  propósito: **rastrear entre apps** (ATT; o app não rastreia, o manifesto diz `NSPrivacyTracking: false` e a política
  do site diz "no tracking") e **rede local** (o aviso que aparece no desenvolvimento é do Expo Go; o app não usa a rede
  local). No Expo Go e no simulador as notificações aparecem como "só no app instalado".
  **Primeira abertura, na ordem** (27/11/2026): língua (`src/app/language-intro.tsx`, uma vez por celular, a pergunta
  nas duas línguas) → regras → permissões → tour da Charlotte. Uma tela por vez, só com as abas
  na frente (`src/lib/first-run.ts`, 29/12/2026): as respostas chegam uma a uma, e abrir a cada resposta empilhava a
  folha da língua. **Maison:** Au quotidien (apto, endereço, Wi-Fi,
  Poubelles, Règles) → Ménage → Colis → Colocs → Résidents. "Poubelles" mostra onde ficam as lixeiras
  (`app_apartment_info.trash_info.where` {fr,en}, campo "Onde fica" na tela Informações dos aptos do painel); sem nada
  preenchido, a linha pede à equipe pelo WhatsApp.
  **Accueil com fotos** (27/11/2026, "a aba inicial tá meio morta"): o cartão "Chez vous" mostra as fotos do apto da
  vitrine do site (`apartments.images`, até 12) em carrossel, com endereço e número por cima; o toque abre a Maison;
  botões "Copier l'adresse" e "Pour le chauffeur". As fotos chegam pela `app_home_for` (`apartment.photos`): 029 no dev,
  `supabase/producao/006_fotos_do_apto.sql` aplicada na produção em 27/11/2026 com o ok do Daniel. A pergunta da língua é uma
  folha pequena por cima do Accueil (`transparentModal`), não mais uma tela inteira.
  **Frequência das tarefas** (27/11/2026): ao criar a tarefa os colegas escolhem Tous les jours (uma pessoa a semana
  toda), Chaque semaine, Toutes les deux semaines ou Chaque mois (`app_chores.frequency`, 031 no dev; na produção
  `supabase/producao/007_frequencia_das_tarefas.sql` e a `app-house` nova, aplicados em 27/11/2026 com o ok do Daniel). O rodízio anda a cada vez que a
  tarefa acontece; nas semanas sem ela, a tarefa não aparece.
  **Aluguel vence todo dia 1** (Daniel, 27/11/2026): o Accueil mostra o aluguel 3 dias antes, no dia 1 ou atrasado.
  **Lembretes e avisos automáticos** (030 no dev, aplicada e testada; na produção o `supabase/producao/005_lembretes.sql`,
  completo e idempotente, aplicado em 27/11/2026 com o ok do Daniel): `app_send_reminders(kind)` pelo pg_cron — 10h: aluguel 5, 3 e 1 dia antes do dia 1 se o mês
  não está pago, véspera da chegada, recap do mês (dia 1), uma semana antes da saída, pesquisa quando a janela abre;
  18h: faxina, feriado (`app_holidays`, gerado de `src/lib/holidays.ts`) e evento da Chez Toi de amanhã (quem confirmou);
  segunda 10h: frase em português da semana (`app_pt_phrases`, de `src/lib/portuguese.ts`). Despesa nova avisa na hora
  os colegas com parte nela (gatilho em `app_expense_shares`). Tudo vira aviso no sino e push para quem tem o app
  instalado, uma vez cada (`app_reminders_sent`). Testar outro dia: `select app_send_reminders('rent', date '2026-10-29')`
  numa transação desfeita. Rodar SQL grande pelo CLI: `npx supabase@latest db query --remote=<ref> -f arquivo.sql --yes`.
- **Ficha do prédio** (17/12/2026, pedido do Daniel: "tem aptos que têm lavanderia no prédio, uns têm espaço gourmet ou não,
  uns têm portaria online, outros presencial" e "no caso de a porta com fechadura eletrônica, temos que pôr o código").
  Um lugar só: piscina, academia, sauna, varanda e ar vêm da vitrine do site (`apartments.amenities`, que antes ninguém
  lia); o resto mora em `app_apartment_info.building_info`: `portaria {type h24|hours|remote|none, from, until, packages}`,
  `access {door key|code, door_code, gate_code, how}`, `laundry {where apartment|building|both|none, how}`,
  `gourmet_building` (reserva com o prédio; `gourmet` continua sendo a reserva pelo app, um ou outro) e `amenities`
  (elevator, bbq, party_room, rooftop, bike, parking, coworking). A regra `app_building_info_ok` (CHECK) recusa o resto.
  `app_home_for` manda `apartment.amenities` e **tira `door_code` e `gate_code` fora da janela da estadia** (7 dias antes
  da entrada até a saída, data de BH). 033 no dev (aplicada, com dados no apto de teste: códigos 4821# e 1357);
  `supabase/producao/009_ficha_do_predio.sql` **aplicada na produção em 17/12/2026, com o ok do Daniel** (as 5 fichas que
  existiam passaram na regra). App: seção "L'immeuble" na Maison
  (`src/app/apartment/building.tsx`, `src/lib/building.ts`, `src/components/building-ui.tsx`) e os códigos em "Au quotidien".
  A Charlotte lê os campos novos nos dados do aluno (prompt e base atualizados; `app-assistant` publicada no dev e na
  produção em 17/12). Site: branch `app/ficha-do-predio` (worktree `../chez-toi-bh-ficha`, commit `90136fc8`, sem push;
  a `whatsapp-ia` dessa branch já foi publicada na produção pelo CLI em 17/12, com o ok do Daniel): tela Informações dos aptos com portaria, acesso,
  roupa, gourmet em 3 opções, áreas comuns e a vitrine só para leitura; "completo" pede portaria (o tipo, não mais o
  WhatsApp) e roupa. IA do WhatsApp: portaria, roupa e áreas comuns contam como "vem do app", e ar-condicionado sai
  sozinho quando a vitrine não tem. **Códigos no WhatsApp** (Daniel, 17/12/2026: "pode ser pergunta do estudante"): a IA do
  WhatsApp recebe os códigos da porta e do portão e os passa ao morador do apto, de 7 dias antes da entrada até a saída
  (no "Testar a IA", o hóspede inventado está na estadia); fora disso manda olhar no app. `whatsapp-ia` publicada na produção
  em 17/12. **Ficha pela mensagem do proprietário** (17/12/2026, pedido do Daniel): bloco no topo da ficha em Informações dos
  aptos; a equipe cola a mensagem em português e a função `read-apartment-message` (Claude Opus 5.5, esforço baixo, fallbacks
  ligados; só `is_staff`; não grava nada) preenche portaria, acesso e códigos, roupa, lixo, gourmet, áreas comuns, Wi-Fi e
  número, com os textos em FR e EN. Só muda o que a mensagem diz; códigos ficam só nos campos de código (nunca nos textos,
  que o app mostra o ano todo). Função publicada na produção em 17/12, com o ok do Daniel; a tela entrou na `main` do
  site pelo PR #40 (merge `ec6d69fb`) e está no ar desde 17/12/2026 (publicada no Lovable, conferida no JavaScript do site). No primeiro uso a API recusou o
  formato (limite de 16 campos com `null`/`anyOf` na saída estruturada; eram 25): a função v2 não tem `null` (texto vazio,
  `"unknown"`, `"yes"`/`"no"`), publicada no mesmo dia; a correção e o rótulo "português, inglês ou francês" entraram na `main` do site
  pelos PRs #41 e #42 (merge `a4e318f9`). **Como usar as áreas comuns** (17/12/2026, "Pode
  criar" do Daniel, depois que o uso da sauna virou nota sem lugar): `building_info.amenities_how {fr, en}` (reserva,
  chave, horários). A regra `app_building_info_ok` não recusa chave nova, então não houve SQL. Preenchido no bloco Áreas
  comuns do painel e pela IA da mensagem; o app mostra em L'immeuble › Équipements; a Charlotte e a IA do WhatsApp leem.
  Site no ar pelos PRs #41 e #42 (publicado no Lovable em 17/12, conferido no JavaScript do site). Publicadas na produção em 17/12, com o ok do Daniel:
  `read-apartment-message` v3, `whatsapp-ia` v14 e `app-assistant` v19 (também no dev).
  **Regras do prédio e faxina na ficha** (17/12/2026, do jeito de atender: fumar, silêncio, visitas e a faxina mudam de
  apto para apto): `building_info.rules {smoking street|building|balcony, quiet_from, quiet_until, guests free|register,
  how {fr,en}}` e `building_info.cleaning {products provided|residents, entry key|someone_home|portaria, how {fr,en}}`;
  ritmo, dia e hora da faxina continuam no contrato (`apartment_rentals`). Sem SQL (a regra não recusa chave nova; quem lê
  confere os valores). Painel: blocos Regras do prédio e Faxina em Informações dos aptos, também preenchidos pela IA da
  mensagem; a Base do WhatsApp conta "Regras do prédio" como vindo do app. App: L'immeuble e Règles mostram as regras
  (`BuildingRules` em `src/components/building-ui.tsx`); Ménage mostra "Comment ça se passe" e esconde a lista de produtos
  quando eles ficam no apto. A Charlotte e a IA do WhatsApp (trechos `[predio]` e `[faxina]`) leem. Apto de teste do dev
  com dados. Na produção em 19/12/2026, com o ok do Daniel: `whatsapp-ia` v16, `read-apartment-message` v4 e
  `app-assistant` v20 (também no dev). Site: na `main` pelo PR #44 (merge `fede2beb`), publicado no Lovable em 19/12/2026
  (conferido no JavaScript do site).
- **Faxinas previstas e faxineira por faxina** (29/12/2026, pedido do Daniel: "traz a frequência e as datas que normalmente
  seriam feitas pra dentro do app, e a gente vai designando as faxineiras"; "deixar a frequência e uma data qualquer, com a
  gente podendo ajustar por apto"). Ninguém digita data: o banco calcula quando cada faxina sem dia cairia, pelo ritmo do
  contrato e pelo dia da semana dele (`apartment_rentals.cleaning_day`, escolhido pela equipe; senão o dia das últimas
  faxinas; senão o automático, dividido de segunda a sexta e guardado em `app_cleaning_default_days` por um gatilho).
  Feriado passa para o dia útil seguinte. `app_cleaning_days` e `app_cleaning_plan` são internas; o painel lê
  `app_team_cleaning_plan()` (só admin e equipe); a `app_home_for` manda `rental.cleaning_weekday` e, em cada faxina,
  `planned` e `cleaner`. A faxineira é da faxina (`cleaning_records.cleaner_id`), não mais do apto: o `cleaner` da
  `app_home_for` é quem vai na próxima faxina marcada, e `app_apartment_info.cleaner_id` ficou sem uso. App: Ménage
  ("Dates prévues", em cinza; dia que passou sem marcar vira "Prochaine date à confirmer"), Maison ("Vers le…") e Agenda;
  o Accueil e os lembretes só com as faxinas marcadas. 034 no dev. **Na produção desde 29/12/2026, com o ok
  do Daniel:** `supabase/producao/010_faxinas_previstas.sql` (pelo CLI; nenhuma linha de faxina ou contrato mudou, conferido
  por impressão digital) e a `app-assistant` (também no dev; testada lá com perguntas em FR e EN: diz o que está marcado e
  o que é aproximado). **App: primeira atualização pelo ar em
  29/12/2026, 19h08** (EAS Update, canal `production`, grupo `9a1fce9d-de50-4560-ab7e-9466fda15e5b`, commit `f69453d`, igual à
  `main` do PR #13; o Daniel escolheu enviar antes da aprovação da Apple), com as regras do prédio de 17/12 junto; para
  voltar ao que veio no build, `npx eas-cli@latest update:roll-back-to-embedded --channel production --runtime-version 1.0.0`.
  **Segunda atualização, 29/12/2026, 19h33** (grupo `e88e26ca-e8d5-4564-b3d8-03858ca8955a`, commit `8b5bc95` da branch
  `app/pergunta-da-lingua`, enviada antes do merge; próxima atualização só depois que ela estiver na `main`): a pergunta da
  língua aparecia duas vezes na primeira abertura.
  **Falta:** o site (branch `faxinas/previstas`: dia por contrato, "prevista … · usar" e faxineira em Faxinas; bloco Faxina
  da ficha só puxa do contrato), que o Daniel publica. Conta em 29/12 na produção: 39 contratos com
  ritmo, 246 faxinas sem dia, 233 com data prevista (as outras cairiam depois do fim do contrato).
- **Admin v2 do site** (26–27/11/2026, protótipo aprovado em https://claude.ai/artifact/R1JMwCP3bKm8CxavZz9KbE): relatório
  no estilo Power BI em `src/components/admin/v2/` do site (menu com os 68 itens antigos em grupos, ⌘K, gráficos, cores
  aplicadas também às telas antigas por `body.av-theme`). Telas novas: Visão geral (`/admin`, mesmo cálculo do Resultado
  Mensal), Metas e OKRs (`/admin/metas`), Venda da empresa (`/admin/venda`, só admin: prontidão + valuation em
  `src/lib/valuation.ts`), Documentos importantes, Corporativo/CMOC (`/admin/corporativo`: ocupantes, CEMIG, lavanderia) e
  Seguros. Primeira parte na `main` do site pelo PR #1; o resto na branch `admin/redesenho-2`.
  Em 27/11 (pedido do Daniel: "refaz o design do admin todo") as ~80 telas restantes foram refeitas no mesmo padrão,
  só apresentação (mesmas consultas e gravações). Guia e peças: `src/components/admin/v2/README.md` e `page.tsx` do site;
  tela modelo `AdminContactForms.tsx`. Caixa **"Coisas que não usamos"** no fim do menu (`NAV_ARCHIVE` em `nav.ts`, só
  sócios): Eventos/Esportes, Tarefas/Kanban/Rotinas, Atas, Aprendizados e o portal antigo do aluno; para voltar uma tela,
  mover o item de grupo. Nomes do menu em português (os antigos seguem na busca ⌘K).
  **Segurança do banco do site, 27/11/2026, com o ok do Daniel** (`supabase/aplicadas/2026-11-27_seguranca.sql` do site):
  nome e contato do proprietário saíram de `apartments` (a vitrine, que qualquer visitante lê) para
  `apartment_owner_info` (só equipe; contador lê); o admin usa `src/lib/apartmentOwnerInfo.ts`. Bucket
  `student-documents` privado (o admin abre por link temporário). Fechadas para visitantes as funções
  `auto_inactivate_expired_rentals`, `verify_student_password`, `log_auth_attempt`, `get_all_users_with_roles` e as de gatilho.
  Ficam abertas de propósito `is_staff`, `has_role`, `is_student`, `get_student_rental_id` (usadas nas regras de acesso) e as do blog.
  Nunca gravar dado pessoal em `apartments`.
  **Avisos da Visão geral** (27/11/2026): cada aviso tem ação que resolve (contas de luz: "Dar baixa" acha o pagamento nos
  lançamentos e liga em `corporate_bills.finance_transaction_id`; vencidos; repasses; mensagens) e um "Ok" guardado em
  `admin_alert_resolutions` (produção, com o ok do Daniel; chave do aviso + impressão digital, volta se aparecer algo novo).
  **Banco de produção, 27/11/2026, com o ok do Daniel:** `corporate_units/occupants/bills`, `goal_cycles/objectives/key_results`
  (+ colunas em `goal_actions`), `sale_items`, `valuation_scenarios`, `company_documents`, buckets `corporate-bills` e
  `company-docs`; SQL em `supabase/aplicadas/` do site (fora de `migrations/`, já registrado no banco). Os 26 ocupantes da
  CMOC (dados pessoais) entraram direto, fora do Git. Contrato CMOC: 19 aptos assinados + aditivos = 21 na My Place
  (`corporate/contract.ts`). Histórico da CEMIG jul–out/2026 carregado das análises do OneDrive (CHEZ TOI › CMOC › My Place › CEMIG).
  **CMOC, 01/12/2026 (Daniel):** o limite de 30 pessoas é só da My Place (o Cláudio Manoel fica fora dele); o 35 (uso
  temporário de quem mora no 73 enquanto ele é consertado) e a loja 07 (cozinha de apoio) não contam nos 21 aptos
  (`CMOC_OUTSIDE_CONTRACT`). O "Apartamento Bradely" não é nosso (o Bradley aluga à parte para a equipe da matriz):
  apagado da produção com os 2 ocupantes, com o ok do Daniel. O antigo morador do 36 saiu em 11/11 (estava duplicado).
  Lista da CMOC de 01/12: 21 na My Place, 2 no Cláudio Manoel; 3 pessoas a confirmar e 2 "new employee" ainda sem
  quarto (nomes só no banco, fora do Git).
  **CMOC, 11/12/2026 (Daniel; branch `admin/cmoc-ajustes` do site, sem push):** o limite do contrato é de **30 aptos**
  (não pessoas), com **1 pessoa por apto**. Como cobramos: com 21 aptos, a CMOC paga R$ 142.730 por mês, sendo R$ 82.800
  direto à Hothel e R$ 59.930 à Chez Toi (a NF do mês); a Chez Toi paga condomínio e IPTU (R$ 1.180 por apto), luz e
  lavagem do enxoval. O 302 do Cláudio Manoel é à parte (R$ 10.200 por fatura, luz incluída até R$ 350). **A luz da loja
  07 nunca é da Chez Toi** (`paid_by = client`, fora das contas). O 16 e o 46 passam para a CMOC em 02/01/2027 e o 76 em
  05/01 (e-mail à CMOC: 2 aptos em 02/01 e 1 em 05/01, sem dizer quais; `CMOC_UNITS_FROM`); até lá a luz deles é de
  estudantes. O 51 e o 55 recebem quem mora no 72 e no 75 durante a reforma da laje (`CMOC_STAND_IN`). Nenhum apto teve
  a luz cortada. As contas da CEMIG foram conferidas com o extrato do Inter (12/09 a 11/12) e corrigidas na produção com
  o ok do Daniel (`supabase/aplicadas/2026-12-11_cmoc_contas_de_luz.sql` do site); contas que já deviam ter chegado e
  não estão no site viram aviso (`missingBills.ts`, de outubro de 2026 em diante). A luz da sala (escritório) também
  sai pela CEMIG no Inter e não é da CMOC.
  **Arthur no site (27–30/11/2026):** PR #11 (`admin/ajustes-27-11`: cores por etapa, chegada salva pelo botão) e PR #14
  (página Hoje, Pagamentos, Caução por cores, saída por apartamento, fuso de São Paulo, check-in pela chegada,
  aniversários) na `main` do site (merge `5c106fe8`, 30/11). Os 2 commits de 29/11 da `admin/ajustes-29-11` (guia de
  skills, plano do PDF de vistoria, `.gitignore`) ficaram fora. Na produção, com o ok do Daniel (30/11): migrações
  `apartment_arrivals.responsible` e aniversário apagado junto com o cliente (`student_birthdays` ON DELETE CASCADE), e as
  funções `student-panel-auth` e `sync-arrival-calendar` publicadas pelo CLI a partir da `main` do site
  (`npx supabase@latest functions deploy <nomes> --project-ref miucfiiporxhvvbefonh --use-api --no-verify-jwt --yes`, da
  raiz do repositório do site). **Desde 19/12/2026 o Lovable publica as funções que chegam pela `main`:** às 16:57 UTC, um
  minuto depois de receber os PRs #45 e #46, ele publicou de novo as 40 funções do site de uma vez (as `app-*` do app
  ficam de fora). Então merge na `main` = funções na produção: só vai para a `main` o que pode ir para a produção, e uma
  função publicada pelo CLI a partir de outra branch volta para a versão da `main` no próximo sync. Migrações: não visto;
  conferir a produção depois de merge com `supabase/migrations`.
- **Assinatura pelo D4Sign no site** (11/12/2026, pedido do Daniel; guia em `docs/d4sign.md` do site): branch
  `contratos/d4sign` (worktree `../chez-toi-bh-d4sign`, sem upstream). Contrato com a conferência "pronto" vai para o D4Sign
  pelo botão "Assinar" da lista de arquivos gerados (estudantes ou proprietário + o grupo da equipe no D4Sign); o webhook
  (`d4sign-webhook`) traz assinou / e-mail não entregue / cancelado / finalizado; finalizado anexa o PDF ao aluguel
  (`rental_contracts`) e passa o Acompanhamento para "Contrato assinado". Tela `/admin/documents/assinaturas` e aviso na
  Visão geral. A documentação do D4Sign fala em **10 chamadas por hora**: o envio anda em passos com fila
  (`d4sign_reserve_call`, pg_cron `d4sign-tick` a cada 10 min). **Na produção desde 11/12/2026, com o ok do Daniel:**
  os segredos `D4SIGN_TOKEN_API` e `D4SIGN_CRYPT_KEY` (o Daniel pôs; nunca pelo chat), o banco
  (`supabase/aplicadas/2026-12-11_d4sign_assinaturas.sql` do site, migration `d4sign_assinaturas`) e as funções `d4sign`
  e `d4sign-webhook`, publicadas pelo CLI; o pg_cron já chama a função (conferido, sem gastar chamada do D4Sign). **O site
  também, desde 11/12/2026:** o Daniel fez push da branch (commits `bb425e0d` e `5cbde7d4`), o PR e publicou no Lovable
  (a rota `documents/assinaturas` aparece no JavaScript do site no ar). Falta escolher o cofre e o grupo em Assinaturas e
  fazer o primeiro envio de teste. Não confirmado sem teste real: conversão do .docx pelo D4Sign e como o grupo aparece no
  documento. A pasta `supabase/.temp/` (o CLI grava lá) entrou no `.gitignore`.
  **A equipe também assina** (11/12/2026, decisão do Daniel, porque no mesmo dia o PR #28 deu os contratos gerados à
  equipe): admin e equipe (`is_staff`) enviam, acompanham, lembram e cancelam; só admin muda cofre, grupo, lembretes e
  limite (a função recusa `options` e `save-settings`) e lê `d4sign_api_calls`. Na produção desde 11/12 (SQL
  `supabase/aplicadas/2026-12-11_d4sign_equipe.sql` e a função `d4sign` publicada); a tela (cartão de configuração só
  para leitura, "Peça a um admin") está na branch `contratos/d4sign-equipe` do site (commit `eb910ed5`),
  publicada pelo Daniel no GitHub e no Lovable em 11/12/2026.
  A `main` local do site ficou atrás do GitHub (sem login no terminal): branch nova sai da última branch já mergeada.
  **Depois do primeiro teste (11/12/2026, o envio funcionou):** o Daniel pediu partes do contrato puxadas do contrato,
  a Chez Toi sempre com as mesmas 2 partes e 2 testemunhas (no lugar do grupo do D4Sign, que não puxava), estudante
  marcado como estrangeiro e documento com foto para estudante e proprietário. Branch `contratos/d4sign-partes` do site
  (commits `5262f5db` e `309e43b4`, sem push): `generated_documents.signers`, `d4sign_settings.team_signers` (nomes e
  e-mails só no banco), testemunha = `act` 5, `docauth` 1. **Na produção desde 11/12/2026, com o ok do Daniel:** o SQL
  `supabase/aplicadas/2026-12-11_d4sign_partes_e_testemunhas.sql`, as funções `d4sign` e `d4sign-webhook` e a lista
  fixa (4 pessoas); a tela também (o Daniel publicou a branch e o Lovable em 11/12, conferido no JavaScript do site).
  Falta testar com um estudante se `docauth` e `foreign` funcionam juntos. Logo e remetente dos
  e-mails: no D4Sign, por cofre (Opções do cofre › Editar logomarca ou remetente); não há campo na API.
  **Todos os documentos da conta** (19/12/2026, pedido do Daniel: "não só os que enviamos, mas todos"): aba "Todos no
  D4Sign" em Assinaturas. A função lê a lista (`GET /documents`, 500 por chamada) uma vez por dia e guarda em
  `d4sign_documents` (nome, cofre, fase; sem datas nem quem assinou); "Ver quem falta" usa 1 chamada por documento; o
  aviso do cofre (Webhook 2.0, um endereço só por cofre, sem como apagar) traz as assinaturas dos documentos criados
  direto no D4Sign. **Pede o Webhook 2.0 ligado na conta** (Opções da conta › Dev (API) › Webhook): os avisos de 11 a
  17/12 chegaram no formato 1.0. Branch `contratos/d4sign-todos` do site (worktree `../chez-toi-bh-d4sign-todos`,
  commits `9cd77938` e `e7a2da41`, sem push). **Na produção desde 19/12/2026, com o ok do Daniel:** o SQL
  `supabase/aplicadas/2026-12-19_d4sign_todos_os_documentos.sql` (versão 20261219162619) e as funções `d4sign` e
  `d4sign-webhook`; a primeira leitura (pg_cron, 13h30) usou 1 chamada e trouxe 257 documentos (6 aguardando
  assinatura, 5 deles criados direto no D4Sign; a conta tem também o cofre "CLRD", com 1). A tela entrou na `main` pelo PR #45 e foi publicada no
  Lovable em 19/12/2026 (conferida no JavaScript do site).
- **WhatsApp com IA no admin do site** (09–11/12/2026; plano em OneDrive › CHEZ TOI › APP - MAISON CAPITAL › APP ›
  "Chez Toi BH plano da IA no WhatsApp.md"; desenho aprovado pelo Daniel em
  `docs/superpowers/specs/2026-12-09-whatsapp-ia-primeira-fase-design.md` do site). Piloto só com os estudantes (a CMOC
  fica fora). Grupo "WhatsApp" no menu do admin v2: **Conversas** (`/admin/whatsapp`: exemplos do código até chegar a
  primeira conversa de verdade, ver o recebimento abaixo), **Base de conhecimento** (`/admin/whatsapp/base`: respostas da casa e
  ficha por apto com 12 assuntos sugeridos, "não se aplica", copiar de outro apto e a chave "IA ligada neste apto", que
  escolhe os aptos do piloto; Wi-Fi, lixo e Perto de casa contam pelo que o app já tem) e **Modelos de mensagem**
  (`/admin/whatsapp/modelos`: 5 modelos PT/FR/EN, situação na Meta, regras da Meta conferidas na edição). "Testar a IA"
  conversa com um hóspede inventado e mostra a resposta, se passaria para a equipe, os itens usados e o custo. Função
  `whatsapp-ia` (Claude Sonnet 5.5, esforço baixo, saída estruturada, `fallbacks: "default"` contra recusa por engano,
  ficha em cache; só a equipe chama; cada chamada fica em `wa_ai_runs`), com a `ANTHROPIC_API_KEY` da produção. Pergunta
  sobre BH a IA manda para o app (Charlotte, Explorer). **Na produção desde 11/12/2026, com o ok do Daniel:**
  `supabase/aplicadas/2026-12-09_whatsapp_primeira_fase.sql` do site (7 tabelas `wa_*`; `wa_places_ready()`, que diz à
  equipe quais aptos têm Perto de casa sem abrir `app_apartment_places`; 5 modelos; 6 respostas da casa copiadas do app,
  marcadas para a equipe revisar) e a função publicada pelo CLI. Teste: resposta da base em francês por US$ 0,012 (grava
  o cache) e emergência passada à equipe por US$ 0,0025 (cache lido). **As telas estão no ar desde
  11/12/2026**: PR #32 do site (branch `whatsapp/primeira-fase`, merge `50c8aec3`), publicado pelo Lovable e conferido em
  `housing.cheztoibh.com.br/admin/whatsapp/base` lendo a produção. Falta: ligar o número, a IA respondendo de verdade, o
  envio dos modelos, a equipe revisar as 6 respostas e preencher a ficha do app dos aptos (em 09/12 nenhum apto alugado
  tinha Wi-Fi, lixo e portaria lá).
  **Recebimento (17/12/2026; decisão do Daniel: parceiro 360dialog, cliente direto, coexistência no número que a equipe
  já usa no app WhatsApp Business).** Virar Tech Provider sozinha travou para empresas na mesma situação (fórum da Meta,
  12/2026) e não tem volta; as plataformas de atendimento (Digisac, RD Conversas, Zenvia, Octadesk, Blip) guardam as
  conversas nelas. A 360dialog repassa tudo no formato da Meta (mensagens, o que a equipe manda pelo celular, o histórico
  de 6 meses uma vez só, os contatos do celular, recibos) para a função `whatsapp-webhook` do site (sem JWT; segredo
  `WA_WEBHOOK_SECRET` no cabeçalho `x-chez-toi-secret`). Ela guarda a entrega como chegou em `wa_webhook_events` (só
  service_role), grava contatos (pelo código da Meta, `wa_user_id`, porque quem adota nome de usuário chega sem telefone),
  conversas e mensagens; 500 faz a 360dialog tentar de novo, sem duplicar. Reconhece o estudante pelo telefone da ficha
  (`supabase/functions/_shared/whatsapp-phone.ts` do site: +33, 06…, brasileiro com e sem o 9; mesmo número em duas fichas
  não liga ninguém) entre as locações ativas ou terminadas há até 60 dias, e liga a conversa ao apartamento. A IA ainda
  não responde e o site ainda não envia. **Na produção desde 17/12/2026, com o ok do Daniel:** migração
  `whatsapp_recebimento` (`supabase/aplicadas/2026-12-17_whatsapp_recebimento.sql` do site) e a função publicada pelo CLI,
  que recusa tudo (500) até o Daniel gravar `WA_WEBHOOK_SECRET` no painel (nunca pelo chat). A tela Conversas lendo as
  conversas de verdade está na branch `whatsapp/recebimento` do site (worktree `../chez-toi-bh-whatsapp`, commits
  `324c2508` e `d0dd642b`, sem push). Testado de ponta a ponta no `appctbh` com tabelas, função e segredo provisórios,
  apagados no fim. As três dúvidas (cobrança em reais, nome sem Meta Verified, plano Regular de € 49) foram por e-mail à
  360dialog em 17/12/2026, mandado pelo Daniel. Ordem para ligar (seção "Segunda fase" do desenho do site): segredo →
  site publicado → moeda fechada com a 360dialog (número em coexistência não troca depois) → celular sem a caixa do
  Business Suite, sem a IA da Meta e sem marketing → Hub (Add channel › "Yes, Business App" › portfólio Chez Toi BH ›
  QR code, permitir histórico e contatos) → webhook no Hub em até 24 h (salvar começa o histórico) → conferir
  `wa_webhook_events`.
  **Ligado em 17/12/2026** (fim da tarde): +55 31 9798-8385 no Hub da 360dialog, plano Regular (cobrança em reais não
  existe lá), WABA `2066156010844366`, `phone_number_id` `1022997597558587`. O histórico de 6 meses chegou enquanto a
  função recusava (401) e se perdeu: o Hub não deixa pedir de novo, e o Daniel decidiu não reconectar. A função responde
  200 na hora e processa depois (`EdgeRuntime.waitUntil`; o que falhou ou travou ganha uma nova tentativa), só aceita o
  número da Chez Toi (`WA_PHONE_NUMBER_IDS`) e não toma o código da Meta de quem usa nome de usuário por telefone
  (`phoneOf`). **Grupos não chegam na coexistência** (a API de grupos da Meta não vale para número do app Business):
  os grupos por apartamento ficam com a equipe; a IA só vê conversa individual.
  **Jeito de atender** (17/12/2026): guia em `docs/whatsapp/jeito-de-atender.md` do site, tirado de 11 conversas
  exportadas pelo Daniel (as exportações são dados pessoais e nunca entram no Git), com as decisões dele (sempre
  "vous", aluguel sempre no dia 1, taxa de adesão de R$ 800, desconto só caso a caso, aviso prévio só no contrato,
  roupa de cama e toalhas lavadas na saída). Na produção em 17/12, com o ok do Daniel: as instruções da `whatsapp-ia`
  com o tom da equipe e 12 respostas da casa (`wa_kb_items.source = 'conversas'`, "das conversas, revisar" na tela;
  `supabase/aplicadas/2026-12-17_whatsapp_respostas_das_conversas.sql` do site). **Modo proprietário** (a IA escreve o
  rascunho e a equipe manda; desenho em `docs/superpowers/specs/2026-12-17-whatsapp-proprietarios-design.md` do site):
  por enquanto só no "Testar a IA" (estudante ou proprietário inventado, com o cenário do pagamento do mês); a
  `whatsapp-ia` recebe `mode: "owner"` e desvia para `whatsapp-ia/owner.ts`; reconhecer o proprietário pelo telefone
  (`apartment_owner_info`) está pronto e testado, mas o webhook ainda não usa. Na produção em 19/12/2026, com o ok do
  Daniel: `supabase/aplicadas/2026-12-17_whatsapp_proprietarios.sql` (`wa_ai_runs.audience` e `can_send_alone`, motivos
  `contract`, `legal`, `upset`, `students`) e a `whatsapp-ia` v16; a tela entrou na `main` do site pelo PR #43 e foi
  publicada no Lovable em 19/12. Respostas do Daniel (19/12/2026): a data do pagamento e o "já saiu" podem ir sozinhos
  (quando o site enviar); primeiro pagamento na véspera da entrada (costuma bater com o contrato); a equipe sempre clica em
  "Confirmar repasses"; **nenhum valor no rascunho** (nem o lançado, nem descontos: o contexto não leva valor à IA); cada
  apto tem o telefone do proprietário; o pedido dos dados do proprietário para o contrato é sempre rascunho (21/12; o
  código já fazia assim, o guia e o desenho mudaram na branch `whatsapp/dados-do-contrato` do site, commit `f4a9c837`,
  sem push). O ajuste do valor entrou na `main` do site pelo PR #46 e na produção
  com a `whatsapp-ia` v18 (publicada pelo Lovable, igual ao commit `b7e7731e`).
- Caminho para a produção (09/11/2026; passos 1 a 4 feitos em 12/11/2026, ver o topo do arquivo): `docs/caminho-producao.md`. Resumo: o código junta na `main` sem conflito; o
  banco é aditivo (9 de 11 tabelas `app_*` iguais, 2 com colunas novas, 43 novas), mas sem 001, dados de teste, a
  `user_roles` da 006 e o fim da 020; a produção não tem `pg_net`; a `bright-service` mudou em 08/11 22h32 fora do repo.
- O trabalho em modo local de 06/11 (extras e pedidos, fatura com extras, lembretes, agenda, tarefas da casa)
  está na branch `arquivo/modo-local-0611`, para portar sobre a `app-api`, uma onda por vez.
- Abertura do app (09/11/2026, ideia do Daniel: "o formato de MG, as letras saem de dentro dele, zoom no mapinha e abre
  a tela como um mapa"): `AppOpening` em `src/components/app-loader.tsx`, por cima de tudo no `_layout.tsx`. O splash
  nativo é o mapa branco de Minas (`assets/brand/minas-white.png`, 112 pt, `#B80A1C`) e a animação começa nesse quadro.
  O mapa é vetor (`src/components/minas-shape.ts`, gerado por `python3 scripts/brand/minas_shape.py` a partir do logo).
- Lojas (09/11/2026): `app.json` sem permissões que o app não usa, manifesto de privacidade, `eas.json` (development,
  preview, production) e o passo a passo em `docs/eas-setup.md` (`eas login`, `eas init`, variáveis no EAS, APNs,
  Firebase, TestFlight). Rascunhos de política e termos em PT/FR/EN em `docs/legal/` ("RASCUNHO para revisão jurídica").
  No site, páginas públicas `/app/privacidade` e `/app/excluir-conta` (`noindex`), texto final de 10/11/2026 (decisão do
  Daniel: canal `cheztoibh@gmail.com`, sem encarregado nomeado por ser agente de pequeno porte, guarda legal de 5 anos,
  12 meses depois do fim do acesso, 6 meses para dados de uso; revisão jurídica depois como atualização). Fonte única:
  `src/content/appLegal.ts` do site. Só as duas páginas foram para a `main` do site (branch `app/paginas-legais`), no ar desde 10/11/2026 18h37; o resto
  do painel foi para a `main` em 13/11/2026.
  A Charlotte pede ciência do uso da IA (Anthropic) antes da primeira pergunta e tem "Signaler cette réponse".
  Contas (09/11/2026): o site oficial é `housing.cheztoibh.com.br` (links de privacidade, exclusão e indicação apontam para lá).
  Apple: D-U-N-S obtido, inscrição como organização enviada pelo Apple ID da Chez Toi, em análise (ainda em 28/12/2026;
  por isso o app do iPhone saiu na conta da Coutinho Lacerda, Team `C9MQDY65H8`, guia em `docs/app-store.md`). Google Play: conta
  da organização CHEZ TOI BH criada na conta Google da Chez Toi (não na pessoal do Daniel); comerciante declarado e documento
  enviado (09/11/2026, em análise); em 17/12/2026 o Daniel avisou que a conta da Play está toda certa (a da Apple
  continua em análise). Guia do teste interno e da ficha da loja: `docs/google-play.md`.
  Expo/EAS (09/11/2026): projeto `@chez-toi-bh/chez-toi-bh` (organização `chez-toi-bh`, logado como `cheztoibh`), ID no
  `app.json` (`extra.eas.projectId`), `expo-updates` com canais `development`/`preview`/`production`, variável
  `EXPO_PUBLIC_APP_API_URL` no EAS: **development no `appctbh`; preview e production na produção**
  (`miucfiiporxhvvbefonh`, desde 17/12/2026, com o ok do Daniel; são duas variáveis com o mesmo nome, uma por grupo de
  ambientes: `env:set` numa delas não mexe na outra). Identificador do app decidido:
  `br.cheztoibh.app` (não muda depois do primeiro envio). **Contas de teste em qualquer build** (17/12/2026, decisão do
  Daniel): todo e-mail `@appctbh.test` entra no `appctbh`, mesmo no build da loja (`isTestAccount`/`setTestBackend` em
  `src/lib/app-api.ts`, guardado na sessão em `src/lib/auth.tsx`). A conta de demonstração das lojas é
  `demo@appctbh.test` (Camille, quarta moradora do apê de teste; senha `TEST_DEMO_PASSWORD` no `.env.local`); nunca criar
  estadia de mentira na produção. Cuidado: `eas init` e `eas update:configure` reescrevem o
  `app.json` inteiro com a configuração calculada (duplicam o manifesto de privacidade); conferir o diff e manter só a
  mudança pretendida. O Metro precisa rodar fora do sandbox (terminal do usuário) para assinar o manifesto do Expo Go. O site foi verificado (09/11/2026): domínio `cheztoibh.com.br` no Search Console da conta Google da
  Chez Toi, por um TXT `google-site-verification` na raiz do DNS (HostGator, dns3/dns4). Não apagar esse TXT.
  O DNS também mostra o Resend já verificado no domínio (`resend._domainkey`, `send.`), usado pelo site.

## Armadilhas conhecidas (08/11/2026)

- O `Simulator.app` não está no Xcode desta máquina: `expo start --ios` falha. Usar
  `npx expo start --localhost` e abrir `exp://localhost:8081` com `xcrun simctl openurl` no iPhone 18 Pro.
  Se o Expo Go do simulador disser "Project is incompatible" (em 17/11/2026 estava o 57.0.9), instalar o 58 que o
  Expo já baixou: `xcrun simctl install booted ~/.expo/ios-simulator-app-cache/Expo-Go-58.0.7.tar.app`. O primeiro
  bundle depois de ligar o simulador leva uns 10 minutos (cache frio).
- O servidor `supabase-cheztoi-leitura` (`.mcp.json`) lê o token de `SUPABASE_CHEZTOI_TOKEN`; o app do
  Claude não carrega o `~/.zshrc`, então a variável tem de ir por `launchctl setenv` (some ao reiniciar).
- O `node_modules` do site nesta máquina tem `@supabase/supabase-js` 2.119, mas o `bun.lock` e o `package-lock.json`
  do site (e o Lovable) usam 2.55.0. Com a 2.119 o admin quebra ("cannot add `postgres_changes` callbacks … after
  `subscribe()`", canal `admin-notifications-realtime` usado em dois lugares). Para testar o painel localmente, instalar
  a versão do lock (`npm install --no-save --no-package-lock @supabase/supabase-js@2.55.0`) numa cópia à parte
  (`git worktree add`), lembrando que o site local lê e escreve na produção.
- Abrir um endereço do admin do site direto (recarregando a página) às vezes volta para a home: corrida antiga em
  `src/hooks/useRoles.tsx` do site (um render sem papéis depois que o login carrega, e o `AdminRoute` manda para `/`).
  Não é do painel do app; tentar de novo abre.
- Tabela nova no `public` (site ou app) nasce com todos os direitos para `anon` e `authenticated`, padrão do Supabase,
  inclusive `TRUNCATE`, que passa por cima do RLS. Na própria migration: `revoke all … from anon, authenticated, public`
  e depois dar só o que as telas usam (visto em 11/12/2026 nas tabelas `wa_*`).
- No Chrome novo, `scrollIntoView` devolve uma Promise: `useEffect(() => el.scrollIntoView())` sem chaves a entrega ao
  React como limpeza e a tela quebra ("destroy is not a function"). Sempre com chaves.
