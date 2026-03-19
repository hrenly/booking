# API бронирования мест

Минимальный сервис бронирования мест с защитой от race condition.
Стек: **Node.js / Fastify / TypeScript / PostgreSQL**.

## Быстрый старт (Docker)

```bash
docker compose up --build
```

API будет доступно по адресу `http://localhost:3000`.
Swagger UI: `http://localhost:3000/docs`.

## Локальный запуск (без Docker)

Требования: Node.js `24.14.0+`, локальный PostgreSQL.

```bash
# 1) Установить зависимости
npm install

# 2) Применить схему БД
psql -U postgres -d booking -f src/db/schema.sql

# 3) Скопировать переменные окружения
cp .env.example .env

# 4) Запустить dev-сервер
npm run dev
```

## API

### `POST /reserve`

Тело запроса:

```json
{ "user_id": "alice", "seat_id": "A1" }
```

| Сценарий | Status | Ответ |
|---|---|---|
| Место свободно | 201 | `{ "success": true, "message": "Seat reserved" }` |
| Место уже занято | 409 | `{ "success": false, "message": "Seat already reserved" }` |
| Неверное тело запроса | 400 | `{ "success": false, "message": "Invalid payload" }` |
| Внутренняя ошибка | 500 | `{ "success": false, "message": "Internal server error" }` |

Пример:

```bash
curl -s -X POST http://localhost:3000/reserve \
  -H 'Content-Type: application/json' \
  -d '{"user_id":"alice","seat_id":"A1"}' | jq
```

## Структура проекта

```text
src/
  app.ts              — экземпляр Fastify, error handler
  server.ts           — точка входа, запуск HTTP-сервера
  routes/
    reserve.ts        — обработчик POST /reserve + валидация схемы
  services/
    reserveSeat.ts    — атомарный INSERT, маппинг ошибок БД
  db/
    client.ts         — pg Pool
    schema.sql        — схема таблицы с UNIQUE-ограничением
  types/
    reserve.ts        — интерфейс ReserveBody
scripts/
  load-test.ts        — скрипт проверки конкурентности
docker-compose.yml    — сервисы postgres + api
Dockerfile            — multi-stage сборка
.env.example          — пример переменных окружения
```

## Переменные окружения

| Переменная | По умолчанию | Описание |
|---|---|---|
| `PGHOST` | `localhost` | Хост PostgreSQL |
| `PGPORT` | `5432` | Порт PostgreSQL |
| `PGDATABASE` | `booking` | Имя базы данных |
| `PGUSER` | `postgres` | Пользователь БД |
| `PGPASSWORD` | `postgres` | Пароль БД |
| `PORT` | `3000` | Порт HTTP-сервера |
| `HOST` | `0.0.0.0` | Адрес bind для HTTP-сервера |

## Нагрузочный тест

Скрипт отправляет `N` параллельных запросов на одно место и проверяет, что успешен ровно один.

```bash
# API должно быть запущено
npm run load-test             # 100 запросов, место A1
npm run load-test 500 B7      # 500 запросов, место B7
```

Или в контейнер:

```bash
API_URL=http://localhost:3000/reserve npx ts-node scripts/load-test.ts 200
```

Ожидаем: один `201/200`, остальные `409`.
