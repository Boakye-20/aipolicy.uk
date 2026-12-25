"""
rewrite_summaries.py — rewrite stored summaries that state a duty ("UK
organisations must ...") with the current ai_summary instructions in extract.py,
from the document's own text.

Two steps, so what is applied is exactly what was reviewed:
    python rewrite_summaries.py propose          # writes summary_changes.json only
    python rewrite_summaries.py apply            # writes the "new" texts to the database
    python rewrite_summaries.py revert           # writes the "old" texts back

Rows whose source text can't be read are left alone. Reads DATABASE_URL, and
OPENAI_API_KEY for propose. The ETL workflow has a mode for each step.
"""

import json
import os
import re
import sys
from concurrent.futures import ThreadPoolExecutor

import psycopg
from pydantic import BaseModel, Field

import extract as e

CHANGES = os.path.join(os.path.dirname(os.path.abspath(__file__)), "summary_changes.json")
DUTY_RE = re.compile(r"\b(must|required?|requires|requiring|need(s|ed)? to|should|shall|"
                     r"ha(s|ve) to|obliged|mandat\w+)\b", re.IGNORECASE)


class SummaryOnly(BaseModel):
    ai_summary: str = Field(description=e.PolicyExtraction.model_fields["ai_summary"].description)


def source_text(url: str):
    if url.startswith("https://www.gov.uk/"):
        return e.fetch_body_text(url)
    fetch = {"https://ico.org.uk/": e._fetch_ico_article,
             "https://www.fca.org.uk/": e._fetch_fca_article}
    for prefix, fn in fetch.items():
        if url.startswith(prefix):
            doc = fn(url)
            return doc["_body_cache"] if doc else None
    return None


def rewrite(row):
    rid, title, url, fmt, old = row
    text = source_text(url)
    if not text:
        return row, None
    try:
        c = e.client.beta.chat.completions.parse(
            model=e.MODEL, reasoning_effort=e.REASONING_EFFORT,
            messages=[
                {"role": "system", "content":
                    "You summarise UK government and regulator documents about AI. State only what "
                    "the document says. Never state or imply a duty it does not impose."},
                {"role": "user", "content":
                    f"Title: {title}\nDocument type: {fmt}\n\nSource text:\n{text}"}],
            response_format=SummaryOnly)
        return row, c.choices[0].message.parsed.ai_summary.strip()
    except Exception as exc:
        print("  [failed]", title[:60], exc)
        return row, None


def propose():
    with psycopg.connect(e.DATABASE_URL) as conn, conn.cursor() as cur:
        cur.execute('select id, title, url, "format", ai_summary from "Policy" '
                    "where status = 'live' and ai_summary is not null order by published_date desc nulls last")
        rows = [r for r in cur.fetchall() if DUTY_RE.search(r[4])]
    with ThreadPoolExecutor(8) as pool:
        results = list(pool.map(rewrite, rows))
    changes = [{"id": r[0], "title": r[1], "url": r[2], "format": r[3], "old": r[4], "new": new}
               for r, new in results if new]
    with open(CHANGES, "w", encoding="utf-8") as f:
        json.dump(changes, f, ensure_ascii=False, indent=1)
    still = sum(bool(DUTY_RE.search(c["new"])) for c in changes)
    print(f"{len(rows)} summaries state a duty. {len(changes)} rewritten "
          f"({still} still state one), {len(rows) - len(changes)} left alone (source unreadable).")


def write(target, expected):
    """Only touches rows whose summary is still the text we expect."""
    with open(CHANGES, encoding="utf-8") as f:
        changes = json.load(f)
    n = 0
    with psycopg.connect(e.DATABASE_URL) as conn, conn.cursor() as cur:
        for c in changes:
            cur.execute('update "Policy" set ai_summary = %s, summary_word_count = %s '
                        "where id = %s and ai_summary = %s",
                        (c[target], len(c[target].split()), c["id"], c[expected]))
            n += cur.rowcount
    print(f"{n}/{len(changes)} summaries set to the {target} text.")


if __name__ == "__main__":
    steps = {"propose": propose, "apply": lambda: write("new", "old"), "revert": lambda: write("old", "new")}
    if len(sys.argv) != 2 or sys.argv[1] not in steps:
        sys.exit(__doc__)
    steps[sys.argv[1]]()
