#!/bin/sh
# Copy the progression rule and the coach's guard rails into the coach function, so the phone and
# the function compute the next session with the same code. Run after editing those files
# (npm test fails when the copies differ), then redeploy the function with every file in
# supabase/functions/coach (index.ts, brain.ts, logic/*.ts).
set -e
cd "$(dirname "$0")/.."
mkdir -p supabase/functions/coach/logic
for f in types units progression adjust pantry; do cp "src/logic/$f.ts" "supabase/functions/coach/logic/$f.ts"; done
echo "Copied to supabase/functions/coach/logic"
