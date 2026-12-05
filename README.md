# Library Management System

NestJS + Prisma + PostgreSQL.

## Setup

### API

```bash
cd api
cp .env.example .env        # set DATABASE_URL and replace JWT_SECRET
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run build
```

The Prisma seed command is configured in `api/package.json`. The API build generates
the Prisma client from the schema before compiling the NestJS application.

### React client

```bash
cd client
cp .env.example .env        # set VITE_API_URL if the API is not at localhost:3000
npm install
npm run dev
```

## Deploying the frontend to Vercel

Create a Vercel project from this repository and set its **Root Directory** to
`client`. Vercel detects Vite automatically; use `npm run build` as the build
command and `dist` as the output directory. The `client/vercel.json` rewrite
supports direct links and refreshes on React Router routes.

Set `VITE_API_URL` in the Vercel project environment variables to the public
HTTPS base URL of the deployed API (without a trailing slash), then redeploy.
Vite embeds this value at build time. For local development, the client uses
`http://localhost:3000` when the variable is omitted.

The NestJS API and PostgreSQL database must also be deployed and reachable from
the browser; deploying the static React client does not deploy the API. Configure
`DATABASE_URL` and `JWT_SECRET` in the API host, apply the Prisma migrations, and
seed the database if starting with sample data. The API must allow browser
requests from the Vercel site and be served over HTTPS.

## Schema Decisions

**Why `Book` references `Genre` instead of embedding it**

- **Genre is shared, not owned.** Many books belong to one genre. Embedding would copy the genre into every book, so renaming "Sci-Fi" to "Science Fiction" would mean updating every book, and any missed copy would leave the data inconsistent. With a `genreId` foreign key, the genre is stored once and changed in one place.
- **Integrity is enforced by the database.** The `@relation` foreign key means a book cannot point to a genre that doesn't exist, and a genre with books cannot be deleted by accident. Embedded data has no such guarantee.
- **Genres are queried on their own.** Browsing by genre, listing genres, and counting books per genre are simple queries against a `Genre` table. With embedded genres they would require scanning every book.
- **Cheap, flexible reads.** `include: { genre: true }` fetches the genre with the book when needed, and the `@@index([genreId])` keeps genre filtering fast.

**Other decisions**

- `Role` is a Prisma enum (`PATRON`, `LIBRARIAN`) on `User`, defaulting to `PATRON`. The database rejects any other value.
- `isbn` and `User.email` are `@unique` to prevent duplicates.
- **Stretch:** `Review` links `Book` and `User` (many-to-one each), with `@@unique([bookId, userId])` so a user can review a book only once. Reviews cascade-delete with their book or user.

## Prisma vs. a document database

In a document database like MongoDB, I would have been tempted to nest a book's genre and reviews inside the book document, so one read returns everything. In Prisma I had to decide up front what is its own table and how the tables connect, and the schema file made those relationships explicit and enforced. It felt stricter at first, but it removed a whole class of "which copy is correct?" bugs.