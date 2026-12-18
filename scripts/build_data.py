"""Build the app's bundled data.

Usage (from the repo root):
  python3 -I scripts/build_data.py --library /path/to/free-exercise-db/exercises.json \
      --source /path/to/your/training-folder

The source folder holds a Hevy export (hevy-exports/<date>/workout_data.csv), the current routines
(plans/YYYY-MM.routines.json) and measurements.md. Your own exercise mapping and cues go in
scripts/my_data.py (see scripts/my_data.example.py).

Writes:
  assets/data/library.json  public exercise library (free-exercise-db, Unlicense), slimmed
  assets/data/seed.json     your exercises, routines, workout history and measurements.
                            Personal health data: git-ignored, never commit it.
"""
import argparse
import csv
import hashlib
import json
import re
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# Your exercises, cues and routine extras live in scripts/my_data.py (git-ignored, personal).
# Without it, scripts/my_data.example.py is used. Copy it to my_data.py and edit it.
def _load_my_data():
    import importlib.util
    here = Path(__file__).resolve().parent
    path = here / "my_data.py"
    if not path.exists():
        path = here / "my_data.example.py"
    spec = importlib.util.spec_from_file_location("my_data", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


_my = _load_my_data()
MY_EXERCISES, CUES, DEFAULT_ROUTINE_EXTRAS = _my.MY_EXERCISES, _my.CUES, _my.DEFAULT_ROUTINE_EXTRAS
ID_OVERRIDES = getattr(_my, "ID_OVERRIDES", {})

LB = 0.45359237


def slug(s):
    return re.sub(r"[^a-z0-9]+", "_", s.lower()).strip("_")


def uid(*parts):
    return hashlib.sha1("|".join(map(str, parts)).encode()).hexdigest()[:20]


def hevy_time(s):
    if not s:
        return None
    return datetime.strptime(s, "%d %b %Y, %H:%M").strftime("%Y-%m-%dT%H:%M:00")


def build_library(src):
    lib = json.load(open(src))
    out = []
    for e in lib:
        out.append({
            "id": e["id"], "name": e["name"], "equipment": e.get("equipment") or "other",
            "category": e["category"], "level": e.get("level"),
            "primary": e["primaryMuscles"], "secondary": e["secondaryMuscles"],
            "steps": e["instructions"], "images": e["images"],
        })
    out.sort(key=lambda e: e["name"])
    return out


def build_seed(coach):
    coach = Path(coach)
    exercises = {}
    now = "2026-12-04T00:00:00"

    def ex_id(name):
        if name not in exercises:
            lib_id, unit, step, tags = MY_EXERCISES.get(name, (None, "kg", 2.5, []))
            exercises[name] = {
                "id": ID_OVERRIDES.get(name, "ex_" + slug(name)), "name": name, "library_id": lib_id, "unit": unit,
                "step_kg": round(step * LB, 3) if unit == "lb" else step,
                "tags": tags, "cues": CUES.get(name, []), "updated_at": now,
            }
        return exercises[name]["id"]

    # Routines (current block)
    plan = json.load(open(sorted((coach / "plans").glob("*.routines.json"))[-1]))
    routines, items = [], []
    for pos, r in enumerate(plan["routines"]):
        rid = "rt_" + slug(r["title"])
        routines.append({"id": rid, "title": r["title"], "position": pos, "notes": r.get("notes", ""),
                         "updated_at": "2026-11-29T12:00:00"})
        exs = DEFAULT_ROUTINE_EXTRAS.get(r["title"], []) + r["exercises"]
        for i, e in enumerate(exs):
            reps = e["reps"]
            duration = None
            if isinstance(reps[0], str) and reps[0].endswith("s"):
                duration = int(reps[0][:-1])
                rmin = rmax = None
            else:
                rmin, rmax = reps[0], reps[-1]
            w = e.get("weight")
            if w is not None and e.get("unit") == "lb":
                w = round(w * LB, 2)
            items.append({
                "id": uid(rid, i, e["name"]), "routine_id": rid, "exercise_id": ex_id(e["name"]),
                "position": i, "sets": e["sets"], "rep_min": rmin, "rep_max": rmax,
                "duration_s": duration, "rest_s": e.get("rest", 90), "weight_kg": w,
                "warmups": e.get("warmups", []), "superset": e.get("superset"),
                "note": e.get("notes", ""), "updated_at": "2026-11-29T12:00:00",
            })

    # Hevy history (latest export contains everything)
    exports = sorted(p for p in (coach / "hevy-exports").iterdir() if (p / "workout_data.csv").exists())
    rows = list(csv.DictReader(open(exports[-1] / "workout_data.csv")))
    title_to_routine = {r["title"]: r["id"] for r in routines}
    workouts, sets, ex_notes = {}, [], {}
    for r in rows:
        start = hevy_time(r["start_time"])
        wid = uid("hevy", r["title"], start)
        if wid not in workouts:
            workouts[wid] = {"id": wid, "routine_id": title_to_routine.get(r["title"]), "title": r["title"],
                             "started_at": start, "ended_at": hevy_time(r["end_time"]),
                             "notes": r.get("description") or "", "source": "hevy", "updated_at": start}
        eid = ex_id(r["exercise_title"])
        idx = int(r["set_index"])
        sets.append({
            "id": uid(wid, eid, r.get("superset_id"), idx, r["exercise_title"]), "workout_id": wid,
            "exercise_id": eid, "set_index": idx, "kind": "warmup" if r["set_type"] == "warmup" else "normal",
            "weight_kg": float(r["weight_kg"]) if r["weight_kg"] else None,
            "reps": int(float(r["reps"])) if r["reps"] else None,
            "duration_s": int(float(r["duration_seconds"])) if r["duration_seconds"] else None,
            "rpe": float(r["rpe"]) if r.get("rpe") else None, "updated_at": start,
        })
        note = (r.get("exercise_notes") or "").strip()
        if note and (wid, eid) not in ex_notes:
            m = re.search(r"(\d+(?:\.\d+)?)\s*/\s*(10|4)\b", note)
            knee = None
            if m and "range" not in note.lower()[: m.start()]:
                knee = float(m.group(1))
            ex_notes[(wid, eid)] = {"id": uid("note", wid, eid), "workout_id": wid, "exercise_id": eid,
                                    "knee": knee, "back": None, "note": note, "updated_at": start}

    # Measurements: table in measurements.md
    meas = []
    for line in open(coach / "measurements.md"):
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) < 4 or not re.match(r"~?\d{1,2} \w{3} \d{4}", cells[0]):
            continue
        try:
            d = datetime.strptime(cells[0].lstrip("~"), "%d %b %Y").strftime("%Y-%m-%d")
        except ValueError:
            continue

        def num(s):
            s = s.replace("~", "").split(" ")[0]
            try:
                return float(s)
            except ValueError:
                return None
        waist = num(cells[2])
        if "typo" in cells[4] if len(cells) > 4 else False:
            waist = None
        meas.append({"id": uid("m", d), "date": d, "weight_kg": num(cells[1]), "waist_cm": waist,
                     "chest_cm": num(cells[3]), "note": cells[4] if len(cells) > 4 else "",
                     "updated_at": d + "T08:00:00"})

    block = {"id": "block_2026_12", "name": plan.get("folder", "Block"), "start_date": plan["start"],
             "weeks": 4, "deload_weeks": [1], "updated_at": "2026-11-29T12:00:00"}
    return {
        "version": 1,
        "exercises": list(exercises.values()), "routines": routines, "routine_items": items,
        "workouts": list(workouts.values()), "sets": sets, "exercise_notes": list(ex_notes.values()),
        "measurements": meas, "blocks": [block],
    }


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--library", required=True)
    ap.add_argument("--source", "--coach", dest="coach", required=True,
                    help="folder with hevy-exports/, plans/*.routines.json and measurements.md")
    a = ap.parse_args()
    lib = build_library(a.library)
    json.dump(lib, open(ROOT / "assets/data/library.json", "w"), ensure_ascii=False, separators=(",", ":"))
    seed = build_seed(a.coach)
    json.dump(seed, open(ROOT / "assets/data/seed.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(f"library {len(lib)} | exercises {len(seed['exercises'])} routines {len(seed['routines'])} "
          f"items {len(seed['routine_items'])} workouts {len(seed['workouts'])} sets {len(seed['sets'])} "
          f"notes {len(seed['exercise_notes'])} measurements {len(seed['measurements'])}")
