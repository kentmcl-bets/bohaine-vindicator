#!/bin/sh
# Live launch check for a bet. Usage: sh scripts/launch-check.sh https://domain.com [/extra-path ...]
set -u
BASE="${1:?usage: launch-check.sh https://domain.com [/path ...]}"; shift
CB="cb=$(date +%s)"
echo "== status codes"
for p in / /privacy /sitemap.xml /robots.txt /opengraph-image /icon "$@"; do
  printf '%-22s %s\n' "$p" "$(curl -s -o /dev/null -L -w '%{http_code} -> %{url_effective}' "$BASE$p?$CB")"
done
printf '%-22s %s\n' "/no-such-page (404?)" "$(curl -s -o /dev/null -w '%{http_code}' "$BASE/no-such-page-$CB")"
echo "== indexability"
H=$(curl -s "$BASE/?$CB")
curl -sI "$BASE/" | grep -i x-robots-tag || echo "no x-robots-tag header (good)"
echo "robots meta: $(echo "$H" | grep -o '<meta name="robots"[^>]*>' || echo none) (must not say noindex)"
echo "$H" | grep -o '<title>[^<]*'
echo "$H" | grep -o 'rel="canonical" href="[^"]*"'
echo "GA tag: $(echo "$H" | grep -o 'G-[A-Z0-9]*' | sort -u | tr '\n' ' ')"
echo "== robots.txt"; curl -s "$BASE/robots.txt?$CB"
echo; echo "== sitemap"; curl -s "$BASE/sitemap.xml?$CB" | grep -o '<loc>[^<]*'
