#!/usr/bin/env python3
"""Turn reader votes into front-page nudges: writes content/votes.json as {"<date>/<slug>": {"boost", "hot"}}.

Reads the last 10 days from GA4, live site only. Taps taken back are subtracted, and a story never counts more votes
than people. Raw counts are printed for the log and never written, because this repo is public. On any failure the
old file is left alone and the exit code is 1.
"""
import json, os, re, sys
from google.oauth2 import service_account
from googleapiclient.discovery import build

KEY, PROP, HOST = "/opt/hermes-secrets/site_analytics_sa.json", "properties/571692543", "bohainevindicator.com"
ID = re.compile(r"^\d{4}-\d{2}-\d{2}/[a-z0-9][a-z0-9-]{0,79}$")
HOT_NET, HOT_SHARE, MAX_BOOST = 5, 0.75, 1.5
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "content", "votes.json")


def score(up, down):
    """Net votes on a curve: 1 vote moves a story 0.25, 5 move it 0.75, and no crowd moves it more than 1.5."""
    net = up - down
    return {"boost": round(MAX_BOOST * net / (abs(net) + 5), 2), "hot": net >= HOT_NET and up / (up + down) >= HOT_SHARE}


def main():
    c = service_account.Credentials.from_service_account_file(KEY, scopes=["https://www.googleapis.com/auth/analytics.readonly"])
    flt = lambda f, v: {"filter": {"fieldName": f, "stringFilter": {"value": v}}}
    r = build("analyticsdata", "v1beta", credentials=c, cache_discovery=False).properties().runReport(property=PROP, body={
        "dateRanges": [{"startDate": "10daysAgo", "endDate": "today"}],
        "dimensions": [{"name": "customEvent:where"}, {"name": "customEvent:how"}],
        "metrics": [{"name": "eventCount"}, {"name": "activeUsers"}], "limit": 2000,
        "dimensionFilter": {"andGroup": {"expressions": [flt("eventName", "story_vote"), flt("hostName", HOST)]}}}).execute()
    n = {}
    for row in r.get("rows", []):
        sid, how = (d["value"] for d in row["dimensionValues"])
        if ID.match(sid) and how in ("up", "down", "undo_up", "undo_down"):
            n.setdefault(sid, {})[how] = [int(m["value"]) for m in row["metricValues"]]
    out = {}
    for sid, v in sorted(n.items()):
        def net(d):
            taps, people = v.get(d, [0, 0])
            return max(0, min(taps - v.get("undo_" + d, [0, 0])[0], people))
        up, down = net("up"), net("down")
        print(f"{sid}: {up} up, {down} down")
        if up or down:
            out[sid] = score(up, down)
    with open(OUT + ".tmp", "w") as f:
        json.dump(out, f, indent=2)
        f.write("\n")
    os.replace(OUT + ".tmp", OUT)
    print(f"{len(out)} stories with votes")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        sys.exit(f"votes not updated: {str(e)[:200]}")
