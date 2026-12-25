"""Offline checks of the rules that decide what reaches the site."""
import os
import sys
from types import SimpleNamespace

import pytest

os.environ.setdefault("OPENAI_API_KEY", "test")
os.environ.setdefault("DATABASE_URL", "test")
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import extract as e  # noqa: E402
from rewrite_summaries import DUTY_RE  # noqa: E402


def test_fca_page_is_read_from_its_meta_tags(monkeypatch):
    page = ('<meta property="og:title" content="AI &amp; finance" />'
            '<meta property="funnelback:type" content="Good and poor practice,Publications" />'
            '<meta property="funnelback:published-date" content="2026/10/19" />'
            '<main><script>junk()</script>' + "Firms should test AI. " * 20 + '</main>')
    monkeypatch.setattr(e.requests, "get", lambda *a, **k: SimpleNamespace(
        text=page, raise_for_status=lambda: None))
    d = e._fetch_fca_article("https://www.fca.org.uk/x")
    assert (d["title"], d["format"], d["public_timestamp"]) == (
        "AI & finance", "Good and poor practice", "2026-10-19")
    assert "junk" not in d["_body_cache"]


def test_fca_sitemap_change_raises_the_alarm(monkeypatch):
    monkeypatch.setattr(e, "SOURCE_FAILURES", [])
    monkeypatch.setattr(e.requests, "get", lambda *a, **k: SimpleNamespace(
        text="<sitemapindex></sitemapindex>", raise_for_status=lambda: None))
    assert e.fetch_fca_documents("2026-01-01") == []
    assert e.SOURCE_FAILURES == ["FCA sitemap"]


def test_body_needs_repeated_ai_mentions():
    assert e.is_ai_relevant_doc("Using AI in social care", None)
    assert e.body_is_ai_relevant("AI developers, generative AI and foundation models")
    # One mention plus privacy-notice boilerplate let steel tariffs in.
    assert not e.is_ai_relevant_doc("Steel trade measures",
                                    "We may use AI. We do not use automated decision-making.")
    assert not e.is_ai_relevant("maintain certain Britain said aims")


@pytest.mark.parametrize("title", ["Post Office: privacy notice", "Personal information charter"])
def test_boilerplate_titles_are_skipped(title):
    assert e.is_excluded_title(title)


def test_title_naming_ai_is_kept():
    assert e.title_names_ai("AI Opportunities Action Plan")
    assert not e.title_names_ai("Industrial Strategy")


def test_quote_must_really_be_in_the_source():
    src = "Firms <b>must</b> keep\u00a0records of the \u201cmodel\u201d for 5 years."
    src = src.replace("<b>", "").replace("</b>", "")
    ok = SimpleNamespace(core_obligations=["Keep records"], source_quote='must keep records of the "model"')
    made_up = SimpleNamespace(core_obligations=["Keep records"], source_quote="must delete all records")
    missing = SimpleNamespace(core_obligations=["Keep records"], source_quote=None)
    no_duty = SimpleNamespace(core_obligations=[], source_quote=None)
    assert e.passes_quote_gate(ok, src)
    assert not e.passes_quote_gate(made_up, src)
    assert not e.passes_quote_gate(missing, src)
    assert e.passes_quote_gate(no_duty, src)


class FakeConn:
    """Records updates; returns `rows` from any select."""
    def __init__(self, rows):
        self.rows, self.updates = rows, []

    def cursor(self):
        return self

    def __enter__(self):
        return self

    def __exit__(self, *a):
        return False

    def execute(self, sql, params=()):
        if sql.startswith("update"):
            self.updates.append(params)

    def fetchall(self):
        return self.rows


@pytest.mark.parametrize("stored,now", [
    ("open_consultation", "closed_consultation"),
    ("open_call_for_evidence", "closed_call_for_evidence"),  # the type the old check missed
])
def test_closed_consultations_are_flipped(monkeypatch, stored, now):
    monkeypatch.setattr(e.time, "sleep", lambda s: None)
    monkeypatch.setattr(e, "_govuk_consultation", lambda url: (now, "2026-09-09"))
    conn = FakeConn([("id1", "https://www.gov.uk/x", stored)])
    e.refresh_open_consultations(conn)
    assert ("2026-09-09", "id1") in conn.updates
    assert any(u[0] == now for u in conn.updates)


def test_unreadable_consultation_is_left_alone(monkeypatch):
    monkeypatch.setattr(e.time, "sleep", lambda s: None)
    monkeypatch.setattr(e, "_govuk_consultation", lambda url: ("", None))
    conn = FakeConn([("id1", "https://www.gov.uk/x", "open_consultation")])
    e.refresh_open_consultations(conn)
    assert conn.updates == []


def test_blocked_source_is_recorded(monkeypatch):
    monkeypatch.setattr(e, "SOURCE_FAILURES", [])

    def blocked(*a, **k):
        raise RuntimeError("403")
    monkeypatch.setattr(e.requests, "get", blocked)
    assert e.fetch_ico_documents("2026-01-01") == []
    assert e.fetch_ico_consultations("2026-01-01") == []
    assert e.SOURCE_FAILURES == ["ICO sitemap"]


def test_duty_words_are_found():
    assert DUTY_RE.search("UK organisations must comply")
    assert not DUTY_RE.search("Schools can respond until February")


def test_closed_department_is_reported(monkeypatch):
    monkeypatch.setattr(e, "SOURCE_FAILURES", [])
    slug = "cabinet-office"

    class Reply:
        def __init__(self, closed):
            self.closed = closed

        def raise_for_status(self):
            pass

        def json(self):
            return {"details": {"govuk_status": "closed" if self.closed else "live"}}
    monkeypatch.setattr(e.requests, "get", lambda url, **k: Reply(url.endswith(slug)))
    e.check_departments()
    assert e.SOURCE_FAILURES == [f"GOV.UK organisation {slug}"]
