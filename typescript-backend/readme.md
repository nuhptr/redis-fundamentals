# Redis TypeScript Backend (Hono + Bun)

Implementasi REST API menggunakan **Hono**, **TypeScript**, **Bun**, dan client [`ioredis`](https://github.com/redis/ioredis) dengan arsitektur **MVC** dan prinsip **SOLID**.

## Arsitektur & Prinsip SOLID

```text
typescript-backend/
├── src/
│   ├── config/        # Loader environment & factory ioredis client
│   ├── models/        # Domain models & segregated store interfaces (ISP)
│   ├── repositories/  # Implementasi IoRedis & In-Memory store (LSP & DIP)
│   ├── services/      # Cache-Aside, Atomic Rate Limiter, Pipeline & Transaction (SRP)
│   ├── controllers/   # Hono route handlers (MVC Controller)
│   ├── views/         # Formatter JSON envelope & rate-limit headers (MVC View)
│   ├── app.ts         # Factory aplikasi Hono (terpisah dari Bun.serve untuk testing)
│   └── index.ts       # Entrypoint Bun.serve & graceful shutdown
└── tests/
    ├── hono-api.test.ts
    └── redis-services.test.ts
```

## Instalasi & Menjalankan

```bash
cd typescript-backend
bun install
```

### 1. Menjalankan Server dengan Redis Lokal

Pastikan `redis-server` berjalan (default `127.0.0.1:6379`), lalu jalankan:

```bash
bun run dev
# atau production mode:
bun run start
```

### 2. Menjalankan Mode Offline (In-Memory Store)

```bash
bun run dev:memory
```

### 3. Typecheck & Tests

```bash
bun run typecheck
bun test
```

## REST API Endpoints

| Method   | Endpoint                | Deskripsi                                                                                     |
| :------- | :---------------------- | :-------------------------------------------------------------------------------------------- |
| `GET`    | `/health`               | Cek kesehatan server & driver aktif (`redis` / `memory`)                                      |
| `GET`    | `/api/users/:id`        | Cache-Aside lookup user (`101`, `102`, `103`) dengan TTL 30 detik                             |
| `DELETE` | `/api/users/:id/cache`  | Invalidate cache user tertentu                                                                |
| `GET`    | `/api/rate-limit/check` | Fixed-window atomic rate limiter (`INCR` + `EXPIRE`), mengembalikan `429` saat melebihi batas |
| `POST`   | `/api/bulk-seed`        | Menyimpan banyak key-value sekaligus via Redis Pipeline                                       |
| `POST`   | `/api/transfers`        | Transfer saldo atomik menggunakan transaksi `MULTI`/`EXEC`                                    |

### Contoh `curl`

```bash
# 1. Health check
curl http://localhost:3000/health

# 2. Cache-Aside (request ke-1: source=origin, request ke-2: source=cache)
curl http://localhost:3000/api/users/101
curl -X DELETE http://localhost:3000/api/users/101/cache

# 3. Atomic Rate Limiter
curl -i -H "x-client-id: user-1" http://localhost:3000/api/rate-limit/check

# 4. Bulk Pipeline Seed
curl -X POST http://localhost:3000/api/bulk-seed \
  -H "Content-Type: application/json" \
  -d '{"entries":[{"key":"account:balance:adi","value":"1000"},{"key":"account:balance:budi","value":"500"}]}'

# 5. Atomic Transfer (MULTI/EXEC)
curl -X POST http://localhost:3000/api/transfers \
  -H "Content-Type: application/json" \
  -d '{"fromAccountId":"adi","toAccountId":"budi","amount":250}'
```
