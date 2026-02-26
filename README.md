# Support Ticket API
- just an university assignment 


## Setup

```bash
npm install
docker compose up -d #(to run pg container)
```

## Configure

```
DATABASE_URL=postgres://myuser:mysecretpassword@localhost:5432/mydatabase
```

Run db migrations & seed:
```bash
npx prisma migrate dev
npx prisma migrate db seed
```

## Run

```bash
npm run dev
```

Server start on http://localhost:3000

API docs at http://localhost:3000/docs
