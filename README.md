<div align="center">

<br/>

<h1>🗃️ DB Design Assistant</h1>

<p><strong>Describe your database in plain English — get production-ready tables, relationships, and SQL instantly.</strong></p>

<p>
  <a href="#-overview">Overview</a> •
  <a href="#-features">Features</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-project-structure">Project Structure</a> •
  <a href="#-getting-started">Getting Started</a> •
  <a href="#-api-reference">API Reference</a>
</p>

<br/>

![Node.js](https://img.shields.io/badge/Node.js-24-339933?style=flat-square&logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Express](https://img.shields.io/badge/Express-5-000000?style=flat-square&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Drizzle%20ORM-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini-2.5%20Flash-8E75B2?style=flat-square&logo=google&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-22C55E?style=flat-square)

<br/>

</div>

---

## 📌 Overview

**DB Design Assistant** is a full-stack, AI-powered web application that converts plain-English business requirements into structured relational database schemas. Type what your system needs — Gemini returns normalized tables, typed columns, constraints, foreign key relationships, `CREATE TABLE` statements, and ready-to-copy `SELECT` queries.

Designs can be saved, revisited, and deleted. A live stats dashboard on the homepage shows total schemas and tables generated across all sessions.

> This is a **schema design and prototyping tool** — no real database is created or queried on your behalf.

---

## ✨ Features

- **AI Schema Generation** — Natural language in, complete relational schema out, powered by Google Gemini 2.5 Flash
- **Relationship Mapping** — Detects `one-to-one`, `one-to-many`, and `many-to-many` relationships automatically
- **SQL Output** — Generates `CREATE TABLE` statements and 2–5 sample `SELECT` queries per schema
- **Persistent Storage** — Save and retrieve designs from PostgreSQL via a fully typed REST API
- **Live Stats Dashboard** — Homepage shows total schemas designed and tables generated, pulled live from the database
- **Saved Designs Browser** — List, reload into workspace, and delete any previously saved schema
- **Type-Safe End-to-End** — OpenAPI spec → Orval codegen → typed React Query hooks + Zod validation across frontend and backend

---

## 🧰 Tech Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 + Vite | UI framework and build tooling |
| TypeScript 5.9 | Static typing |
| shadcn/ui + Tailwind CSS | Component library and styling |
| Wouter | Client-side routing |
| TanStack Query | Server state and data fetching |
| Orval (generated hooks) | Auto-generated React Query hooks from OpenAPI spec |
| Lucide React | Icons |

### Backend

| Technology | Purpose |
|---|---|
| Node.js 24 + Express 5 | HTTP server and routing |
| TypeScript 5.9 | Type safety |
| Drizzle ORM | PostgreSQL query builder and schema manager |
| PostgreSQL | Persistent storage for saved designs |
| Zod v4 | Runtime request and response validation |
| Google Gemini 2.5 Flash | AI model for schema generation |
| esbuild | CJS bundle compilation |

---

## 📁 Project Structure

```
Database-Design-Assistant/
│
├── artifacts/
│   │
│   ├── api-server/                 # Express 5 backend
│   │   ├── src/
│   │   │   ├── app.ts
│   │   │   ├── index.ts
│   │   │   ├── lib/
│   │   │   │   └── logger.ts
│   │   │   └── routes/
│   │   │       ├── health.ts
│   │   │       ├── index.ts
│   │   │       └── designs/
│   │   │           └── index.ts    # All /api/designs routes + Gemini call
│   │   ├── build.mjs
│   │   └── package.json
│   │
│   └── db-design-assistant/        # React + Vite frontend
│       ├── public/
│       │   └── favicon.svg
│       ├── src/
│       │   ├── components/
│       │   │   ├── layout.tsx
│       │   │   └── ui/             # shadcn/ui components
│       │   ├── hooks/
│       │   │   └── use-toast.ts
│       │   ├── lib/
│       │   │   └── utils.ts
│       │   ├── pages/
│       │   │   ├── home.tsx        # Landing page with live stats
│       │   │   ├── workspace.tsx   # Schema generation workspace
│       │   │   ├── designs.tsx     # Saved designs list
│       │   │   └── not-found.tsx
│       │   ├── App.tsx
│       │   ├── main.tsx
│       │   └── index.css
│       ├── index.html
│       └── package.json
│
├── lib/
│   ├── api-spec/
│   │   └── openapi.yaml            # OpenAPI 3.1 spec — single source of truth
│   ├── api-zod/                    # Auto-generated Zod schemas
│   ├── api-client-react/           # Auto-generated React Query hooks
│   ├── db/
│   │   └── src/
│   │       ├── index.ts
│   │       └── schema/
│   │           └── designs.ts      # Drizzle table definition
│   └── integrations-gemini-ai/     # Gemini AI client
│
├── scripts/
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js 24+** — [Download](https://nodejs.org/)
- **PostgreSQL** — A running instance (local or cloud)
- **Google Gemini API Key** — Free at [Google AI Studio](https://aistudio.google.com/) — no credit card required

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/database-design-assistant.git
cd database-design-assistant
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside `artifacts/api-server/`:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/db_design_assistant
GEMINI_API_KEY=your_google_ai_studio_key_here
PORT=3000
```

> ⚠️ Never commit your `.env` file. It is already listed in `.gitignore`.

### 4. Set Up the Database

```bash
npm run db:push
```

This creates the `designs` table in your PostgreSQL database using Drizzle's push command.

### 5. Start the App

Run the API server:

```bash
npm run dev --workspace=artifacts/api-server
```

Run the frontend in a separate terminal:

```bash
npm run dev --workspace=artifacts/db-design-assistant
```

Open `http://localhost:5173` in your browser.

---

## 📡 API Reference

Base URL: `/api`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/healthz` | Server health check |
| `POST` | `/designs/generate` | Generate a schema from plain-English requirements |
| `GET` | `/designs` | List all saved designs |
| `POST` | `/designs` | Save a generated design |
| `GET` | `/designs/:id` | Get a saved design by ID |
| `DELETE` | `/designs/:id` | Delete a saved design |
| `GET` | `/designs/stats` | Get total designs and tables count |

### Example — Generate a Schema

**Request:**
```http
POST /api/designs/generate
Content-Type: application/json

{
  "requirements": "An e-commerce platform with users, products, orders, and reviews."
}
```

**Response:**
```json
{
  "tables": [
    {
      "name": "users",
      "columns": [
        { "name": "id", "type": "SERIAL", "constraints": ["PRIMARY KEY"] },
        { "name": "email", "type": "VARCHAR(255)", "constraints": ["NOT NULL", "UNIQUE"] },
        { "name": "name", "type": "VARCHAR(255)", "constraints": ["NOT NULL"] }
      ],
      "primaryKey": "id",
      "indexes": ["email"]
    }
  ],
  "relationships": [
    {
      "type": "one-to-many",
      "from": "users.id",
      "to": "orders.user_id",
      "description": "A user can place many orders"
    }
  ],
  "sqlCommands": {
    "createStatements": [
      "CREATE TABLE users (id SERIAL PRIMARY KEY, email VARCHAR(255) NOT NULL UNIQUE, name VARCHAR(255) NOT NULL);"
    ],
    "sampleQueries": [
      "SELECT u.name, COUNT(o.id) AS total_orders FROM users u LEFT JOIN orders o ON u.id = o.user_id GROUP BY u.id;"
    ]
  }
}
```

---

## 🗄️ Database Schema

### `designs` table

| Column | Type | Description |
|---|---|---|
| `id` | `SERIAL` | Primary key, auto-incremented |
| `name` | `TEXT` | User-provided design name |
| `requirements` | `TEXT` | Original plain-English input |
| `design` | `JSONB` | Full generated schema (tables, relationships, SQL) |
| `created_at` | `TIMESTAMP` | Auto-set on insert |
| `updated_at` | `TIMESTAMP` | Auto-updated on change |

---

## 🧠 How the AI Works

The backend sends the user's requirements to **Gemini 2.5 Flash** with a strict structured prompt that enforces a specific JSON output format — no markdown, no code fences, just raw JSON. The response is immediately validated against Zod schemas before being returned to the frontend.

The prompt enforces:
- Tables with columns, SQL types, and constraints
- Relationships typed as `one-to-one`, `one-to-many`, or `many-to-many`
- 2–5 sample `SELECT` queries per schema

---

## 🛡️ Disclaimer

This is a **learning and prototyping tool**.

- It does **not** create or query any real database on your behalf.
- All schemas and SQL are AI-generated — always review before using in production.
- Gemini free-tier rate limits apply.

---

## 👤 Author

**Arivumathi S**  
B.E. Electronics and Communication Engineering — SNS College of Technology, Coimbatore


---

## 📜 License

MIT License — free to use, modify, and distribute.

---

<div align="center">
  <sub>Built with React · Express · PostgreSQL · Drizzle ORM · Google Gemini</sub>
</div>