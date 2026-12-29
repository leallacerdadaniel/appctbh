# Google Play: teste interno e ficha da loja (17/12/2026)

Guia para o Daniel pôr o app no teste interno do Google Play e deixar a ficha pronta para a produção.
Tudo aqui é feito no Play Console (play.google.com/console) com a conta Google da Chez Toi, a da organização
CHEZ TOI BH. O passo a passo do EAS está em [eas-setup.md](eas-setup.md).

**Estado em 17/12/2026:** passos 1, 2, 3 e 8 feitos. URL da produção no EAS (preview e production), chave de envio
criada e guardada no EAS, Firebase com push (seção 7), conta de demonstração (seção 5) e o **.aab para subir na Play:
1.0.0 (4)**, build `caf4e909-9255-41e1-b395-f442d71a8688` em expo.dev › projeto `chez-toi-bh` › Builds (o EAS guarda o
arquivo até 16/01/2027). Não usar os anteriores: o 1.0.0 (2) falhou no lint do Android (traduções do iOS no
`locales/fr.json`, corrigido) e o 1.0.0 (3) não tem push nem entra com a conta de demonstração.

**Estado em 18/12/2026:** passos 1 a 9 feitos, menos a produção. App "CHEZ TOI BH App" (`br.cheztoibh.app`) criado
pelo Daniel; **teste interno no ar** com o versionCode 4 (versão "1.0.0 (1)" na Play, 17/12 19:46) e a lista
"CHEZ TOI APP testers" (2 pessoas; o link de participação sai em Teste interno › Testadores › Copiar link).
As 12 tarefas de configuração do painel estão feitas: o Daniel fez as declarações (seções 3, 5 e 6) e o Claude
fechou a ficha da loja em fr-FR, en-US e pt-BR (seção 4) em 18/12. Até a primeira revisão, quem testa vê o nome
provisório "br.cheztoibh.app (unreviewed)".

**Produção enviada para revisão em 18/12/2026, com o ok do Daniel:** versão de produção com o versionCode 4
(nome "4 (1.0.0)", notas da versão em fr-FR, en-US e pt-BR, lançamento completo), em 177 países e regiões mais
o resto do mundo. As 14 mudanças (produção, ficha nas três línguas e as declarações) estão em "Alterações em
análise" na Visão geral da publicação. O Google fala em até 7 dias. A publicação gerenciada está desligada: o app
entra na loja sozinho quando for aprovado. Na hora do envio a Play pediu também a declaração de **ID de
publicidade**, respondida "Não" (Política › Conteúdo do app; o `app.json` bloqueia o `AD_ID`).

## Na ordem

| # | Quem | O quê | Trava o quê |
|---|---|---|---|
| 1 | Daniel | Dois oks: a URL da produção no EAS (preview e production) e o EAS gerar a chave de assinatura do Android | o build |
| 2 | Daniel (opcional) | Firebase: projeto e app Android `br.cheztoibh.app` (seção 7). Feito antes do build, o push no Android já vem no primeiro | push no Android |
| 3 | Claude | `eas build -p android --profile production`: o .aab fica na página do build no expo.dev | o envio |
| 4 | Daniel | Criar o app no Play Console (seção 1) | tudo abaixo |
| 5 | Daniel | Conteúdo do app: as declarações das seções 3 a 6 (uns 30 min com este guia) | a liberação |
| 6 | Daniel | Teste interno: lista de testadores e o primeiro .aab enviado à mão (seção 2) | a equipe instalar |
| 7 | Equipe | Abrir o link de participação no celular Android, aceitar e instalar pela Play | |
| 8 | Claude | Conta de demonstração no banco de teste (seção 5), pronta em 17/12; vale do build 1.0.0 (4) em diante | a equipe entrar e a revisão da produção |
| 9 | Daniel | Ficha da loja e capturas de tela (seção 4); depois, produção (seção 8), só com o ok dele | a loja aberta |

A Play só aceita o primeiro .aab enviado à mão. Do segundo em diante, `eas submit` manda sozinho
para o teste interno, como rascunho, se houver a conta de serviço (seção 8).

## 1. Criar o app

Play Console › Criar app:

