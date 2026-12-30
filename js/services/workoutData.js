/**
 * PulseBoard Workout Templates, Category Palette & Initial Seed Data
 */
import { addDays } from '../utils/dateUtils.js';

export const CATEGORY_META = {
  'Deep Work': { color: 'var(--pastel-blue)', short: 'Deep Work' },
  Fitness: { color: 'var(--pastel-lime)', short: 'Fitness' },
  Personal: { color: 'var(--pastel-pink)', short: 'Personal' },
  Health: { color: 'var(--pastel-peach)', short: 'Health' },
  Admin: { color: 'var(--pastel-yellow)', short: 'Admin' },
};

export const DEFAULT_WORKOUT_TEMPLATES = [
  {
    id: 'push',
    name: 'Push Day',
    muscles: 'Chest · Shoulders · Triceps',
    accent: 'lime',
    estimatedMinutes: 55,
    exercises: [
      {
        id: 'barbell-bench-press',
        name: 'Barbell Bench Press',
        defaultSets: 3,
        defaultReps: 8,
        defaultWeight: 60,
        restSeconds: 90,
      },
      {
        id: 'overhead-press',
        name: 'Overhead Dumbbell Press',
        defaultSets: 3,
        defaultReps: 10,
        defaultWeight: 20,
        restSeconds: 75,
      },
      {
        id: 'tricep-rope-pushdown',
        name: 'Tricep Rope Pushdown',
        defaultSets: 3,
        defaultReps: 12,
        defaultWeight: 25,
        restSeconds: 60,
      },
    ],
  },
  {
    id: 'pull',
    name: 'Pull Day',
    muscles: 'Back · Rear Delts · Biceps',
    accent: 'blue',
    estimatedMinutes: 50,
    exercises: [
      {
        id: 'pull-ups',
        name: 'Weighted Pull-Ups',
        defaultSets: 3,
        defaultReps: 8,
        defaultWeight: 10,
        restSeconds: 90,
      },
      {
        id: 'barbell-row',
        name: 'Pendlay Barbell Row',
        defaultSets: 3,
        defaultReps: 10,
        defaultWeight: 55,
        restSeconds: 75,
      },
      {
        id: 'hammer-curls',
        name: 'Dumbbell Hammer Curls',
        defaultSets: 3,
        defaultReps: 12,
        defaultWeight: 14,
        restSeconds: 60,
      },
    ],
  },
  {
    id: 'legs',
    name: 'Leg Day',
    muscles: 'Quads · Hamstrings · Glutes',
    accent: 'peach',
    estimatedMinutes: 60,
    exercises: [
      {
        id: 'back-squat',
        name: 'Barbell Back Squat',
        defaultSets: 3,
        defaultReps: 6,
        defaultWeight: 85,
        restSeconds: 120,
      },
      {
        id: 'romanian-deadlift',
        name: 'Romanian Deadlift',
        defaultSets: 3,
        defaultReps: 10,
        defaultWeight: 70,
        restSeconds: 90,
      },
      {
        id: 'walking-lunges',
        name: 'Walking Lunges',
        defaultSets: 3,
        defaultReps: 12,
        defaultWeight: 16,
        restSeconds: 60,
      },
    ],
  },
  {
    id: 'core',
    name: 'Core & Stability',
    muscles: 'Abs · Obliques · Lower Back',
    accent: 'yellow',
    estimatedMinutes: 25,
    exercises: [
      {
        id: 'hanging-leg-raise',
        name: 'Hanging Leg Raises',
        defaultSets: 3,
        defaultReps: 12,
        defaultWeight: 0,
        restSeconds: 45,
      },
      {
        id: 'cable-woodchopper',
        name: 'Cable Woodchopper',
        defaultSets: 3,
        defaultReps: 12,
        defaultWeight: 15,
        restSeconds: 45,
      },
      {
        id: 'weighted-plank',
        name: 'Weighted Plank (sec)',
        defaultSets: 3,
        defaultReps: 45,
        defaultWeight: 10,
        restSeconds: 60,
      },
    ],
  },
];

