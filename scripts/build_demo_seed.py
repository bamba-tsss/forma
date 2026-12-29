#!/usr/bin/env python3
"""Build assets/data/seed.demo.json: a made-up athlete for the web preview and the README screenshots.

Nothing here is real data. Four routines on a rotation, six weeks of workouts with double
progression, weekly measurements, daily back checks, a week of meals and a few coach messages,
all dated up to yesterday so "Hoje" shows the next workout.

Usage: python3 -I scripts/build_demo_seed.py [--today YYYY-MM-DD]
"""
import argparse
import hashlib
import json
import random
from datetime import date, datetime, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# name -> (library id, unit, step in that unit, tags, start kg, rep range, sets)
EX = {
    "Back Squat (Barbell)": ("Barbell_Squat", "kg", 2.5, [], 70, (6, 8), 3),
    "Romanian Deadlift (Barbell)": ("Romanian_Deadlift", "kg", 2.5, ["hinge"], 60, (8, 10), 3),
    "Leg Press Horizontal (Machine)": ("Leg_Press", "kg", 5, ["knee"], 110, (10, 12), 3),
    "Lying Leg Curl (Machine)": ("Lying_Leg_Curls", "kg", 2.5, [], 35, (10, 12), 3),
    "Standing Calf Raise (Machine)": ("Standing_Calf_Raises", "kg", 5, [], 60, (10, 15), 3),
    "Plank": ("Plank", "kg", 0, ["core"], None, None, 3),
    "Bench Press (Barbell)": ("Barbell_Bench_Press_-_Medium_Grip", "kg", 2.5, [], 62.5, (6, 8), 3),
    "Seated Cable Row - V Grip (Cable)": ("Seated_Cable_Rows", "kg", 2.5, [], 50, (8, 10), 3),
    "Shoulder Press (Dumbbell)": ("Dumbbell_Shoulder_Press", "kg", 2, [], 18, (8, 10), 3),
    "Lat Pulldown (Cable)": ("Wide-Grip_Lat_Pulldown", "kg", 2.5, [], 52.5, (8, 10), 3),
    "Triceps Rope Pushdown": ("Triceps_Pushdown_-_Rope_Attachment", "kg", 2.5, [], 22.5, (10, 12), 3),
    "Bicep Curl (Dumbbell)": ("Dumbbell_Bicep_Curl", "kg", 2, [], 12, (10, 12), 3),
    "Deadlift (Trap bar)": ("Trap_Bar_Deadlift", "kg", 5, ["knee", "hinge"], 90, (5, 6), 3),
    "Dumbbell Step Up": ("Dumbbell_Step_Ups", "kg", 2, ["knee"], 14, (8, 10), 3),
    "Hip Thrust (Barbell)": ("Barbell_Hip_Thrust", "kg", 5, ["hinge"], 80, (8, 10), 3),
    "Leg Extension (Machine)": ("Leg_Extensions", "kg", 5, ["knee"], 40, (10, 12), 3),
    "Hanging Leg Raise": ("Hanging_Leg_Raise", "kg", 0, ["core"], None, (8, 12), 3),
    "Incline Bench Press (Dumbbell)": ("Incline_Dumbbell_Press", "kg", 2, [], 22, (8, 10), 3),
    "Iso-Lateral Row (Machine)": ("Leverage_Iso_Row", "kg", 5, [], 60, (8, 10), 3),
    "Pull Up": ("Pullups", "kg", 0, [], None, (5, 8), 3),
    "Lateral Raise (Dumbbell)": ("Side_Lateral_Raise", "kg", 1, [], 8, (12, 15), 3),
    "Face Pull": ("Face_Pull", "kg", 2.5, [], 20, (12, 15), 3),
    "Hammer Curl (Dumbbell)": ("Hammer_Curls", "kg", 2, [], 12, (10, 12), 3),
    "Cycling": ("Bicycling_Stationary", "kg", 0, ["warmup"], None, None, 1),
}
CUES = {
    "Back Squat (Barbell)": ["Brace before you unrack", "Knees track over the toes", "Stand up through the whole foot"],
    "Romanian Deadlift (Barbell)": ["Soft knees, push hips back", "Bar slides down the thighs, back flat",
                                    "Stop when hamstrings stretch; never to failure"],
    "Deadlift (Trap bar)": ["Stand in the middle, grip the high handles", "Chest up, push the floor away", "Never to failure"],
}
ROUTINES = [
    ("Lower A - Squat", ["Cycling", "Back Squat (Barbell)", "Romanian Deadlift (Barbell)", "Leg Press Horizontal (Machine)",
                         "Lying Leg Curl (Machine)", "Standing Calf Raise (Machine)", "Plank"]),
    ("Upper A - Push", ["Bench Press (Barbell)", "Seated Cable Row - V Grip (Cable)", "Shoulder Press (Dumbbell)",
                        "Lat Pulldown (Cable)", "Triceps Rope Pushdown", "Bicep Curl (Dumbbell)"]),
    ("Lower B - Hinge", ["Cycling", "Deadlift (Trap bar)", "Dumbbell Step Up", "Hip Thrust (Barbell)",
                         "Leg Extension (Machine)", "Hanging Leg Raise"]),
    ("Upper B - Pull", ["Incline Bench Press (Dumbbell)", "Iso-Lateral Row (Machine)", "Pull Up",
                        "Lateral Raise (Dumbbell)", "Face Pull", "Hammer Curl (Dumbbell)"]),
]
SUPERSETS = {("Upper A - Push", "Triceps Rope Pushdown"): 1, ("Upper A - Push", "Bicep Curl (Dumbbell)"): 1,
             ("Upper B - Pull", "Face Pull"): 1, ("Upper B - Pull", "Hammer Curl (Dumbbell)"): 1}