- **Nome do app:** `Chez Toi BH`
- **Idioma padrão:** Français (France) – fr-FR. A maioria dos alunos é francesa; o inglês e o português entram
  como traduções (seção 4).
- **App ou jogo:** App
- **Gratuito ou pago:** Gratuito (não muda depois)
- Marcar as duas declarações (políticas do programa e leis de exportação dos EUA).

## 2. Teste interno

Play Console › Testar e lançar › Testes › **Teste interno**:

1. Aba **Testadores** › Criar lista de e-mails: `Equipe Chez Toi`, com o e-mail da conta Google de cada pessoa da
   equipe (a conta que está no celular Android dela). Salvar. Até 100 pessoas.
2. Aba **Versões** › Criar nova versão:
   - Na primeira vez a Play oferece a **assinatura de apps do Google Play**: aceitar (é o padrão). A Play guarda a
     chave final; a chave do EAS é só a de envio e pode ser trocada se perder.
   - Enviar o `.aab`: baixar em expo.dev › projeto `chez-toi-bh` › Builds › o build Android › Download.
   - Nome da versão: o que a Play sugerir (`1.0.0 (1)`).
   - Notas da versão: `<fr-FR>Première version de test.</fr-FR>`
3. Revisar e **Lançar para o teste interno**.
4. Na aba Testadores, copiar o **link de participação** e mandar à equipe. Cada um abre o link no celular Android,
   toca em "Aceitar" e instala pela Play. O link pode levar algumas horas para funcionar na primeira vez, e o nome e
   a ficha ficam provisórios por até 48 horas.

O teste interno não passa pela revisão da Play. Mesmo assim, conte que a Play pode pedir as declarações da seção 3
antes de liberar a versão: o app usa câmera e localização, que exigem política de privacidade.

## 3. Conteúdo do app (Política › Conteúdo do app)

| Declaração | Resposta |
|---|---|
| Política de privacidade | `https://housing.cheztoibh.com.br/app/privacidade` |
| Anúncios | O app **não** contém anúncios |
| Acesso ao app | Todas ou algumas funcionalidades são restritas › conta de demonstração (seção 5) |
| Classificação do conteúdo | Questionário da seção 6 |
| Público-alvo | **18 anos ou mais**, só essa faixa. Não atrai crianças |
| Apps de notícias | Não |
| Apps de saúde | Nenhum recurso marcado (a seção Saúde é um guia de onde ir em BH, sem função de saúde) |
| Recursos financeiros | O app não oferece recursos financeiros (mostra o aluguel e a chave Pix; não processa pagamento) |
| Apps governamentais | Não |
| ID de publicidade | **Não** usa (o `app.json` bloqueia a permissão `AD_ID`) |
| Segurança dos dados | Seção 3.1 |

### 3.1 Segurança dos dados

Igual à política de privacidade (seções 2 e 4 dela). Nenhum dado é **compartilhado** no sentido da Play:
Supabase, Anthropic (Claude), Expo, Google e Resend trabalham para a Chez Toi (prestadores de serviço), e o que o
aluno publica na comunidade sai por ação dele.

Perguntas gerais:

- O app coleta ou compartilha algum dos tipos de dados? **Sim**
- Todos os dados são criptografados em trânsito? **Sim**
- Como a conta é criada? **Nome de usuário e senha** (a Chez Toi abre a conta, o aluno cria a senha no primeiro acesso)
- Link para pedir a exclusão da conta: `https://housing.cheztoibh.com.br/app/excluir-conta`
- Os usuários podem pedir a exclusão de dados sem excluir a conta? **Sim**, pelo e-mail `cheztoibh@gmail.com`
  (a política responde em 15 dias)

Tipos de dados (todos **coletados**, nenhum compartilhado):