/**
 * Generates initial demo tasks across the last 7 days so the Insights dashboard
 * looks rich and immediately interactive on first load.
 * @param {string} todayIso
 * @returns {Array}
 */
export function createSeedTasks(todayIso) {
  const now = new Date().toISOString();
  return [
    {
      id: 'seed-1',
      todoistId: null,
      content: 'Ship PulseBoard core modules',
      description: 'Complete store, components, and offline caching.',
      priority: 1,
      category: 'Deep Work',
      dueDate: todayIso,
      completed: true,
      completedAt: now,
      focusMinutes: 90,
      source: 'local',
      pendingSync: false,
      createdAt: now,
    },
    {
      id: 'seed-2',
      todoistId: null,
      content: 'Log Push Day progressive overload',
      description: 'Hit +2.5kg on top bench set.',
      priority: 2,
      category: 'Fitness',
      dueDate: todayIso,
      completed: false,
      completedAt: null,
      focusMinutes: 55,
      source: 'local',
      pendingSync: false,
      createdAt: now,
    },
    {
      id: 'seed-3',
      todoistId: null,
      content: 'Hydrate 3L + prep high-protein dinner',
      description: '',
      priority: 3,
      category: 'Health',
      dueDate: todayIso,
      completed: true,
      completedAt: now,
      focusMinutes: 25,
      source: 'local',
      pendingSync: false,
      createdAt: now,
    },
    {
      id: 'seed-4',
      todoistId: null,
      content: 'Clear inbox & review weekly calendar',
      description: '',
      priority: 4,
      category: 'Admin',
      dueDate: todayIso,
      completed: false,
      completedAt: null,
      focusMinutes: 20,
      source: 'local',
      pendingSync: false,
      createdAt: now,
    },
    // Prior days for a lively 7-day completion chart
    {
      id: 'seed-d1-a',
      todoistId: null,
      content: 'Deep work sprint — architecture notes',
      description: '',
      priority: 1,
      category: 'Deep Work',
      dueDate: addDays(todayIso, -1),
      completed: true,
      completedAt: `${addDays(todayIso, -1)}T14:00:00.000Z`,
      focusMinutes: 80,
      source: 'local',
      pendingSync: false,
      createdAt: now,
    },
    {
      id: 'seed-d1-b',
      todoistId: null,
      content: 'Pull Day strength session',
      description: '',
      priority: 2,
      category: 'Fitness',
      dueDate: addDays(todayIso, -1),
      completed: true,
      completedAt: `${addDays(todayIso, -1)}T18:00:00.000Z`,
      focusMinutes: 50,
      source: 'local',
      pendingSync: false,
      createdAt: now,
    },
    {
      id: 'seed-d2-a',
      todoistId: null,
      content: 'Refactor CSS tokens & spacing scale',
      description: '',
      priority: 2,
      category: 'Deep Work',
      dueDate: addDays(todayIso, -2),
      completed: true,
      completedAt: `${addDays(todayIso, -2)}T11:00:00.000Z`,
      focusMinutes: 60,
      source: 'local',
      pendingSync: false,
      createdAt: now,
    },
    {
      id: 'seed-d2-b',
      todoistId: null,
      content: 'Buy groceries & electrolytes',
      description: '',
      priority: 3,
      category: 'Personal',
      dueDate: addDays(todayIso, -2),
      completed: false,
      completedAt: null,
      focusMinutes: 30,
      source: 'local',
      pendingSync: false,
      createdAt: now,
    },
    {
      id: 'seed-d3-a',
      todoistId: null,
      content: 'Leg Day mobility & squats',
      description: '',
      priority: 2,
      category: 'Fitness',
      dueDate: addDays(todayIso, -3),
      completed: true,
      completedAt: `${addDays(todayIso, -3)}T07:30:00.000Z`,
      focusMinutes: 60,
      source: 'local',
      pendingSync: false,
      createdAt: now,
    },
    {
      id: 'seed-d3-b',
      todoistId: null,
      content: 'Monthly budget reconciliation',
      description: '',
      priority: 3,
      category: 'Admin',
      dueDate: addDays(todayIso, -3),
      completed: true,
      completedAt: `${addDays(todayIso, -3)}T19:00:00.000Z`,
      focusMinutes: 25,
      source: 'local',
      pendingSync: false,
      createdAt: now,
    },
    {
      id: 'seed-d4-a',
      todoistId: null,
      content: 'Read 20 pages before bed',
      description: '',
      priority: 4,
      category: 'Personal',
      dueDate: addDays(todayIso, -4),
      completed: true,
      completedAt: `${addDays(todayIso, -4)}T21:00:00.000Z`,
      focusMinutes: 30,
      source: 'local',
      pendingSync: false,
      createdAt: now,
    },
    {
      id: 'seed-d5-a',
      todoistId: null,
      content: 'Zone 2 walk & stretch',
      description: '',
      priority: 3,
      category: 'Health',
      dueDate: addDays(todayIso, -5),
      completed: true,
      completedAt: `${addDays(todayIso, -5)}T17:00:00.000Z`,
      focusMinutes: 40,
      source: 'local',
      pendingSync: false,
      createdAt: now,
    },
    {
      id: 'seed-d5-b',
      todoistId: null,
      content: 'Clean desk & backup dotfiles',
      description: '',
      priority: 4,
      category: 'Admin',
      dueDate: addDays(todayIso, -5),
      completed: false,
      completedAt: null,
      focusMinutes: 20,
      source: 'local',
      pendingSync: false,
      createdAt: now,
    },
    {
      id: 'seed-d6-a',
      todoistId: null,
      content: 'Plan sprint goals for the week',
      description: '',
      priority: 1,
      category: 'Deep Work',
      dueDate: addDays(todayIso, -6),
      completed: true,
      completedAt: `${addDays(todayIso, -6)}T10:00:00.000Z`,
      focusMinutes: 45,
      source: 'local',
      pendingSync: false,
      createdAt: now,
    },
  ];
}

