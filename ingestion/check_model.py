"""
check_model.py — run the real extraction on a few recent documents at each
reasoning effort and print the token use and cost, so the effort setting (and a
model change) can be judged on measured numbers rather than list prices.

Reads DATABASE_URL + OPENAI_API_KEY; writes nothing. From ingestion/:
    python check_model.py              # 8 documents
    python check_model.py --docs 4
"""

import argparse
import os
import sys

import psycopg

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

import extract as e

# USD per 1M tokens (developers.openai.com/api/docs/models, Oct 2026).
PRICES = {"gpt-6-luna": (0.10, 0.50), "gpt-4o-mini": (0.15, 0.60)}
EFFORTS = ("none", "low", "medium")


def main(n_docs):
    with psycopg.connect(os.environ["DATABASE_URL"].strip()) as conn, conn.cursor() as cur:
        cur.execute(
            'select title, url, description from "Policy" '
            "where status = 'live' and url like 'https://www.gov.uk/%%' "
            "order by published_date desc nulls last limit %s", (n_docs,))
        docs = [{"title": t, "link": u, "description": d or ""} for t, u, d in cur.fetchall()]

    totals = {}
    orig = e.client.beta.chat.completions.parse

    def spy(*a, **k):
        r = orig(*a, **k)
        u = r.usage
        t = totals[e.REASONING_EFFORT]
        t["in"] += u.prompt_tokens
        t["out"] += u.completion_tokens
        t["reasoning"] += (u.completion_tokens_details.reasoning_tokens or 0)
        return r

    e.client.beta.chat.completions.parse = spy
    print(f"model={e.MODEL}, {len(docs)} documents\n")
    for effort in EFFORTS:
        e.REASONING_EFFORT = effort
        totals[effort] = {"in": 0, "out": 0, "reasoning": 0}
        scores = []
        for d in docs:
            x = e.extract(dict(d))
            scores.append(x.ai_focus if x else None)
        print(f"effort={effort:6} ai_focus per document: {scores}")

    pin, pout = PRICES[e.MODEL]
    print(f"\n{'effort':8}{'in/doc':>9}{'out/doc':>9}{'(reasoning)':>13}{'$/doc':>10}{'$/800 docs':>12}")
    for effort, t in totals.items():
        n = len(docs)
        cost = (t["in"] * pin + t["out"] * pout) / 1e6 / n
        print(f"{effort:8}{t['in']/n:9.0f}{t['out']/n:9.0f}{t['reasoning']/n:13.0f}{cost:10.5f}{cost*800:12.2f}")

    # Old model for comparison: same prompts, output sized like the no-reasoning run.
    t = totals["none"]
    n = len(docs)
    old = (t["in"] * PRICES["gpt-4o-mini"][0] + t["out"] * PRICES["gpt-4o-mini"][1]) / 1e6 / n
    print(f"{'4o-mini':8}{t['in']/n:9.0f}{t['out']/n:9.0f}{'-':>13}{old:10.5f}{old*800:12.2f}  (estimate)")


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--docs", type=int, default=8)
    sys.exit(main(p.parse_args().docs))