| Tipo na Play | O que é no app | Obrigatório? | Finalidades |
|---|---|---|---|
| Informações pessoais › Nome | nome do contrato | Obrigatório | Funcionalidade do app, Gerenciamento da conta |
| Informações pessoais › Endereço de e-mail | login | Obrigatório | Gerenciamento da conta, Comunicações do desenvolvedor ("esqueci a senha") |
| Informações pessoais › IDs do usuário | identificador da conta | Obrigatório | Funcionalidade do app, Gerenciamento da conta |
| Informações pessoais › Outras informações | nascimento e passaporte no primeiro acesso (comparados com a ficha, sem cópia: marcar **processado de forma efêmera**); perfil da comunidade (escola, cidade, línguas, Instagram) | Obrigatório (primeiro acesso) | Gerenciamento da conta, Prevenção de fraudes e segurança, Funcionalidade do app |
| Informações financeiras › Outras informações financeiras | despesas divididas com os colegas | Opcional | Funcionalidade do app |
| Localização › Local aproximado | carta de BH do recap: posição arredondada (~110 m), fica no celular e vai ao serviço de mapas do Android para dar o nome do bairro | Opcional | Funcionalidade do app |
| Fotos e vídeos › Fotos | fotos dos chamados e as mandadas à Charlotte | Opcional | Funcionalidade do app |
| Mensagens › Outras mensagens no app | posts, comentários, conversa das viagens, perguntas à Charlotte | Opcional | Funcionalidade do app |
| Atividade no app › Interações com o app | telas abertas e ações simples | Obrigatório | Análise |
| Atividade no app › Histórico de pesquisa no app | buscas feitas no app | Opcional | Análise |
| Atividade no app › Outros conteúdos gerados pelo usuário | pedidos, avaliações, pesquisa, tarefas da casa | Opcional | Funcionalidade do app |
| IDs do dispositivo ou outros | token de notificação (Expo push) | Opcional | Funcionalidade do app, Comunicações do desenvolvedor |

Não declarar: contatos, agenda, áudio, saúde, registros de falhas (o app não tem Crashlytics nem Sentry) e
localização exata (a posição é arredondada antes de sair do celular).

## 4. Ficha da loja (Crescer › Presença na loja › Ficha principal)

Detalhes de contato: e-mail `cheztoibh@gmail.com`, site `https://housing.cheztoibh.com.br`.
Categoria: **Estilo de vida**. Tags: moradia, estudantes, Belo Horizonte.

Gráficos (nesta pasta):

- Ícone 512 × 512: [google-play/icone-512.png](google-play/icone-512.png)
- Gráfico de destaque 1024 × 500: [google-play/grafico-de-destaque-1024x500.png](google-play/grafico-de-destaque-1024x500.png)
- Capturas de tela do celular, prontas (17/12/2026): 8 por língua, 1080 × 1920 (9:16), JPEG, na ordem em que sobem:
  Accueil, Explorer, Voyage (Ouro Preto), Maison, Charlotte, Portugais, Communauté, Ménage.
  - Francês, para a ficha fr-FR: [google-play/capturas/fr/](google-play/capturas/fr/)
  - Inglês, para a ficha en-US: [google-play/capturas/en/](google-play/capturas/en/)
  - Português (pt-BR): o app não tem telas em português; subir as em inglês.

  Saíram da versão web do app com a **conta de demonstração** (Camille, dados fictícios do `appctbh`), nunca com a de
  um aluno de verdade: endereço, Wi-Fi e códigos aparecem na tela (os códigos e a senha do Wi-Fi ficam escondidos).
  A foto e o endereço do apê de teste são os de um apartamento da vitrine pública do site. Para refazer: o app web no
  `appctbh` (`npx expo start --web --no-dev --minify` com `EXPO_PUBLIC_APP_API_URL` do dev), tela de 432 × 768 com
  densidade 2,5, sessão e primeira abertura gravadas no `localStorage` (`ctbh.session` com `testAccount: true`,
  `ctbh.lang`, regras, permissões, tour e ciência da Charlotte já vistos).

Nome do app nas três línguas: `Chez Toi BH`. O Daniel escolheu `CHEZ TOI BH App`, e é esse que está na Play.

**Feito em 18/12/2026:** a ficha tem as três línguas (Gerenciar idiomas › en-US e pt-BR), com o mesmo nome, as
descrições abaixo e as 8 capturas na ordem (fr-FR com as francesas; en-US e pt-BR com as inglesas, que estão na
Biblioteca de recursos da Play). Na etapa Avaliação, a **Declaração de recursos de IA** ficou "Não rotular
recursos", com o ok do Daniel: as capturas são telas reais do app, o ícone é o logo e o gráfico de destaque foi
montado do logo, sem gerador de imagem. Salvar a ficha não manda para revisão: as mudanças esperam em Visão geral
da publicação.

