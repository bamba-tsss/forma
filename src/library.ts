/**
 * Public exercise library: free-exercise-db (github.com/yuhonas/free-exercise-db), Unlicense / public domain.
 * 876 exercises, each with a start and an end photo, steps and muscles.
 */
export type LibraryExercise = {
  id: string;
  name: string;
  equipment: string;
  category: string;
  level: string | null;
  primary: string[];
  secondary: string[];
  steps: string[];
  images: string[];
};

const IMAGE_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';

let cache: LibraryExercise[] | null = null;

export function getLibrary(): LibraryExercise[] {
  if (!cache) cache = require('../assets/data/library.json') as LibraryExercise[];
  return cache;
}

export function imageUrl(path: string): string {
  return IMAGE_BASE + path;
}

export const MUSCLES = [
  'chest', 'lats', 'middle back', 'shoulders', 'biceps', 'triceps', 'forearms', 'abdominals',
  'quadriceps', 'hamstrings', 'glutes', 'calves', 'adductors', 'abductors', 'lower back', 'traps', 'neck',
];

/** The library is in English; muscles and equipment are shown in Portuguese (exercise names stay English). */
const MUSCLE_PT: Record<string, string> = {
  chest: 'peito', lats: 'dorsais', 'middle back': 'meio das costas', shoulders: 'ombros', biceps: 'bíceps',
  triceps: 'tríceps', forearms: 'antebraços', abdominals: 'abdominais', quadriceps: 'quadríceps',
  hamstrings: 'posteriores de coxa', glutes: 'glúteos', calves: 'panturrilhas', adductors: 'adutores',
  abductors: 'abdutores', 'lower back': 'lombar', traps: 'trapézio', neck: 'pescoço',
};
const EQUIPMENT_PT: Record<string, string> = {
  bands: 'elásticos', barbell: 'barra', 'body only': 'peso corporal', cable: 'polia', dumbbell: 'halteres',
  'e-z curl bar': 'barra W', 'exercise ball': 'bola suíça', 'foam roll': 'rolo de espuma', kettlebells: 'kettlebell',
  machine: 'máquina', 'medicine ball': 'medicine ball', other: 'outro',
};
export const muscleLabel = (m: string) => MUSCLE_PT[m] ?? m;
export const equipmentLabel = (e: string) => EQUIPMENT_PT[e] ?? e;

export function searchLibrary(q: string, muscle: string | null): LibraryExercise[] {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return getLibrary().filter((e) => {
    if (muscle && !e.primary.includes(muscle) && !e.secondary.includes(muscle)) return false;
    // English and Portuguese muscle/equipment words both match
    const hay = `${e.name} ${e.equipment} ${equipmentLabel(e.equipment)} ${e.primary.join(' ')} ${e.primary.map(muscleLabel).join(' ')}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

/** "How to do it" in Portuguese for the exercises in the starter routines (assets/data/steps-pt.json); English for the rest. */
let stepsPt: Record<string, string[]> | null = null;
export function stepsFor(l: LibraryExercise): string[] {
  if (!stepsPt) stepsPt = require('../assets/data/steps-pt.json') as Record<string, string[]>;
  return stepsPt[l.id] ?? l.steps;
}
