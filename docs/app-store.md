# App Store: publicação do iPhone (28/12/2026)

O app do iPhone sai **provisoriamente na conta Apple Developer da Coutinho Lacerda** (decisão do Daniel em 28/12/2026),
porque a inscrição da Chez Toi como organização ainda está em análise na Apple. Na loja, o vendedor que aparece é
"COUTINHO LACERDA ROCHA DINIZ & ADVOGADOS ASSOCIADOS". Quando a conta da Chez Toi for aprovada, o app passa para ela
por **App Transfer** (App Store Connect › o app › App Information › Transfer App), sem perder avaliações nem usuários.
O passo a passo do EAS está em [eas-setup.md](eas-setup.md); o da Play, em [google-play.md](google-play.md).

## Contas e identificadores

| O quê | Valor |
|---|---|
| Conta Apple | Coutinho Lacerda, Team ID `C9MQDY65H8`, Account Holder: Daniel (login com 2 fatores por SMS) |
| App no App Store Connect | "CHEZ TOI BH App", Apple ID (`ascAppId`) **`6853252191`**, SKU `cheztoibh-app` |
| Bundle ID | `br.cheztoibh.app` (registrado com Push Notifications) |
| Língua principal | Francês; também Inglês (EUA) e Português (Brasil) |
| Build | EAS `8743c457-f26a-45ad-afec-1cb72a019715`, versão 1.0.0, build 2, perfil `production` (produção do Supabase) |
| Credenciais do iOS | No EAS: certificado de distribuição (vence 28/12/2027), perfil de provisionamento e chave de push (APNs) |
| Envio do build | `eas.json` › `submit.production.ios` (`ascAppId` e `appleTeamId`); chave da API do App Store Connect criada pelo EAS (ok do Daniel, 28/12) |

Para mandar um build novo: `npx eas-cli@latest build -p ios --profile production` e depois
`npx eas-cli@latest submit -p ios --profile production --latest` (ou `--auto-submit` no build).

**Na transferência para a conta da Chez Toi:** trocar o `appleTeamId` do `eas.json`, gerar de novo no EAS o
certificado, o perfil e a chave de push na conta nova (`npx eas-cli@latest credentials -p ios`), e revogar na conta da
Coutinho Lacerda a chave da API e a chave de push (Users and Access › Integrations; Certificates, Identifiers & Profiles › Keys).

## O que foi preenchido (28/12/2026)

**App Information.** Nome "CHEZ TOI BH App" nas três línguas (o mesmo da Play). Subtítulos: FR "Votre appart à Belo
Horizonte", EN "Your home in Belo Horizonte", PT "Seu apê em Belo Horizonte". Categorias: Lifestyle e Travel.
Conteúdo de terceiros: **sim, com os direitos** (fotos do Google Places e eventos da Sympla; ok do Daniel em 28/12).

**Classificação etária: 13+** (16+ no Brasil e em mais um país, 15+ na Coreia, pelas regras de cada lugar). Respostas:
conteúdo gerado por usuários, rede social e conversa **sim** (mural, grupos, comentários, conversa das viagens);
álcool "pouco frequente" (bares no guia); informação médica "pouco frequente" (seção Saúde); o resto não.

**Preço e países.** Grátis. 174 países e regiões: todos menos a **China continental** (lá a Apple pede avaliação de
segurança e declaração de IA, que o app não tem). Lançamento **automático depois da aprovação**, como na Play.

**União Europeia (DSA).** Para aparecer na UE, a conta precisa declarar a situação de "trader" (App Compliance ›
Digital Services Act › Set Up, ou Business). O Daniel decidiu declarar trader (28/12): na UE, a página do app mostra
o endereço, o telefone e o e-mail da Coutinho Lacerda. A verificação é por código, feita por ele.

**Privacidade.** Política: `https://housing.cheztoibh.com.br/app/privacidade` (nas três línguas). Nenhum dado usado
para rastrear. Igual à Segurança dos dados da Play, nos nomes da Apple:

| Tipo na Apple | O que é no app | Uso | Ligado ao aluno |
|---|---|---|---|
| Name, Email Address | nome do contrato, login | App Functionality | Sim |
| Other Financial Info | despesas divididas | App Functionality | Sim |
| Coarse Location | carta de BH do recap (fica no celular) | App Functionality | **Não** |
| Emails or Text Messages | conversa das viagens, comentários | App Functionality | Sim |
| Photos or Videos | fotos dos chamados e as mandadas à Charlotte | App Functionality | Sim |
| Customer Support | chamados, feedback, correção da ficha | App Functionality | Sim |
| Other User Content | posts, perfil da comunidade, perguntas à Charlotte, tarefas | App Functionality | Sim |
| Search History | buscas no app | Analytics | Sim |
| User ID, Device ID | conta, token de notificação | App Functionality | Sim |
| Purchase History | pedidos de serviços extras | App Functionality | Sim |
| Product Interaction | telas abertas e ações simples | Analytics | Sim |
| Other Data Types | nascimento e passaporte do primeiro acesso | App Functionality | Sim |

