# Team Task Manager
## Quick Start (Windows, no Docker)

```powershell
cd D:\Team-Task-Manager
.\setup.ps1
npm run dev
```

Open **http://localhost:5173**

| Role   | Email               | Password    |
|--------|---------------------|-------------|
| Admin  | admin@teamtask.com  | Admin@123   |
| Member | alice@teamtask.com  | Member@123  |

The backend automatically starts an **embedded PostgreSQL** database stored in `D:\Team-Task-Manager\data\postgres` on first run.

## Manual Setup

```powershell
$env:NPM_CONFIG_CACHE = "D:\npm-cache"
cd D:\Team-Task-Manager\backend
copy .env.example .env
npm install
npm run dev

# New terminal
cd D:\Team-Task-Manager\frontend
copy .env.example .env
npm install
npm run dev
```

## With Docker (optional)

Start Docker Desktop, then:

```powershell
cd D:\Team-Task-Manager
docker compose up -d
cd backend
npx prisma db push
npm run db:seed
npm run dev:server
```

## Environment Variables

**Backend** (`backend/.env`):

```env
DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5432/postgres"
PGDATA="D:/Team-Task-Manager/data/postgres"
JWT_SECRET="your-secret"
PORT=5000
FRONTEND_URL="http://localhost:5173"
```

**Frontend** (`frontend/.env`):

```env
VITE_API_URL=http://localhost:5000/api
```

## Tech Stack

- **Frontend:** React, Vite, TypeScript, Tailwind, TanStack Query, Zustand, React Hook Form, Zod, Recharts
- **Backend:** Node.js, Express, TypeScript, Prisma, PostgreSQL, JWT, bcrypt
- **Deploy:** Railway
<img width="1890" height="885" alt="image" src="https://github.com/user-attachments/assets/67b4d2e5-4a24-419d-9555-4de9bad5a0ac" />
<img width="1905" height="891" alt="image" src="https://github.com/user-attachments/assets/54bf4647-38b4-49c4-92bc-a20e40961c40" />
<img width="1899" height="879" alt="image" src="https://github.com/user-attachments/assets/6f72b93e-2a46-4f16-aafd-16d554b6a268" />



## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| GET/POST | `/api/projects` | List / create projects |
| GET/PUT/DELETE | `/api/projects/:id` | Project CRUD |
| GET/POST | `/api/tasks` | List / create tasks |
| GET/PUT/DELETE | `/api/tasks/:id` | Task CRUD |
| GET | `/api/dashboard/stats` | Dashboard stats |

## Railway Deployment

1. Add PostgreSQL service → copy `DATABASE_URL`
2. Deploy `backend/` with env: `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL`, `NODE_ENV=production`
3. Deploy `frontend/` with `VITE_API_URL=https://your-api.railway.app/api`

## Project Structure

```
D:\Team-Task-Manager\
├── backend/          # Express API + Prisma
├── frontend/         # React app
├── data/             # Local PostgreSQL data (auto-created)
├── docker-compose.yml
├── setup.ps1
└── package.json      # Run both apps: npm run dev
```

## License

MIT