WARMUPS = {"Back Squat (Barbell)": ["20 kg x 10", "40 kg x 6", "55 kg x 3"], "Bench Press (Barbell)": ["20 kg x 10", "40 kg x 5"],
           "Deadlift (Trap bar)": ["50 kg x 6", "70 kg x 3"]}
MEALS = [
    ("08:00", "Iogurte grego com granola e banana", 420, 28),
    ("12:30", "Arroz, feijão, frango grelhado e salada", 720, 52),
    ("16:00", "Whey com leite e uma maçã", 290, 32),
    ("20:00", "Omelete de 3 ovos com queijo e pão integral", 560, 38),
    ("20:30", "Salmão, batata-doce e brócolis", 640, 45),
    ("13:00", "Wrap de carne moída com legumes", 610, 41),
]


def uid(*parts):
    return hashlib.sha1("|".join(map(str, parts)).encode()).hexdigest()[:20]


def ts(d, hh, mm=0):
    return datetime(d.year, d.month, d.day, hh, mm).strftime("%Y-%m-%dT%H:%M:00")


def round_to(x, step):
    return round(round(x / step) * step, 2) if step else x


# name, amount, kcal / protein / carbs / fat per 100 g, % left
PANTRY = [
    ("Peito de frango", "1 kg", 106, 23, 0, 1.5, 60),
    ("Iogurte skyr natural", "2 × 500 g", 62, 11, 4, 0.2, 100),
    ("Ovos", "10 ovos", 137, 12, 1, 9.5, 20),
    ("Aveia em flocos", "500 g", 370, 13.5, 59, 7, 80),
    ("Brócolis", "500 g", 34, 3, 3, 0.4, 0),
]


