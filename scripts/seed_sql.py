"""Turn assets/data/seed.json into SQL that loads your history into the online database.

Usage: python3 -I scripts/seed_sql.py OUT_DIR
Writes OUT_DIR/001.sql, 002.sql ... (each a few hundred rows). Run them in order, after the
migration and after your user exists (Authentication -> Users). Rows go to the only user.
Safe to run twice: existing ids are skipped. OUT_DIR holds personal data: keep it out of git.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
COLS = {
    "exercises": ["name", "library_id", "unit", "step_kg", "tags", "cues"],
    "routines": ["title", "position", "notes"],
    "routine_items": ["routine_id", "exercise_id", "position", "sets", "rep_min", "rep_max", "duration_s",
                      "rest_s", "weight_kg", "warmups", "superset", "note"],
    "blocks": ["name", "start_date", "weeks", "deload_weeks"],
    "workouts": ["routine_id", "title", "started_at", "ended_at", "notes", "source"],
    "sets": ["workout_id", "exercise_id", "set_index", "kind", "weight_kg", "reps", "duration_s", "rpe"],
    "exercise_notes": ["workout_id", "exercise_id", "knee", "back", "note"],
    "measurements": ["date", "weight_kg", "waist_cm", "chest_cm", "note"],
}
JSON_COLS = {"tags", "cues", "warmups", "deload_weeks"}
USER = "(select id from auth.users order by created_at limit 1)"


def lit(v, col):
    if col in JSON_COLS:
        return "'" + json.dumps(v or []).replace("'", "''") + "'::jsonb"
    if v is None:
        return "null"
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, (int, float)):
        return repr(v)
    return "'" + str(v).replace("'", "''") + "'"


def main(out):
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    seed = json.load(open(ROOT / "assets/data/seed.json"))
    chunks, n = [], 0
    for table, cols in COLS.items():
        rows = seed.get(table, [])
        for i in range(0, len(rows), 400):
            vals = []
            for r in rows[i:i + 400]:
                vals.append("(" + ", ".join([lit(r["id"], "id"), USER] + [lit(r.get(c), c) for c in cols]
                                            + [lit(r["updated_at"], "updated_at")]) + ")")
            chunks.append(f"insert into public.{table} (id, user_id, {', '.join(cols)}, updated_at) values\n"
                          + ",\n".join(vals) + "\non conflict (id) do nothing;\n")
            n += len(vals)
    for i, c in enumerate(chunks, 1):
        (out / f"{i:03d}.sql").write_text(c)
    print(f"{len(chunks)} files, {n} rows -> {out}")


if __name__ == "__main__":
    main(sys.argv[1])
