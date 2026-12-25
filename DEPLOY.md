# Deploying

The website runs on Vercel and the weekly job runs on GitHub Actions. They keep separate
secrets.

## Website (Vercel)

Every push to `main` goes live automatically. Every other branch gets a preview.

Set these in the Vercel project, or the build fails:

- `POSTGRES_PRISMA_URL`: the pooled Neon connection
- `POSTGRES_URL_NON_POOLING`: the direct Neon connection

To undo a bad release, open the previous deployment in Vercel and choose **Promote to
Production**, or revert the commit on `main`.

New documents need no deploy. Pages rebuild from the database at most once an hour.

## Weekly job (GitHub Actions)

`.github/workflows/etl.yml` needs these repository secrets:

- `OPENAI_API_KEY`
- `DATABASE_URL`: the **direct** Neon connection

## Database changes

Add the column to the database before the site that reads it goes live, otherwise pages
fail. `ingestion/extract.py` adds its own new columns when it runs.
