# Pomodoro API

API REST para o app **Chronos Pomodoro**, construída com **Express + TypeScript + Prisma + MySQL**.

## Configuração

### Pré-requisitos

- Node.js 18+
- MySQL rodando em `localhost:3306`
- Banco de dados `pomodoro_db` criado

```sql
CREATE DATABASE pomodoro_db;
```

### Instalação

```bash
npm install
npm run prisma:migrate
npm run dev
```

A API sobe em `http://localhost:3333`.

---

## Endpoints

### Health Check

#### `GET /health`

Verifica se a API está no ar.

**Response `200`**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

---

### Settings

#### `GET /settings`

Retorna as configurações de tempo do Pomodoro. Cria o registro padrão se não existir.

**Response `200`**
```json
{
  "id": 1,
  "workTime": 25,
  "shortBreakTime": 5,
  "longBreakTime": 15,
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

---

#### `PUT /settings`

Atualiza as configurações. Todos os campos são opcionais.

**Request Body**
```json
{
  "workTime": 30,
  "shortBreakTime": 5,
  "longBreakTime": 20
}
```

**Response `200`**
```json
{
  "id": 1,
  "workTime": 30,
  "shortBreakTime": 5,
  "longBreakTime": 20,
  "updatedAt": "2024-01-15T11:00:00.000Z"
}
```

---

### Tasks

#### `GET /tasks`

Lista todas as tarefas ordenadas pela mais recente.

**Response `200`**
```json
[
  {
    "id": 1,
    "name": "Estudar React",
    "duration": 1500,
    "type": "work",
    "startDate": "2024-01-15T09:00:00.000Z",
    "completeDate": "2024-01-15T09:25:00.000Z",
    "interruptDate": null,
    "createdAt": "2024-01-15T09:00:00.000Z"
  }
]
```

---

#### `POST /tasks`

Cria uma nova tarefa.

**Request Body**
```json
{
  "name": "Estudar React",
  "duration": 1500,
  "type": "work",
  "startDate": "2024-01-15T09:00:00.000Z"
}
```

| Campo       | Tipo     | Obrigatório | Descrição                                       |
|-------------|----------|-------------|--------------------------------------------------|
| `name`      | string   | ✅           | Nome da tarefa                                   |
| `duration`  | number   | ✅           | Duração total em segundos                         |
| `type`      | string   | ✅           | `work`, `short_break` ou `long_break`            |
| `startDate` | ISO 8601 | ✅           | Data/hora de início                              |

**Response `201`**
```json
{
  "id": 2,
  "name": "Estudar React",
  "duration": 1500,
  "type": "work",
  "startDate": "2024-01-15T09:00:00.000Z",
  "completeDate": null,
  "interruptDate": null,
  "createdAt": "2024-01-15T09:00:00.000Z"
}
```

**Response `400`** — campos obrigatórios ausentes
```json
{
  "error": "Campos obrigatórios: name, duration, type, startDate"
}
```

---

#### `PATCH /tasks/:id/complete`

Marca uma tarefa como concluída, registrando `completeDate` com a data/hora atual.

**Parâmetros de rota**

| Parâmetro | Tipo | Descrição     |
|-----------|------|---------------|
| `id`      | int  | ID da tarefa  |

**Response `200`**
```json
{
  "id": 2,
  "name": "Estudar React",
  "duration": 1500,
  "type": "work",
  "startDate": "2024-01-15T09:00:00.000Z",
  "completeDate": "2024-01-15T09:25:00.000Z",
  "interruptDate": null,
  "createdAt": "2024-01-15T09:00:00.000Z"
}
```

**Response `404`** — tarefa não encontrada
```json
{
  "error": "Tarefa não encontrada"
}
```

---

#### `PATCH /tasks/:id/interrupt`

Marca uma tarefa como interrompida, registrando `interruptDate` com a data/hora atual.

**Parâmetros de rota**

| Parâmetro | Tipo | Descrição     |
|-----------|------|---------------|
| `id`      | int  | ID da tarefa  |

**Response `200`**
```json
{
  "id": 3,
  "name": "Revisar código",
  "duration": 300,
  "type": "work",
  "startDate": "2024-01-15T10:00:00.000Z",
  "completeDate": null,
  "interruptDate": "2024-01-15T10:05:00.000Z",
  "createdAt": "2024-01-15T10:00:00.000Z"
}
```

---

#### `DELETE /tasks`

Remove **todas** as tarefas do banco de dados.

**Response `200`**
```json
{
  "message": "5 tarefa(s) removida(s)"
}
```

---

## Modelos

### Settings

| Campo           | Tipo     | Descrição                        |
|-----------------|----------|----------------------------------|
| `id`            | Int (PK) | Identificador                    |
| `workTime`      | Int      | Tempo de foco em minutos         |
| `shortBreakTime`| Int      | Tempo de pausa curta em minutos  |
| `longBreakTime` | Int      | Tempo de pausa longa em minutos  |
| `updatedAt`     | DateTime | Atualizado automaticamente       |

### Task

| Campo          | Tipo      | Descrição                                          |
|----------------|-----------|----------------------------------------------------|
| `id`           | Int (PK)  | Identificador                                      |
| `name`         | String    | Nome da tarefa                                     |
| `duration`     | Int       | Duração em segundos                                |
| `type`         | TaskType  | `work`, `short_break` ou `long_break`             |
| `startDate`    | DateTime  | Data/hora de início                                |
| `completeDate` | DateTime? | Preenchido ao completar                            |
| `interruptDate`| DateTime? | Preenchido ao interromper                          |
| `createdAt`    | DateTime  | Data/hora de criação (automática)                  |

---

## Scripts

| Comando               | Descrição                              |
|-----------------------|----------------------------------------|
| `npm run dev`         | Inicia em modo desenvolvimento         |
| `npm run build`       | Compila TypeScript para `dist/`        |
| `npm run start`       | Executa o build compilado              |
| `npm run prisma:migrate` | Executa migrations Prisma           |
| `npm run prisma:studio`  | Abre o Prisma Studio no browser     |
