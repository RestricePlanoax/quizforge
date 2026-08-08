# QuizForge

QuizForge is a production-ready SaaS starter for generating high-quality multiple choice quizzes from PDFs.

## Stack

- Next.js 15 App Router
- TypeScript
- Tailwind CSS
- shadcn/ui-style components
- Clerk Authentication
- Supabase Postgres
- Prisma ORM
- Supabase Storage
- OpenAI API
- Vercel

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Copy environment variables:

```bash
cp .env.example .env
```

3. Fill in Clerk, Supabase, Supabase Storage, and OpenAI credentials.

4. Generate Prisma Client and push the schema:

```bash
npm run db:generate
npm run db:push
```

5. Run the app:

```bash
npm run dev
```

## Important Routes

- `/` landing page
- `/sign-in` Clerk sign in
- `/sign-up` Clerk sign up
- `/dashboard` protected dashboard
- `/dashboard/new` upload and generate quiz
- `/dashboard/quiz/[id]` quiz details

## API

- `POST /api/upload` authenticated PDF upload through the configured storage provider
- `POST /api/generate-quiz` extracts PDF text, calls OpenAI, saves quiz and questions
- `GET /api/quizzes` returns current user's quizzes
- `GET /api/quiz/[id]` returns one quiz with questions

## Database Models

- `User`
- `UploadedFile`
- `Quiz`
- `Question`

`UploadedFile` binds each storage key to the authenticated user before quiz generation. Quiz generation accepts the saved file key, not an arbitrary client-provided URL.

## MVP Limits

- PDF uploads are limited to 16MB.
- Extracted PDF text is cleaned and capped before being sent to OpenAI.
- Scanned/image-only PDFs are rejected with a clear no-readable-text error.

## Vercel Deployment

Add the variables from `.env.example` to Vercel Project Settings. Use Supabase's pooled `DATABASE_URL` and direct `DIRECT_URL`. Prisma Client is generated during `postinstall` and again before `next build`.

For schema deployment, run Prisma migrations from your local machine or CI:

```bash
npm run db:migrate
```

Then deploy to Vercel.

## Local SQLite

For quick local testing without Supabase, set:

```env
FILE_STORAGE_PROVIDER=local
DATABASE_PROVIDER=sqlite
DATABASE_URL="file:./dev.db"
DIRECT_URL=
```

Then run:

```bash
npm run db:generate
npm run db:push:sqlite
npm run dev
```

Prisma chooses the database provider when the client is generated. Switching between SQLite and Postgres means running `npm run db:generate` again after changing `.env`.

## Storage Providers

The app uses a storage adapter boundary in `services/storage`.

- `local`: stores PDFs in `.local-uploads` for development.
- `supabase`: stores PDFs in a Supabase Storage bucket for production.

Set the provider with:

```env
FILE_STORAGE_PROVIDER=supabase
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_STORAGE_BUCKET=quizforge-pdfs
```

Create a private Supabase Storage bucket named `quizforge-pdfs` before deploying. The app uses the service role key only on the server to upload and download PDFs.
