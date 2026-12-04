# Agendamento

**Agenda online para barbearias, salões e qualquer negócio que atende por horário marcado: cada loja ganha uma página própria de agendamento e um painel para acompanhar a agenda e os clientes.**

> **Projeto de portfólio.** Os dados de demonstração (online e do seed local) são fictícios.
>
> **Autor:** Rennifer Amilton Teixeira · [GitHub](https://github.com/renniferdev) · [LinkedIn](https://linkedin.com/in/rennifer-amilton-teixeira-08983219a)

![CI](https://github.com/renniferdev/agendamento/actions/workflows/ci.yml/badge.svg)
![Node.js 22](https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![React 18](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Prisma-4169E1?logo=postgresql&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-91%20testes-6E9F18?logo=vitest&logoColor=white)

## Demo online

**[Abrir a demo](https://agendamento-rt.vercel.app/recrutador)** (página de agendamento do cliente) · **[Entrar no painel do dono](https://agendamento-rt.vercel.app/login)**

| Perfil | Onde | Acesso |
|---|---|---|
| Dono da loja | [/login](https://agendamento-rt.vercel.app/login) | `recrutadortest@gmail.com` / `Rr120505*` |
| Cliente | [/recrutador](https://agendamento-rt.vercel.app/recrutador) | crie uma conta com dados fictícios |

> No plano gratuito de hospedagem, o primeiro acesso pode levar cerca de 1 minuto para o servidor acordar.
> A loja de demonstração é compartilhada: não cadastre dados pessoais reais.
> A área da plataforma (`/plataforma`) só abre para o e-mail do dono do sistema, via Google, e não está na demo.

Prefere rodar no seu computador? Veja [Como rodar localmente](#como-rodar-localmente-no-windows): o seed cria uma barbearia fictícia completa.

## Capturas de tela

| | |
|---|---|
| ![Agenda do dono com a lista de agendamentos, status e botão para cancelar](docs/img/02-agenda-do-dono.png)<br>**Agenda do dono:** agendamentos por dia, cliente, serviço, status e cancelamento. | ![Formulário de novo agendamento com busca de cliente, serviço, dias e horários livres](docs/img/03-novo-agendamento.png)<br>**Novo agendamento:** o dono marca para quem ligou ou chegou, com busca por nome. |
| ![Lista de clientes da loja com telefone, e-mail e busca](docs/img/04-clientes-da-loja.png)<br>**Clientes:** contato de cada cliente, busca e cópia dos e-mails. | ![Área da plataforma com as lojas, status e botões de liberar e bloquear](docs/img/06-area-da-plataforma.png)<br>**Plataforma:** o dono do sistema libera ou bloqueia cada loja e vê os clientes dela. |

| | |
|---|---|
| ![Tela de login do painel com e-mail, senha com botão de mostrar e entrada com Google](docs/img/01-login.png)<br>**Login do dono** com botão de mostrar a senha e entrada com Google. | <img src="docs/img/05-pagina-do-cliente-celular.png" alt="Página de agendamento no celular: serviços, dias, horários e botão de confirmar" width="260"><br>**Cliente no celular (390 px):** serviço, dia e horário na mesma tela, sem rolagem lateral. |

## O problema e a solução

Barbearias e salões ainda marcam horário por mensagem e caderno: o cliente espera resposta, o dono confere a agenda à mão e dois clientes acabam no mesmo horário. Quando o dono atende, ele não consegue responder.

O Agendamento dá a cada loja um link (e um QR Code para imprimir). O cliente escolhe serviço, dia e horário livre pelo celular, sem instalar nada. O dono acompanha a agenda e os clientes em um painel, e o sistema não deixa o mesmo horário ser reservado duas vezes. Um mesmo sistema atende várias lojas, cada uma enxergando só os próprios dados.

## O que o sistema faz

**Cliente final** (página pública `/:slug` da loja)
- Cria conta (nome, telefone, e-mail e senha, com aceite da política de privacidade) ou entra com Google. Recupera a senha por e-mail.
- Escolhe o serviço, o dia (14 dias visíveis de uma vez, mais um calendário para datas distantes) e um horário livre. A página usa a cor da loja e funciona no celular.
- Em **Meus horários**, vê os agendamentos e cancela até 2 horas antes. Depois disso, a tela orienta a falar com a loja, com o telefone clicável.

**Dono da loja** (`/admin`)
- Cria a conta (e-mail e senha ou Google), cadastra a loja (nome, endereço da página e telefone) e aguarda a liberação.
- **Serviços:** cria, edita, ativa e desativa (ou exclui, se nunca foi agendado).
- **Horários:** janelas de funcionamento por dia da semana (várias no mesmo dia) e bloqueios para folgas e feriados.
- **Agendamentos:** lista por data, cancela (o cliente recebe e-mail) e marca horário para um cliente, novo ou já cadastrado, com busca por nome ou telefone.
- **Clientes:** lista com telefone e e-mail, busca e botão para copiar os e-mails.
- Link da página para copiar e **QR Code** para baixar e imprimir.

**Dono da plataforma** (`/plataforma`)
- Vê todas as lojas cadastradas, libera, bloqueia ou volta para pendente e consulta os clientes de cada uma. Bloquear tira a página do ar sem apagar nenhum dado.

**Em todo o sistema**
- Um horário nunca é reservado duas vezes, mesmo com vários clientes tentando ao mesmo tempo.
- E-mails (via Resend) para o dono e o cliente a cada reserva e cancelamento, e para a recuperação de senha.
- Política de Privacidade e Termos de Uso (`/privacidade` e `/termos`).
- Limite de tentativas nas rotas de login, validação de toda entrada e cabeçalhos de segurança.

## Roteiro de teste de 3 minutos

1. Abra a [página da loja](https://agendamento-rt.vercel.app/recrutador), crie uma conta com dados fictícios e agende um serviço: escolha o serviço, o dia e o horário e confirme.
2. Em outra aba, entre no [painel do dono](https://agendamento-rt.vercel.app/login). Em **Agendamentos**, veja o horário que você marcou. Em **Clientes**, veja o seu cadastro.
3. Ainda como dono, clique em **Novo agendamento**, escolha **Já cadastrado**, busque pelo nome e marque outro horário.
4. Cancele o seu horário pelo painel e volte à página da loja: o horário aparece livre de novo.
5. No topo do painel, clique em **Ver QR Code**: é o QR Code que a loja imprime para o balcão.
6. Na página da loja, abra **Meus horários**: um horário com mais de 2 horas de antecedência pode ser cancelado ali mesmo.

## Arquitetura

```mermaid
flowchart LR
    C["Cliente final<br/>(celular)"] --> V
    D["Dono da loja"] --> V
    P["Dono da plataforma"] --> V
    V["Vercel<br/>React + Vite"] -- "/api (rewrite)" --> R["Render<br/>Express + Prisma"]
    R --> N[("Neon<br/>PostgreSQL")]
    R --> E["Resend<br/>e-mails"]
    R -. "login" .-> G["Google"]
```

| Camada | Tecnologia | Responsabilidade |
|---|---|---|
| Front-end | React 18, TypeScript, Vite 6, React Router 6, Tailwind CSS 4 | Página pública do cliente, painel do dono e área da plataforma |
| Back-end | Node.js, Express 4, TypeScript | API REST, regras de agenda, e-mails |
| Banco | PostgreSQL (Neon), Prisma 5 | Dados e migrations |
| Autenticação | Auth.js (dono e plataforma), JWT próprio (cliente final), Google | Dois logins independentes |
| Validação e proteção | Zod, Helmet, express-rate-limit | Entrada, cabeçalhos e limite de tentativas |
| E-mail | Resend | Confirmações, cancelamentos e senha |
| Testes e CI | Vitest, Supertest, GitHub Actions | 91 testes a cada push |
| Hospedagem | Vercel (site), Render (API), Neon (banco) | Planos gratuitos |

### Como os dados de cada loja ficam separados

Uma única instalação atende todas as lojas (multi-tenant). Toda tabela de negócio (serviços, horários, clientes, agendamentos, bloqueios) tem a coluna `establishment_id`, e cada loja tem um endereço próprio, `/:slug`.

- O painel nunca recebe o `establishmentId` do navegador: ele vem da sessão do dono, lida do banco a cada requisição. Mandar o `id` de outra loja no corpo da requisição não adianta.
- A conta do cliente final também é por loja: o mesmo e-mail pode ter contas diferentes em lojas diferentes, e a sessão de uma loja não vale em outra.
- Os testes de integração tentam ler e alterar os dados da loja B logados como dono da loja A, e conferem que o sistema responde `404` e os dados continuam intactos.

## Como rodar localmente (no Windows)

**Pré-requisitos:** [Node.js 22](https://nodejs.org/) (a partir da 20.19), [Git](https://git-scm.com/) e [Docker Desktop](https://www.docker.com/products/docker-desktop/) em execução (para o PostgreSQL). Use o PowerShell.

```powershell
# 1. Baixe o projeto
git clone https://github.com/renniferdev/agendamento.git
cd agendamento

# 2. Suba um PostgreSQL local (porta 5432)
docker run --name agendamento-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=agendamento -p 5432:5432 -d postgres:16-alpine

# 3. Back-end: dependências e arquivo de configuração
cd back-end
npm install
Copy-Item .env.example .env
```

Gere dois segredos (rode o comando duas vezes e guarde as saídas):

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Abra o `back-end\.env` (`notepad .env`) e preencha **somente estas variáveis** (as outras podem ficar vazias):

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/agendamento
NEXTAUTH_URL=http://localhost:3333
FRONTEND_URL=http://localhost:5173
NEXTAUTH_SECRET=<primeiro segredo gerado>
CUSTOMER_JWT_SECRET=<segundo segredo gerado>
```

```powershell
# 4. Crie as tabelas e os dados fictícios de demonstração
npx prisma generate
npx prisma migrate deploy
npx tsx scripts/demo-seed.ts

# 5. Suba a API em http://localhost:3333
npm run dev
```

Em **outro** PowerShell, na pasta do projeto:

```powershell
# 6. Front-end em http://localhost:5173
cd front-end
npm install
Copy-Item .env.example .env
npm run dev
```

### Usuários de demonstração (só no seu computador)

| Perfil | Onde entrar | E-mail | Senha |
|---|---|---|---|
| Dono da Barbearia Modelo | http://localhost:5173/login | `dono@example.com` | `demo12345` |
| Cliente da Barbearia Modelo | http://localhost:5173/barbearia-modelo | `cliente@example.com` | `demo12345` |

O seed cria a Barbearia Modelo com 4 serviços, horário de funcionamento, 13 clientes, cerca de 25 agendamentos nos próximos dias e uma folga, além de outras 3 lojas (liberada, pendente e bloqueada) para a área da plataforma. Pode ser executado de novo para recomeçar, e **se recusa a rodar em qualquer banco que não seja local**.

| Serviço | Porta |
|---|---|
| Front-end (Vite) | 5173 |
| API (Express) | 3333 |
| PostgreSQL (Docker) | 5432 |

**O que funciona sem chaves externas:** cadastro, login por e-mail e senha, painel, agenda e clientes. **O que precisa de chaves no `.env`:** login com Google (`GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET`), envio de e-mails (`RESEND_API_KEY`) e a área da plataforma (`PLATFORM_ADMIN_EMAIL` mais login Google). Sem elas, os e-mails só aparecem como aviso no log e o botão do Google do painel não funciona; o resto segue normal.

Para encerrar e limpar o banco: `docker stop agendamento-db; docker rm agendamento-db`.

## Como rodar os testes

```powershell
cd back-end
npm test                    # 9 testes unitários (regra de horários livres), sem banco
npm run test:db:up          # sobe o PostgreSQL de teste (Docker) na porta 5433
npm run test:integration    # 82 testes de integração contra a API real
npm run test:db:down        # remove o banco de teste
```

Os testes de integração rodam contra um banco real, separado do de desenvolvimento, e **se recusam a executar em qualquer banco cujo nome não contenha `test`**, porque apagam as tabelas entre os cenários. Eles usam cookies de sessão reais, assinados com os segredos da aplicação, então cada rota passa pelo mesmo caminho de autenticação da produção.

| O que os testes garantem | Arquivo |
|---|---|
| 20 clientes disputando o mesmo horário: exatamente 1 reserva e 19 recusas | `agendamento-concorrencia.test.ts` |
| A loja A não lê nem altera dados da loja B | `isolamento-entre-empresas.test.ts` |
| Conta pendente ou bloqueada não usa o painel; só o dono da plataforma acessa `/platform` | `liberacao-e-plataforma.test.ts` |
| Limite de tentativas por IP e por conta; vínculo de conta Google; cookies protegidos | `limite-de-tentativas.test.ts`, `seguranca.test.ts` |
| Dono marca horário para o cliente; cliente cancela só até 2 h antes e só o que é dele | `agendamento-pelo-dono.test.ts`, `cancelamento-pelo-cliente.test.ts` |
| Login e cadastro do cliente com Google | `login-google-cliente.test.ts` |

A cada push o GitHub Actions roda o build, a checagem de tipos, os testes unitários e de integração e o build do front-end ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)). Há também um cenário de teste de carga com k6 em `back-end/scripts/load`, ainda sem resultados publicados. O guia completo está em [docs/TESTES.md](docs/TESTES.md).

## Decisões técnicas e o que aprendi

- **Reserva sem duplicidade no banco:** a criação do agendamento abre uma transação que trava a linha da loja (`SELECT ... FOR UPDATE`), confere de novo se o horário está livre e só então grava. Lojas diferentes não se bloqueiam. O teste dispara 20 pedidos ao mesmo tempo para provar.
- **Sessão do dono guarda só o `id`:** papel, loja e situação da conta são lidos do banco a cada requisição. Por isso, bloquear uma conta vale na hora, mesmo com a sessão aberta (há teste para isso).
- **Dois logins, de propósito:** o dono usa Auth.js; o cliente final usa um JWT próprio, por loja, em outro cookie e com outro segredo. A conta do cliente pertence a uma loja, e o modelo do Auth.js não representa isso bem.
- **Liberação de contas:** quem se cadastra nasce pendente e só usa o painel depois que o dono da plataforma libera. Bloquear derruba o acesso e a página da loja, mas não apaga nada.
- **Site e API na mesma origem:** primeiro, os dois ficavam em domínios diferentes e os cookies de login quebravam (cookies de terceiros e CSRF). A Vercel agora repassa `/api` para o Render, os cookies são do próprio site (`SameSite=Lax`) e o problema sumiu.
- **Revisão de segurança que achou falha real:** o Auth.js vincula qualquer conta Google ao usuário que já está logado. Isso permitiria, em certas condições, virar dono da plataforma. Passei a aceitar o vínculo só quando o e-mail do Google é o do usuário e cobri com teste. Também descobri em produção que o limite por IP enxergava o IP do proxy, e acrescentei o limite por conta.
- **Segredos obrigatórios no início:** o servidor se recusa a subir sem eles. O efeito colateral é que um deploy com falha mantém a versão antiga no ar, então conferi a publicação depois de cada deploy.
- **Fuso horário:** o servidor na nuvem roda em UTC e deslocava os horários; fixei `TZ=America/Sao_Paulo`. A solução definitiva é guardar o fuso de cada loja.
- **Testes contra PostgreSQL de verdade, não mocks:** a concorrência e o isolamento só são provados com o banco real, e a trava do nome do banco impede apagar dados por engano.

## Limitações conhecidas

- O Resend está sem domínio próprio verificado, então em produção os e-mails só chegam ao dono da conta Resend. Para a loja real enviar e-mails aos clientes, é preciso verificar um domínio.
- O cadastro ainda não confirma o e-mail, e trocar a senha não encerra as sessões já abertas.
- O fuso horário é único para o sistema todo (`TZ`), e não por loja.
- Uma loja tem uma única agenda: ainda não há agenda por profissional.

## Próximos passos

- [ ] Verificar um domínio no Resend e enviar e-mails reais aos clientes
- [ ] Confirmação de e-mail no cadastro e encerramento das sessões ao trocar a senha
- [ ] Fuso horário por loja
- [ ] Teste de ponta a ponta com Playwright (cadastrar, agendar e cancelar pela tela)
- [ ] Executar o teste de carga com k6 e publicar os resultados
- [ ] Limite de agendamentos futuros por cliente, para evitar que uma pessoa ocupe a agenda toda
- [ ] Remarcar horário pelo cliente e lembrete por WhatsApp

## Estrutura do projeto

```
agendamento/
├── .github/workflows/ci.yml   build, tipos e testes a cada push
├── docs/                      guia de testes e capturas de tela (img/)
├── back-end/
│   ├── prisma/                schema e migrations
│   ├── scripts/               seed de demonstração (demo-seed.ts) e teste de carga
│   ├── src/
│   │   ├── routes/            rotas da API (admin, público, cliente, plataforma)
│   │   ├── middleware/        autenticação, liberação da conta e limite de tentativas
│   │   └── lib/               agenda (horários livres), reserva, e-mail, login
│   └── tests/integration/     testes de integração e fábricas de dados
└── front-end/
    └── src/
        ├── pages/             telas do cliente, do dono e da plataforma
        ├── components/        componentes e guardas de rota
        └── lib/ context/      chamadas à API e sessões
```

Mais detalhes em [ARQUITETURA.md](ARQUITETURA.md) e no diário de decisões [PROGRESS.md](PROGRESS.md).

## Sobre o autor

Sou Rennifer Amilton Teixeira, desenvolvedor back-end com 1 ano e 5 meses de experiência, baseado em Node/TypeScript, Python e SQL. Construí este produto do zero, de ponta a ponta: modelagem multi-estabelecimento, autenticação com Google, reservas seguras sob concorrência, 91 testes automatizados com CI, revisão de segurança e publicação em produção (Vercel, Render e Neon). Gosto de entregar software que funciona fora da minha máquina, com regras de negócio claras e fácil de manter.

[GitHub](https://github.com/renniferdev) · [LinkedIn](https://linkedin.com/in/rennifer-amilton-teixeira-08983219a)
