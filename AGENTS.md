# AGENTS.md

## Быстрый старт

```bash
# Backend (port 3001)
cd backend && npm run dev

# Frontend (port 5173)
cd frontend && npm run dev
```

## Команды

```bash
# Frontend lint
cd frontend && npm run lint

# Frontend build
cd frontend && npm run build

# Prisma
cd backend && npm run prisma:generate
```

## Важно

- **tsconfig.json backend**: `verbatimModuleSyntax: false` — иначе ошибки imports с express types
- **Drag-and-drop**: использует `@hello-pangea/dnd` — работает
- **API URL**: `VITE_API_URL=http://localhost:3001/api` в frontend/.env

## Ошибки

- `any` в catch — использовать `error: unknown` + type assertion
- `setState` в useEffect — избегать, использовать computed values

## Структура

- Frontend: React + Redux Toolkit + Vite
- Backend: Express + Prisma + SQLite (dev)