def build(today):
    rnd = random.Random(7)
    stamp = ts(today - timedelta(days=43), 12)
    ex_id = {n: "ex_" + uid("demo", n)[:12] for n in EX}
    exercises = [{"id": ex_id[n], "name": n, "library_id": v[0], "unit": v[1], "step_kg": v[2], "tags": v[3],
                  "cues": CUES.get(n, []), "updated_at": stamp} for n, v in EX.items()]
    routines, items = [], []
    for pos, (title, names) in enumerate(ROUTINES):
        rid = "rt_" + uid("demo", title)[:12]
        routines.append({"id": rid, "title": title, "position": pos, "notes": "", "updated_at": stamp})
        for i, n in enumerate(names):
            lib, unit, step, tags, kg, reps, sets = EX[n]
            timed = reps is None
            items.append({"id": uid("item", title, n), "routine_id": rid, "exercise_id": ex_id[n], "position": i,
                          "sets": sets, "rep_min": None if timed else reps[0], "rep_max": None if timed else reps[1],
                          "duration_s": (300 if n == "Cycling" else 45) if timed else None,
                          "rest_s": 0 if n == "Cycling" else (150 if reps and reps[1] <= 8 else 90),
                          "weight_kg": kg, "warmups": WARMUPS.get(n, []), "superset": SUPERSETS.get((title, n)),
                          "note": "", "updated_at": stamp})

    # Six weeks, four sessions a week on the rotation, double progression on every loaded exercise.
    state = {n: {"kg": v[4], "reps": v[5][0] if v[5] else None} for n, v in EX.items()}
    workouts, sets, notes = [], [], []
    start = today - timedelta(days=42)
    days = [start + timedelta(days=i) for i in range(42) if (start + timedelta(days=i)).weekday() in (0, 1, 3, 5)]
    for k, d in enumerate(days):
        title, names = ROUTINES[k % 4]
        rid = routines[k % 4]["id"]
        wid = uid("demo-workout", d, title)
        t0 = ts(d, 18, 10)
        workouts.append({"id": wid, "routine_id": rid, "title": title, "started_at": t0, "ended_at": ts(d, 19, 12),
                         "notes": "", "source": "app", "updated_at": ts(d, 19, 12)})
        for n in names:
            lib, unit, step, tags, kg, reps, nsets = EX[n]
            s = state[n]
            for w, txt in enumerate(WARMUPS.get(n, [])):
                wkg, wr = txt.split(" kg x ")
                sets.append({"id": uid("w", wid, n, w), "workout_id": wid, "exercise_id": ex_id[n], "set_index": w,
                             "kind": "warmup", "weight_kg": float(wkg), "reps": int(wr), "duration_s": None, "rpe": None,
                             "updated_at": t0})
            hit = True
            for i in range(nsets):
                if reps is None:
                    row = {"weight_kg": None, "reps": None, "duration_s": 300 if n == "Cycling" else 45 + 5 * (k // 8)}
                else:
                    r = s["reps"] - (1 if i == nsets - 1 and rnd.random() < 0.35 else 0)
                    hit = hit and r >= reps[1]
                    row = {"weight_kg": s["kg"], "reps": r, "duration_s": None}
                sets.append({"id": uid("s", wid, n, i), "workout_id": wid, "exercise_id": ex_id[n], "set_index": i,
                             "kind": "normal", "rpe": None, "updated_at": t0, **row})
            if reps is not None:
                if hit and s["kg"] is not None:
                    s["kg"], s["reps"] = round_to(s["kg"] + step, step), reps[0]
                elif s["reps"] < reps[1]:
                    s["reps"] += 1
            if "knee" in tags:
                notes.append({"id": uid("n", wid, n), "workout_id": wid, "exercise_id": ex_id[n],
                              "knee": rnd.choice([1, 1, 2, 2, 3]), "back": None, "note": "", "updated_at": t0})

    measurements = []
    for w in range(7):
        d = today - timedelta(days=42 - 7 * w)
        measurements.append({"id": uid("m", d), "date": d.isoformat(), "weight_kg": round(78.4 - 0.32 * w + rnd.uniform(-0.2, 0.2), 1),
                             "waist_cm": round(86.0 - 0.4 * w, 1) if w % 2 == 0 else None, "chest_cm": None, "note": "",
                             "updated_at": ts(d, 8)})

    back = []
    for i in range(21, 0, -1):
        d = today - timedelta(days=i)
        back.append({"id": uid("b", d), "date": d.isoformat(), "pain": rnd.choice([1, 2, 2, 3]),
                     "stiffness_min": rnd.choice([0, 15, 15, 30]), "night_pain": False, "note": "", "updated_at": ts(d, 8, 30)})

    meals = []
    for i in range(6, -1, -1):
        d = today - timedelta(days=i)
        picks = rnd.sample(MEALS, 4) if i else MEALS[:2]
        for j, (hm, text, kcal, prot) in enumerate(sorted(picks)):
            hh, mm = map(int, hm.split(":"))
            meals.append({"id": uid("meal", d, j), "date": d.isoformat(), "eaten_at": ts(d, hh, mm), "text": text,
                          "photo_path": None, "kcal": kcal, "protein_g": prot, "carbs_g": round(kcal * 0.45 / 4),
                          "fat_g": round(kcal * 0.28 / 9), "coach_note": "Boa base de proteína para o dia.",
                          "status": "estimated", "updated_at": ts(d, hh, mm)})

    bought = today - timedelta(days=2)
    pantry = [{"id": uid("pantry", i), "name": n, "receipt_text": n, "amount": a, "kcal_100": k, "protein_100": p, "carbs_100": ch,
               "fat_100": f, "left_pct": left, "bought_on": bought.isoformat(), "shop": None, "source": "none", "created_at": ts(bought, 18, 0), "updated_at": ts(bought, 18, 0)}
              for i, (n, a, k, p, ch, f, left) in enumerate(PANTRY)]

    last = days[-1]
    msgs = [
        ("assistant", "workout", f"Sessão sólida. **{ROUTINES[(len(days) - 1) % 4][0]}** fechou todas as séries na meta.\n\n"
                                  "- Na próxima vez: o primeiro exercício sobe sozinho, você bateu o topo da faixa.\n"
                                  "- Joelho em 2/10: siga como está.", ts(last, 19, 20)),
        ("user", "chat", "Dormi mal hoje. Treino normal amanhã ou pego leve?", ts(today - timedelta(days=1), 21, 5)),
        ("assistant", "chat", "Treine normal, mas pare uma repetição antes da falha em tudo. Se a primeira série "
                              "do principal parecer pesada demais, fique no peso da semana passada. Uma noite ruim não muda o plano.",
         ts(today - timedelta(days=1), 21, 6)),
    ]
    coach = [{"id": uid("c", i), "role": r, "kind": k, "text": t, "ref_id": None, "created_at": c, "updated_at": c}
             for i, (r, k, t, c) in enumerate(msgs)]

    block = {"id": "block_demo", "name": "Bloco 3 - Força", "start_date": (today - timedelta(days=13)).isoformat(),
             "weeks": 5, "deload_weeks": [5], "updated_at": stamp}
    return {"version": 1, "exercises": exercises, "routines": routines, "routine_items": items, "blocks": [block],
            "workouts": workouts, "sets": sets, "exercise_notes": notes, "measurements": measurements,
            "coach_messages": coach, "meals": meals, "back_checks": back, "pantry_items": pantry}


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--today", default=date.today().isoformat())
    a = ap.parse_args()
    seed = build(date.fromisoformat(a.today))
    out = ROOT / "assets/data/seed.demo.json"
    out.write_text(json.dumps(seed, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Wrote {out.relative_to(ROOT)}: " + ", ".join(f"{k} {len(v)}" for k, v in seed.items() if isinstance(v, list)))
