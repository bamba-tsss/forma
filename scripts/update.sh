#!/bin/sh
# Send the current JS to the phone (EAS Update, channel "apk").
# The public Supabase settings come from .env.local (git-ignored), exported here because with
# --environment EAS ignores .env.local. Personal seed data is never bundled (metro.config.js).
# Usage: sh scripts/update.sh "what changed"
set -e
cd "$(dirname "$0")/.."
eval "$(node -e '
const env=Object.fromEntries(require("fs").readFileSync(".env.local","utf8").split("\n").map(l=>l.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/)).filter(Boolean).map(m=>[m[1],m[2].replace(/^["\x27]|["\x27]$/g,"")]));
for (const k of ["EXPO_PUBLIC_SUPABASE_URL","EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]) { if(!env[k]) throw new Error("missing "+k+" in .env.local"); console.log(`export ${k}=${JSON.stringify(env[k])}`); }
')"
npx -y eas-cli@latest update --channel apk --platform android --environment production --message "${1:-update}" --non-interactive
# Refuse to call it done if the bundle cannot reach the database.
f=$(ls dist/_expo/static/js/android/*.hbc)
strings "$f" | grep -q "$EXPO_PUBLIC_SUPABASE_URL" && echo "OK: database settings are in the bundle" || { echo "WARNING: bundle has no database URL"; exit 1; }
