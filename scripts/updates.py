#!/usr/bin/env python3
"""Attach later news to stories already in print: updates.py FILE.json

FILE is a list of {"id": "<edition date>/<story slug>", "date", "text", "source_url"}. Each one becomes that story's
`update` (replacing an older one). Unknown stories are reported and skipped. Run the validator afterward.
"""
import json, os, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "content", "editions")


def main(path):
    done = 0
    for u in json.load(open(path)):
        date, _, slug = u["id"].partition("/")
        p = os.path.join(ROOT, os.path.basename(date) + ".json")
        e = json.load(open(p)) if os.path.exists(p) else {"items": []}
        item = next((i for i in e["items"] if i["slug"] == slug), None)
        if not item:
            print(f"skipped, no such story: {u['id']}")
            continue
        item["update"] = {k: u[k] for k in ("date", "text", "source_url")}
        with open(p + ".tmp", "w") as f:
            json.dump(e, f, indent=2, ensure_ascii=False)
            f.write("\n")
        os.replace(p + ".tmp", p)
        done += 1
        print(f"updated {u['id']}")
    print(f"{done} updates")


if __name__ == "__main__":
    main(sys.argv[1])