"Purchase History" não está na Play (lá os extras entraram como conteúdo do usuário); alinhar na próxima revisão da Play.

**Página da versão 1.0.0.** Textos promocionais e descrições: os mesmos da Play ([google-play.md](google-play.md), seção 4).
Palavras-chave (até 100 caracteres):

- FR: `logement,étudiants,colocation,Belo Horizonte,Brésil,appartement,échange,résidence,BH,Minas`
- EN: `housing,student,roommates,Belo Horizonte,Brazil,apartment,exchange,residence,BH,Minas Gerais`
- PT: `moradia,estudante,república,Belo Horizonte,apartamento,intercâmbio,colegas,BH,Minas,residência`

Suporte: `https://housing.cheztoibh.com.br`. Copyright: "2026 Chez Toi BH".

**Capturas de tela.** A Apple pede o tamanho médio (iPhone 6,1"/6,3", 1179 × 2556) e reduz para os outros. 8 por
língua, na ordem Accueil, Explorer, Voyage, Maison, Charlotte, Portugais, Communauté, Ménage:
[app-store/capturas/fr/](app-store/capturas/fr/) para o francês e [app-store/capturas/en/](app-store/capturas/en/) para o
inglês e o português. Saíram da versão web do app com a conta de demonstração (como as da Play), numa tela de
430 × 932 com densidade 3 (1290 × 2796), reduzidas com `sips -z 2556 1179` (mesma proporção). Sem iPad
(`supportsTablet: false`).

**Revisão (App Review).** Login obrigatório: `demo@appctbh.test` (a senha é a `TEST_DEMO_PASSWORD` do `.env.local`, o
Daniel digita). Contato: Daniel Leal Lacerda, `cheztoibh@gmail.com` e o telefone dele (só no App Store Connect). Nota
ao revisor, em inglês: app privado dos moradores, sem cadastro público; a conta de teste é fictícia; na primeira
abertura escolher a língua, aceitar as regras e pular as permissões; onde denunciar e bloquear na comunidade (ícone de
alerta ao lado do post ou comentário); onde excluir a conta (iniciais no alto › Delete my account); a Charlotte usa o
Claude, com ciência antes da primeira pergunta.

A Apple **não grava** usuário, contato e nota enquanto "Sign-in required" está marcado e a senha está vazia, e a página
não mostra erro: parece salvo e some ao recarregar. Preencher tudo, a senha junto, e só então Save. Para conferir sem
recarregar, ler no próprio App Store Connect `GET /iris/v1/apps/6853252191/appStoreVersions?include=appStoreReviewDetail`
(a relação vem `null` enquanto nada foi gravado).

**União Europeia (DSA).** A conta da Coutinho Lacerda está declarada como trader (Daniel, 28/12/2026). O endereço, o
telefone e o e-mail que ele informou aparecem na página do app nas lojas da UE e valem para todos os apps dessa conta.
Na App Transfer, a conta da Chez Toi precisa fazer a própria declaração.

## Envio para a revisão (28/12/2026)

- Build 1.0.0 (2) enviado pelo `eas submit` (a chave da API do App Store Connect foi criada nesse passo, papel Admin,
  "[Expo] EAS Submit"), processado pela Apple e escolhido na versão 1.0.0.
- Senha da conta de demonstração digitada pelo Daniel; ficha da revisão conferida no servidor da Apple.
- Chave nova da Anthropic no `appctbh` (Daniel, 28/12): a Charlotte respondeu à Camille em 7 s, com os dados do apê de
  teste (feito à mão: login, `/app-assistant/ask` e logout com a conta de demonstração; não ficou script no repositório).
- **Enviada para a revisão da Apple em 28/12/2026 às 17h28** (Add for Review › Submit for Review, com o ok do Daniel).
  Estado "Waiting for Review"; a Apple fala em até 48 horas e avisa por e-mail. Lançamento automático depois da aprovação.

## Falta

- A resposta da Apple. Se recusar, a mensagem chega no App Store Connect (App Review) e por e-mail.
- TestFlight (não montado).
- A App Transfer para a conta da Chez Toi quando ela for aprovada (ver "Na transferência para a conta da Chez Toi" no começo).
