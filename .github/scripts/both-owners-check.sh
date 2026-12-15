#!/usr/bin/env bash
# Comprueba que los Code Owners requeridos han aprobado la PR sobre su último commit
# y publica el estado "both-owners-approval" en el commit de cabecera.
# El autor de la PR no puede aprobarse a sí mismo, así que no se le exige.
set -euo pipefail

: "${REPO:?}" "${PR:?}" "${HEAD_SHA:?}" "${AUTHOR:?}"
OWNERS="${OWNERS:-Maanuel77 DevJavierGomez}"
CONTEXT="both-owners-approval"

author_lc=$(echo "$AUTHOR" | tr '[:upper:]' '[:lower:]')

# Último review (APPROVED / CHANGES_REQUESTED / DISMISSED) de cada usuario;
# solo cuenta si es APPROVED y está hecho sobre el commit actual de la PR.
approved=$(gh api --paginate "repos/$REPO/pulls/$PR/reviews" | "${PYTHON:-python3}" -c '
import json, sys
head = sys.argv[1]
# --paginate concatena una lista JSON por página: [..][..]
text, dec, i, reviews = sys.stdin.read(), json.JSONDecoder(), 0, []
while i < len(text):
    while i < len(text) and text[i].isspace():
        i += 1
    if i >= len(text):
        break
    page, i = dec.raw_decode(text, i)
    reviews += page
last = {}
for r in sorted(reviews, key=lambda r: r["submitted_at"]):
    if r["state"] in ("APPROVED", "CHANGES_REQUESTED", "DISMISSED"):
        last[r["user"]["login"].lower()] = r
for login, r in last.items():
    if r["state"] == "APPROVED" and r["commit_id"] == head:
        print(login)
' "$HEAD_SHA")

missing=()
for owner in $OWNERS; do
  owner_lc=$(echo "$owner" | tr '[:upper:]' '[:lower:]')
  [ "$owner_lc" = "$author_lc" ] && continue
  echo "$approved" | grep -qx "$owner_lc" || missing+=("$owner")
done

if [ "${#missing[@]}" -eq 0 ]; then
  state="success"
  desc="Aprobada por todos los Code Owners requeridos"
else
  state="pending"
  desc="Falta la aprobación de: ${missing[*]}"
fi

echo "PR #$PR (autor: $AUTHOR) -> $state: $desc"
gh api -X POST "repos/$REPO/statuses/$HEAD_SHA" \
  -f state="$state" -f context="$CONTEXT" -f description="$desc" > /dev/null
