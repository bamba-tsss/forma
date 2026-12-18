"""Example exercise mapping for scripts/build_data.py. Copy to scripts/my_data.py (git-ignored) and edit.

MY_EXERCISES: exercise name as it appears in your Hevy export ->
    (free-exercise-db id or None, unit shown by the machine "kg"|"lb", weight step in that unit, tags)
  Tags the app understands: "knee" (knee-sensitive: score it, lighter after a deload), "hinge"
  (never to failure), "core", "spine", "warmup", "cardio".
CUES: short coaching cues shown on the exercise screen.
DEFAULT_ROUTINE_EXTRAS: routine title -> exercises added in front of it (warm-ups, mobility).
ID_OVERRIDES: exercise name -> fixed id (only if rows already exist online with another id).
"""

MY_EXERCISES = {
    "Bench Press (Barbell)": ("Barbell_Bench_Press_-_Medium_Grip", "kg", 2.5, []),
    "Lat Pulldown (Cable)": ("Wide-Grip_Lat_Pulldown", "kg", 2.5, []),
    "Leg Press Horizontal (Machine)": ("Leg_Press", "lb", 10, ["knee"]),
    "Romanian Deadlift (Barbell)": ("Romanian_Deadlift", "kg", 2.5, ["hinge"]),
    "Cycling": ("Bicycling_Stationary", "kg", 0, ["warmup"]),
}

CUES = {
    "Romanian Deadlift (Barbell)": ["Soft knees, push hips back", "Bar slides down the thighs, back flat",
                                    "Stop when hamstrings stretch; never to failure"],
}

DEFAULT_ROUTINE_EXTRAS = {
    # "Lower A": [{"name": "Cycling", "sets": 1, "reps": ["300s"], "rest": 0}],
}

ID_OVERRIDES = {}
