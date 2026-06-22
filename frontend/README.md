# EuclidPro Frontend

EuclidPro is a Next.js frontend for the core LMS workspace. The frontend app and all Next-specific source files intentionally live in this `frontend` folder.

## Stack

- Next.js App Router
- React
- Tailwind CSS
- Drizzle ORM
- PostgreSQL

## Getting Started

Install dependencies from this folder:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env
```

Start PostgreSQL from the project root:

```bash
cd ..
docker compose --env-file frontend/.env up -d
```

Start the frontend from this folder:

```bash
npm run dev
```

Open http://localhost:3000.

## Database

The Drizzle schema is defined in `src/db/schema.ts`.

Useful commands:

```bash
npm run db:generate
npm run db:migrate
npm run db:push
npm run db:studio
```

`DATABASE_URL` must point at the PostgreSQL database. For local Docker usage, keep the credentials in `.env` aligned with `docker-compose.yml`.

## Project Structure

```text
frontend/
  app/              Next.js routes, layout, and global CSS
  src/db/           Drizzle schema and database code
  public/           Static assets
  drizzle.config.ts Drizzle Kit configuration
```

Root-level infrastructure such as `docker-compose.yml` can live outside this folder, but the Next.js application remains contained here.
