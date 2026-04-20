# DevBoard — Трекер задач для разработчиков

DevBoard — это full-stack приложение для управления задачами, созданное специально для разработчиков. Основные возможности включают канбан-доску, синхронизацию с GitHub Issues и визуализацию метрик продуктивности.

## Обзор проекта

- **Frontend**: React 18 с TypeScript и Vite.
- **Управление состоянием**: Redux Toolkit (auth, tasks, metrics).
- **Backend**: Node.js и Express с TypeScript.
- **База данных**: Prisma ORM с SQLite (разработка) и PostgreSQL (продакшн).
- **Архитектура**: Четкое разделение ответственности: REST API, сервисно-ориентированный бэкенд и компонентный фронтенд.

## Сборка и запуск

### Требования
- **Node.js**: 18.x или 20.x
- **npm**: (или yarn/pnpm)

### Настройка
1.  **Установка зависимостей**:
    ```bash
    # Из корня проекта
    cd backend && npm install
    cd ../frontend && npm install
    ```
2.  **Переменные окружения**:
    - Backend: Скопируйте `backend/.env.example` в `backend/.env` и настройте.
    - Frontend: Скопируйте `frontend/.env.example` в `frontend/.env` (убедитесь, что `VITE_API_URL` совпадает с адресом бэкенда).
3.  **База данных**:
    ```bash
    cd backend
    npx prisma migrate dev --name init
    npx prisma generate
    ```

### Разработка
- **Backend**: `cd backend && npm run dev` (по умолчанию на порту 3001).
- **Frontend**: `cd frontend && npm run dev` (по умолчанию на порту 5173).

### Продакшн
- **Сборка бэкенда**: `cd backend && npm run build`
- **Сборка фронтенда**: `cd frontend && npm run build`

## Соглашения по разработке

- **Типобезопасность**: TypeScript используется во всем стеке. Всегда определяйте интерфейсы/типы для DTO и ответов API.
- **Стиль кода**:
    - **Frontend**: Функциональные компоненты с хуками. Предпочтительно использование Vanilla CSS для стилизации.
    - **Backend**: Сервисная архитектура. Роуты обрабатывают запросы, Сервисы содержат бизнес-логику, Prisma отвечает за доступ к данным.
- **State Management**: Используйте Redux Toolkit Slices и Async Thunks для асинхронных вызовов API.
- **Тестирование**: (TODO) Внедрить Jest/Vitest для модульных и интеграционных тестов.
- **GitHub Интеграция**: (В планах) Использование OAuth и Webhooks для синхронизации задач.

## Основные файлы и директории

- `backend/src/index.ts`: Точка входа для сервера Express.
- `backend/prisma/schema.prisma`: Определение схемы базы данных.
- `backend/src/services/`: Ядро бизнес-логики.
- `frontend/src/store/`: Конфигурация Redux-стора и слайсы.
- `frontend/src/pages/`: Основные страницы приложения (Board, Login и т.д.).
- `ARCHITECTURE.md`: Подробная документация по дизайну системы и потокам данных.
- `IMPLEMENTATION_GUIDE.md`: Пошаговый план разработки.