/**
 * Generates previous-session workout logs so progressive overload comparisons
 * show immediately on first launch.
 * @param {string} todayIso
 * @returns {Object}
 */
export function createSeedSessions(todayIso) {
  const prevPush = addDays(todayIso, -3);
  const prevPull = addDays(todayIso, -2);
  const prevLegs = addDays(todayIso, -1);

  return {
    [prevPush]: {
      push: {
        startedAt: `${prevPush}T07:00:00.000Z`,
        durationMinutes: 50,
        completed: true,
        exercises: {
          'barbell-bench-press': {
            sets: [
              { reps: 8, weight: 57.5, done: true },
              { reps: 8, weight: 57.5, done: true },
              { reps: 7, weight: 57.5, done: true },
            ],
          },
          'overhead-press': {
            sets: [
              { reps: 10, weight: 18, done: true },
              { reps: 10, weight: 18, done: true },
              { reps: 9, weight: 18, done: true },
            ],
          },
        },
      },
    },
    [prevPull]: {
      pull: {
        startedAt: `${prevPull}T07:15:00.000Z`,
        durationMinutes: 48,
        completed: true,
        exercises: {
          'pull-ups': {
            sets: [
              { reps: 8, weight: 7.5, done: true },
              { reps: 8, weight: 7.5, done: true },
              { reps: 7, weight: 7.5, done: true },
            ],
          },
          'barbell-row': {
            sets: [
              { reps: 10, weight: 52.5, done: true },
              { reps: 10, weight: 52.5, done: true },
              { reps: 10, weight: 52.5, done: true },
            ],
          },
        },
      },
    },
    [prevLegs]: {
      legs: {
        startedAt: `${prevLegs}T07:00:00.000Z`,
        durationMinutes: 58,
        completed: true,
        exercises: {
          'back-squat': {
            sets: [
              { reps: 6, weight: 80, done: true },
              { reps: 6, weight: 80, done: true },
              { reps: 6, weight: 80, done: true },
            ],
          },
        },
      },
    },
  };
}