Dicas do Play Console: subir várias capturas de uma vez faz elas entrarem na ordem em que terminam de carregar;
subir uma por vez, ou anexar pela Biblioteca de recursos na ordem. Numa língua nova, a primeira captura enviada
substitui as herdadas do francês.

### Français (fr-FR, padrão)

Descrição curta (até 80 caracteres):

```
L’appli des résidents Chez Toi : votre appart, de l’aide et Belo Horizonte.
```

Descrição completa:

```
Chez Toi BH est l’application des étudiants qui habitent dans un appartement Chez Toi à Belo Horizonte. Elle s’ouvre avec le compte que Chez Toi donne à ses résidents.

VOTRE APPART
• Adresse, Wi-Fi, poubelles, règles de la maison et infos de l’immeuble au même endroit
• Loyer, contrat et ménages de votre séjour
• Un problème dans l’appartement ? Envoyez la demande avec une photo et suivez-la jusqu’à la réparation
• Services en plus : ménage, laverie, draps, chef, transfert

ENTRE COLOCS
• Des tâches de la maison qui tournent toutes seules
• Les dépenses partagées : chacun voit ce qu’il doit

CHARLOTTE, VOTRE ASSISTANTE
• Vos questions sur l’appartement, le contrat ou la ville, à toute heure
• Charlotte utilise l’intelligence artificielle Claude (Anthropic). L’appli vous prévient avant la première question

BELO HORIZONTE
• Les sorties de la semaine, les bars et les restaurants les mieux notés près de chez vous
• Voyages au départ de BH, et voyages en groupe avec d’autres résidents
• Premiers pas, portugais du quotidien avec audio, santé, téléphone volé

LA COMMUNAUTÉ
• Le mur des résidents, les groupes et les événements Chez Toi
• Tout est vérifié avant publication ; signaler ou bloquer se fait en un geste

ET AUSSI
• Notifications pour les avis de l’équipe, vos demandes et le loyer
• Pas de publicité, pas de suivi entre applis

L’appli est en français et en anglais.
```

### English (en-US)

Short description:

```
The Chez Toi residents’ app: your apartment, help and Belo Horizonte.
```

Full description:

```
Chez Toi BH is the app for students who live in a Chez Toi apartment in Belo Horizonte, Brazil. You sign in with the account Chez Toi gives its residents.

YOUR APARTMENT
• Address, Wi-Fi, trash, house rules and building info in one place
• Rent, contract and cleanings for your stay
• Something broken? Send a request with a photo and follow it until it is fixed
• Extra services: cleaning, laundry, bed linen, chef, airport transfer

WITH YOUR ROOMMATES
• House chores that rotate on their own
• Shared expenses: everyone sees what they owe

CHARLOTTE, YOUR ASSISTANT
• Questions about the apartment, the contract or the city, any time
• Charlotte uses Claude, Anthropic’s artificial intelligence. The app tells you before your first question

BELO HORIZONTE
• What’s on this week, bars and the best-rated restaurants near home
• Trips from BH, and group trips with other residents
• First steps, everyday Portuguese with audio, health, stolen phone

THE COMMUNITY
• The residents’ wall, groups and Chez Toi events
• Everything is checked before it goes live; report or block in one tap

AND ALSO
• Notifications for team notices, your requests and rent
• No ads, no tracking across apps

The app is in French and English.
```

### Português (pt-BR)

Descrição curta:

```
O app dos moradores da Chez Toi: seu apê, ajuda e Belo Horizonte.
```

Descrição completa:

