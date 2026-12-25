# UK AI Policy Tracker

A web app that tracks UK AI policy documents (regulations, guidance, strategy, consultations, research, funding and international agreements) from GOV.UK, the ICO and other UK regulators.

A Python pipeline reads the sources, summarises each document with an LLM and writes it to Postgres. The Next.js frontend reads that database live, so new documents appear on the site without a redeploy.

**Live:** https://www.aipolicytracker.uk

## Pages

| Page | What it shows |
| --- | --- |
| `/` | Headline figures and recent activity |
| `/policy-explorer` | Every document, with search and filters. Filters are kept in the address, so a view can be shared |
| `/policy/[id]` | One document: summary, labels, closing date and link to the source |
| `/departments` | Activity broken down by government department |
| `/topics` | Documents grouped by topic |
| `/regulations` | Key AI legislation, and regulatory documents only |
| `/analytics` | Charts of trends over time |
| `/about`, `/privacy` | Background and policy pages |
| `/feed.xml` | RSS feed of the newest documents |
| `/updates.json` | Feed read by the AI Compliance Tool |

## Running it locally

You need Node.js 20.9+ and a PostgreSQL database (the project uses [Neon](https://neon.tech)).

```bash
npm install
```

Create `.env` in the project root:

```bash
POSTGRES_PRISMA_URL="postgresql://...?sslmode=require"   # pooled connection
POSTGRES_URL_NON_POOLING="postgresql://...?sslmode=require"  # direct connection
```

Then set up the database and start the dev server:

```bash
npx prisma db push    # create the tables
npx prisma db seed    # optional: load starter rows
npm run dev
```

Open http://localhost:3000.

## How it works

```
GOV.UK, ICO, FCA, Ofcom  ->  weekly job  ->  AI filter  ->  gpt-6-luna  ->  Postgres  ->  website
```

1. **Collect.** Every Monday at 06:00 UTC a GitHub Actions job runs `ingestion/extract.py`.
   It looks for documents published since the last run from:
   - GOV.UK: DBIST, DCMS, Cabinet Office, No 10, Home Office, Treasury, DHSC, DfE, CMA,
     FCA, MHRA, IPO and Ofqual, plus a separate sweep for their consultations. DSIT and
     DBT closed in July 2026 and are still swept for older documents. If a department
     closes or is renamed, the job fails with a message saying so.
   - The ICO: news pages and its own consultations (read from its sitemap).
     Looks back 30 days, because the ICO site sometimes blocks the job for a week or two.
   - The FCA site (read directly from its sitemap).
   - Ofcom: documents added by hand as text files in `ingestion/ofcom/`, because its
     site blocks automated access. See `ingestion/ofcom/README.md` for the format.
2. **Filter.** A document is kept only if it mentions AI. A hit in the title or summary is
   enough. A hit only in the body needs at least 3 clear mentions, and "automated
   decision" on its own never counts. Titles containing "privacy notice" or
   "personal information charter" are skipped.
3. **Label.** The full text goes to `gpt-6-luna`, which must fill in a fixed form:
   policy type, sector, a two-sentence summary, any obligations with the exact quote
   they came from, and an `ai_focus` score from 1 to 10 for how much the document is
   actually about AI.
4. **Save.** Each document becomes a row in the `Policy` table, keyed by its URL so
   nothing is stored twice. See [The review gate](#the-review-gate) for which rows the
   site shows. A final step stores closing dates and marks consultations and calls for
   evidence as closed once their deadline passes.
5. **Display.** The Next.js app on Vercel reads live rows published since 1 January 2025
   through Prisma. Pages rebuild from the database at most once an hour.

If a source cannot be read, the job saves everything else and then ends as **failed**,
naming the source, so GitHub emails you. The ICO site blocks the job from time to time,
so expect some of these. To catch up after a long block, run it by hand with `since` set
to the last good run.

What counts as a "regulatory document" is defined once, in `lib/regulatory.ts`, and used
for every count on the site. Above the Regulations table is a hand-written "Key AI
legislation" list (`components/StatutoryBaseline.tsx`) with each law's status. It is not
produced by the pipeline, so update it when AI law is made or commenced.

Known gaps: Ofcom only has the documents someone has added by hand, the FCA site source
currently finds nothing (FCA documents come through GOV.UK), the Bank of England is not
covered, and the summaries and labels come from a model, so some will be wrong.

## Updating the data

The pipeline lives in `ingestion/`. It fetches documents, classifies them with
`gpt-6-luna`, and writes them to Postgres.

```bash
cd ingestion
pip install -r requirements.txt
cp .env.example .env     # add OPENAI_API_KEY and DATABASE_URL
python extract.py                   # default: last 7 days
python extract.py --days 30         # a longer window
python extract.py --since 2026-01-01
```
`DATABASE_URL` here must be the **direct** Neon connection, not the pooler, because the
pipeline is a batch job that holds one connection and commits repeatedly.

This also runs automatically: `.github/workflows/etl.yml` runs it every Monday at
06:00 UTC, and you can trigger it by hand from the Actions tab. It needs the
`OPENAI_API_KEY` and `DATABASE_URL` repository secrets.

The same workflow has a `mode` input for cleaning up existing rows with
`ingestion/requalify.py`, which re-scores them with the current filter:
`requalify-dry-run` prints what would change, `requalify` applies it (and saves an
undo snapshot as a run artifact), and `requalify-revert` restores it (give the
`revert_run_id` of the run to undo).

Three more modes rewrite the summaries of existing rows with `ingestion/rewrite_summaries.py`:
`summaries-propose` writes the proposed changes to a run artifact and changes nothing,
`summaries-apply` applies them, and `summaries-revert` restores the old text (both take
the propose run's ID as `revert_run_id`).

The model is set in `ingestion/extract.py` (`ETL_MODEL`, default `gpt-6-luna`) and is a
reasoning model, so it takes `ETL_REASONING_EFFORT` (default `low`) instead of a
temperature. The `check-model` mode runs the real extraction at each effort level on
recent documents and prints the measured token use and cost, without writing anything.
OpenAI retires models regularly, so rerun it when switching model.

## The review gate

Every row has a `status`:

- `live`: shown on the site. Any obligations the model listed come with a quote that was
  found in the source text.
- `review`: the model listed obligations but its quote is not in the source text. Hidden from the
  site until a human reads it and sets `status = 'live'`.
- `excluded`: the model scored `ai_focus` below 6 and the title does not name AI, so
  the document is not really about AI. Hidden, but kept so it is not processed again.

The frontend only ever queries `status = 'live'`. The gate checks obligations, not every
sentence of a summary.

## Project layout

```
app/              Next.js App Router pages and API routes
components/       Shared UI components
lib/              Prisma client (prisma.ts), queries (data.ts), helpers
types/            TypeScript types for a policy document
schema.prisma     Database schema
prisma/seed.ts    Seed script
ingestion/        Python ETL pipeline
docs/             Developer guide
```

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` | Generate the Prisma client, then build |
| `npm start` | Serve the production build |
| `npm test` | Website tests (`tests/`) |
| `python -m pytest ingestion/tests` | Pipeline tests |

Both sets of tests and a type check run on every pull request (`.github/workflows/ci.yml`).

## More detail

- [`docs/DEVELOPER_GUIDE.md`](docs/DEVELOPER_GUIDE.md): architecture, page patterns, conventions. Read this before changing code.
- [`DEPLOY.md`](DEPLOY.md): deploying to Vercel.

## Licence

MIT
