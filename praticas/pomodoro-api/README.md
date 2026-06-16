# Chronos API

API REST para o aplicativo Chronos Pomodoro, com autenticação JWT.

## Tecnologias

- Node.js + TypeScript
- Express
- Prisma ORM
- MySQL
- bcryptjs (hash de senhas)
- jsonwebtoken (autenticação JWT)

## Pré-requisitos

- Node.js 18+
- MySQL rodando localmente (porta 3306)
- Banco de dados `pomodoro_db` criado

```sql
CREATE DATABASE pomodoro_db;
```

## Instalação

```bash
cd praticas/pomodoro-api
npm install
```

## Variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto (ou renomeie o `.env.example`):

```env
DATABASE_URL="mysql://root:SENHA@localhost:3306/pomodoro_db"
PORT=3333
JWT_SECRET=chronos-secret-key
```

> Se o MySQL não tiver senha configurada, use: `mysql://root:@localhost:3306/pomodoro_db`

## Banco de dados

Execute a migration para criar todas as tabelas:

```bash
npm run prisma:migrate
```

Quando solicitado, dê um nome à migration, ex: `add_users_and_auth`.

## Subindo a API

```bash
npm run dev
```

A API ficará disponível em `http://localhost:3333`.

---

## Testando os fluxos

### 1. Cadastro de usuário

```
POST /auth/register
Content-Type: application/json

{ "name": "Seu Nome", "email": "email@exemplo.com", "password": "senha123" }
```

A resposta retorna um `token` JWT e os dados do usuário. Guarde o token.

### 2. Login

```
POST /auth/login
Content-Type: application/json

{ "email": "email@exemplo.com", "password": "senha123" }
```

Retorna `token` e dados do usuário.

### 3. Usando o app (rotas protegidas)

Todas as requisições abaixo precisam do header:

```
Authorization: Bearer SEU_TOKEN_AQUI
```

**Configurações:**
```
GET  /settings         → busca configurações do usuário
PUT  /settings         → atualiza { workTime, shortBreakTime, longBreakTime }
```

**Tarefas:**
```
GET    /tasks               → lista tarefas do usuário
POST   /tasks               → cria tarefa { name, duration, type, startDate }
PATCH  /tasks/:id/complete  → marca como concluída
PATCH  /tasks/:id/interrupt → marca como interrompida
DELETE /tasks               → remove todas as tarefas do usuário
```

Valores válidos para `type`: `work`, `short-break`, `long-break`

### 4. Recuperação de senha

**Passo 1 — solicitar token:**
```
POST /auth/forgot-password
Content-Type: application/json

{ "email": "email@exemplo.com" }
```

A resposta inclui o `resetToken` diretamente (para facilitar testes; em produção seria enviado por e-mail).

**Passo 2 — redefinir senha:**
```
POST /auth/reset-password
Content-Type: application/json

{ "resetToken": "TOKEN_DO_PASSO_ANTERIOR", "newPassword": "novaSenha123" }
```

### 5. Tentativa de acesso sem login

Qualquer requisição para `/settings` ou `/tasks` sem o header `Authorization` retorna:

```json
{ "error": "Token não fornecido" }
```

Com status HTTP **401**.

### 6. Logout

O logout é feito no frontend: basta remover o token do `sessionStorage`. O token JWT expira automaticamente em 7 dias.

---

## Collection do Postman

Importe o arquivo `postman/chronos-api.json` no Postman.

As requisições de login e cadastro salvam o token automaticamente na variável `{{token}}`, que é utilizada em todas as demais requisições automaticamente.

**Fluxo recomendado no Postman:**
1. `POST /auth/register` → token salvo automaticamente
2. `GET /settings` → usa o token salvo
3. `POST /tasks` → cria uma tarefa
4. `PATCH /tasks/1/complete` → conclui a tarefa
5. `POST /auth/forgot-password` → copie o `resetToken` da resposta
6. `POST /auth/reset-password` → cole o token e defina nova senha

## Verificação de saúde

```
GET /health
```

Retorna `{ "status": "ok", "timestamp": "..." }` sem necessidade de autenticação.

---

## Scripts disponíveis

| Comando                  | Descrição                              |
|--------------------------|----------------------------------------|
| `npm run dev`            | Inicia em modo desenvolvimento         |
| `npm run build`          | Compila TypeScript para `dist/`        |
| `npm run start`          | Executa o build compilado              |
| `npm run prisma:migrate` | Executa migrations Prisma              |
| `npm run prisma:studio`  | Abre o Prisma Studio no browser        |