```
Chez Toi BH é o app dos estudantes que moram num apartamento da Chez Toi em Belo Horizonte. Ele abre com a conta que a Chez Toi dá aos moradores.

SEU APÊ
• Endereço, Wi-Fi, lixo, regras da casa e informações do prédio num lugar só
• Aluguel, contrato e faxinas da sua estadia
• Algo quebrou? Mande o pedido com foto e acompanhe até o conserto
• Serviços extras: faxina, lavanderia, roupa de cama, chef, transfer

ENTRE COLEGAS DE APÊ
• Tarefas da casa que fazem o rodízio sozinhas
• Despesas divididas: cada um vê quanto deve

CHARLOTTE, SUA ASSISTENTE
• Perguntas sobre o apartamento, o contrato ou a cidade, a qualquer hora
• A Charlotte usa o Claude, a inteligência artificial da Anthropic. O app avisa antes da primeira pergunta

BELO HORIZONTE
• O que fazer na semana, bares e os restaurantes mais bem avaliados perto de casa
• Viagens saindo de BH e viagens em grupo com outros moradores
• Primeiros passos, português do dia a dia com áudio, saúde, celular roubado

A COMUNIDADE
• O mural dos moradores, grupos e os eventos da Chez Toi
• Tudo é conferido antes de aparecer; denunciar ou bloquear com um toque

E MAIS
• Notificações dos avisos da equipe, dos seus pedidos e do aluguel
• Sem anúncios, sem rastreamento entre apps

O app é em francês e inglês.
```

## 5. Conta de demonstração

**Pronta desde 17/12/2026 (decisão do Daniel: no banco de teste, a produção fica intacta).**

- **E-mail:** `demo@appctbh.test`. **Senha:** no `.env.local` da pasta do app, linha `TEST_DEMO_PASSWORD` (fora do
  Git; nunca no chat).
- É a Camille Laurent, quarta moradora fictícia do "Apê de teste Savassi" no `appctbh`, com a Léa, o Hugo e a Chloé:
  aluguel, faxinas, despesas, tarefas, mural e viagens de mentira.
- Como funciona: o app manda **todo e-mail `@appctbh.test`** para o projeto de teste (`src/lib/app-api.ts`,
  `isTestAccount`), mesmo no build da loja; o resto vai para a produção. `.test` é um domínio reservado: nenhum aluno
  tem. Vale a partir do build 1.0.0 (4); o build 3 não tem isso.
- A Charlotte e a moderação da comunidade só respondem na demo quando houver uma `ANTHROPIC_API_KEY` válida no
  `appctbh` (a de lá é recusada desde 27/11/2026). O Daniel põe a chave em Supabase › `appctbh` › Edge Functions › Secrets.
- A estadia de teste vai até 31/01/2027 e o acesso até 30 dias depois. Antes de 02/03/2027, prolongar no `appctbh` as
  datas do aluguel `…0010`, dos 4 moradores e o `access_end` de `app_settings`, senão a demo para de entrar.
- Se a conta parar de entrar (um revisor trocou a senha ou excluiu a conta), recriar no `appctbh` e trocar a senha na Play.

Na Play, **Conteúdo do app › Acesso ao app** › Todas ou algumas funcionalidades são restritas › Adicionar instruções:

- Nome: `Compte de démonstration`
- Nome de usuário: `demo@appctbh.test`
- Senha: a do `.env.local`
- Outras informações: `The app is only for Chez Toi BH residents. This demo account shows a fictitious apartment and roommates. On first launch, choose a language, accept the house rules and skip the permissions.`

A mesma conta serve para a equipe testar o build e para as capturas de tela (seção 4). Para ver os dados reais, a
equipe precisa da conta de um aluno de verdade.

## 6. Classificação do conteúdo (questionário IARC)

- E-mail de contato: `cheztoibh@gmail.com`
- Categoria: **Todos os outros tipos de app** (o app não é jogo, rede social nem app de notícias; a comunidade é uma parte)
- Violência, sexo, linguagem imprópria, apostas: **Não** em tudo
- Drogas, álcool, tabaco: **Sim, referências a álcool** (a lista de bares e a vida noturna de BH), sem incentivar
  o uso. Responder com franqueza: a classificação pode subir um pouco, e o público já é 18+.
- Os usuários podem interagir ou trocar conteúdo? **Sim** (mural, comentários e grupos, com moderação antes de publicar,
  denúncia e bloqueio)
- O app compartilha a localização do usuário com outros usuários? **Não**
- Compras digitais? **Não** (os extras são pedidos no app e pagos à Chez Toi por fora)
- Acesso livre à internet (navegador)? **Não**

## 7. Firebase (push no Android)

Sem o Firebase o app funciona, só não recebe push no Android (o iOS usa a chave da Apple, que vem com a conta
aprovada). **Feito em 17/12/2026:** projeto `chez-toi-bh-app-69e21` ("CHEZ TOI BH App", plano Spark, conta Google da
Chez Toi), app Android `br.cheztoibh.app` e o `google-services.json` no EAS como variável de arquivo secreta
`GOOGLE_SERVICES_JSON` (preview e production), a partir do build 1.0.0 (4), e a chave FCM V1 da conta de serviço
`firebase-adminsdk-fbsvc@…` no expo.dev (subida pelo Daniel, conferida em `eas credentials`). Os passos abaixo ficam
para refazer, se um dia for preciso.
Com a conta Google da Chez Toi:

1. console.firebase.google.com › Criar projeto `Chez Toi BH app` (Google Analytics: **não**).
2. Adicionar app › Android › pacote `br.cheztoibh.app` › baixar o `google-services.json`.
3. Pôr o arquivo na raiz da pasta do app (`ctbh-app/google-services.json`; o `.gitignore` já o deixa fora do Git) e
   avisar o Claude, que o manda ao EAS como variável de arquivo:
   `npx eas-cli@latest env:create --name GOOGLE_SERVICES_JSON --type file --value ./google-services.json --environment production --visibility secret`
   (e de novo com `--environment preview`). O `app.config.js` usa a variável quando ela existe.
4. Firebase › Configurações do projeto › Contas de serviço › **Gerar nova chave privada** (JSON). Esta é segredo:
   o próprio Daniel sobe em expo.dev › projeto › Credentials › Android › `br.cheztoibh.app` ›
   FCM V1 service account key › Upload. Depois apagar o arquivo do computador.
5. Build novo (o push entra no código nativo; o EAS Update não basta).

Se o push não chegar no Android depois disso: no Google Cloud, a chave de API do `google-services.json` não pode
estar restrita a outro SHA-1. Se estiver restrita, usar o SHA-1 da **chave de assinatura do app** (Play Console ›
Testar e lançar › Configuração › Integridade do app), não o da chave de envio do EAS.

## 8. Depois do teste interno

- **Envio automático** (`eas submit`): Google Cloud do projeto da Play › conta de serviço › chave JSON; no Play
  Console, Usuários e permissões › convidar o e-mail da conta de serviço com permissão de lançar versões. A chave é
  segredo: o Daniel sobe em expo.dev › Credentials › Android › Google Service Account Key. A partir daí
  `npx eas-cli@latest submit -p android --latest` manda para o teste interno como rascunho (`eas.json`).
- **Produção:** só com o ok do Daniel. Contas de organização não precisam do teste fechado com 12 pessoas por 14
  dias (a regra é das contas pessoais criadas depois de 13/11/2023); se o Painel da Play mostrar "Solicitar acesso
  à produção", a regra valeu e é preciso o teste fechado. A primeira revisão de um app novo pode levar vários dias:
  para os alunos terem o app em 01/01/2027, enviar a produção até uns 22/12.
  **Feito em 18/12/2026** (ver o topo). Em 18/12 o Painel mostrava "Criar e publicar uma versão" sem "Solicitar acesso à produção", e o botão "Enviar app
  para revisão" da Visão geral da publicação ficava travado até existir uma versão de produção (o teste interno não
  passa por revisão). Os passos: Produção › Países e regiões (os alunos instalam ainda na França, então não deixar
  só o Brasil) › Criar nova versão › "Adicionar da biblioteca" o versionCode 4 › notas da versão em fr-FR, en-US e
  pt-BR › Avançar › Salvar › Visão geral da publicação › Enviar app para revisão. Com a **publicação gerenciada**
  desativada (como está), o app entra na loja sozinho assim que o Google aprovar; ligada, espera o Daniel clicar em
  Publicar. A conta de demonstração precisa da estadia de teste válida durante a revisão (datas do `appctbh`), e no
  `appctbh` a Charlotte não responde enquanto a `ANTHROPIC_API_KEY` do dev estiver recusada.
- **Atualizações só de JavaScript:** `eas update` no canal `production` (eas-setup.md, seção 7).
