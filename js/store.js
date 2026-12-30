/**
 * PulseBoard Reactive State Store
 * Lightweight pub/sub store with slice-key subscriptions and localStorage persistence.
 */
import { toISODate, addDays } from './utils/dateUtils.js';
import { uid } from './utils/domUtils.js';
import {
  DEFAULT_WORKOUT_TEMPLATES,
  createSeedTasks,
  createSeedSessions,
} from './services/workoutData.js';

const STORAGE_KEY = 'pulseboard_state_v1';
const STATE_VERSION = 1;

function createInitialState() {
  const todayIso = toISODate(new Date());
  return {
    version: STATE_VERSION,
    selectedDate: todayIso,
    activeRoute: 'insights',
    tasks: createSeedTasks(todayIso),
    workoutTemplates: structuredClone(DEFAULT_WORKOUT_TEMPLATES),
    workoutSessions: createSeedSessions(todayIso),
    settings: {
      todoistToken: '',
      todoistSyncEnabled: false,
      lastSyncAt: null,
      dailyFocusGoalMinutes: 180,
      awakeHours: 16,
      weightUnit: 'kg',
      defaultRestSeconds: 90,
    },
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return createInitialState();
    const base = createInitialState();
    return {
      ...base,
      ...parsed,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : base.tasks,
      workoutTemplates: Array.isArray(parsed.workoutTemplates) && parsed.workoutTemplates.length
        ? parsed.workoutTemplates
        : base.workoutTemplates,
      workoutSessions:
        parsed.workoutSessions && typeof parsed.workoutSessions === 'object'
          ? parsed.workoutSessions
          : base.workoutSessions,
      settings: {
        ...base.settings,
        ...(parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {}),
      },
    };
  } catch {
    return createInitialState();
  }
}

let state = loadState();
const listeners = new Set();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota full or unavailable in private browsing
  }
}

function notify(changedKeys) {
  for (const entry of listeners) {
    if (!entry.slices || entry.slices.some((k) => changedKeys.includes(k))) {
      entry.fn(state, changedKeys);
    }
  }
}

export function getState() {
  return state;
}

/**
 * Subscribe to store updates.
 * @param {Function} fn
 * @param {string[]} [slices] Optional list of top-level keys to watch.
 * @returns {Function} Unsubscribe callback.
 */
export function subscribe(fn, slices = null) {
  const entry = { fn, slices };
  listeners.add(entry);
  return () => listeners.delete(entry);
}

export function setState(partial) {
  const changedKeys = Object.keys(partial);
  if (changedKeys.length === 0) return;
  state = { ...state, ...partial };
  persist();
  notify(changedKeys);
}

export function setSelectedDate(iso) {
  setState({ selectedDate: toISODate(iso) });
}

export function shiftSelectedDate(deltaDays) {
  setState({ selectedDate: addDays(state.selectedDate, deltaDays) });
}

export function setRoute(route) {
  const allowed = ['insights', 'tasks', 'workouts'];
  const next = allowed.includes(route) ? route : 'insights';
  if (state.activeRoute === next) return;
  setState({ activeRoute: next });
}

/* --- Tasks --- */
export function addTask(input) {
  const task = {
    id: input.id || uid('local'),
    todoistId: input.todoistId || null,
    content: String(input.content || '').trim(),
    description: String(input.description || '').trim(),
    priority: Number(input.priority) || 4,
    category: input.category || 'Personal',
    dueDate: input.dueDate || state.selectedDate,
    completed: Boolean(input.completed),
    completedAt: input.completed ? new Date().toISOString() : null,
    focusMinutes: Math.max(0, Number(input.focusMinutes) || 25),
    source: input.source || 'local',
    pendingSync: Boolean(input.pendingSync),
    createdAt: input.createdAt || new Date().toISOString(),
  };
  if (!task.content) return null;
  setState({ tasks: [task, ...state.tasks] });
  return task;
}

export function updateTask(id, patch) {
  const tasks = state.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t));
  setState({ tasks });
}

export function toggleTask(id) {
  let updated = null;
  const tasks = state.tasks.map((t) => {
    if (t.id !== id) return t;
    const completed = !t.completed;
    updated = {
      ...t,
      completed,
      completedAt: completed ? new Date().toISOString() : null,
    };
    return updated;
  });
  setState({ tasks });
  return updated;
}

export function deleteTask(id) {
  const target = state.tasks.find((t) => t.id === id) || null;
  setState({ tasks: state.tasks.filter((t) => t.id !== id) });
  return target;
}

/**
 * Merges active remote Todoist tasks while keeping local-only tasks intact.
 */
export function replaceRemoteTasks(remoteTasks) {
  const localOnly = state.tasks.filter((t) => t.source !== 'todoist');
  const merged = [...remoteTasks, ...localOnly];
  setState({
    tasks: merged,
    settings: { ...state.settings, lastSyncAt: new Date().toISOString() },
  });
}

/* --- Workouts --- */
function ensureExerciseSets(dateIso, groupId, exerciseId) {
  const template = state.workoutTemplates.find((g) => g.id === groupId);
  const exMeta = template?.exercises.find((e) => e.id === exerciseId);
  const day = state.workoutSessions[dateIso] || {};
  const grp = day[groupId] || {
    startedAt: new Date().toISOString(),
    durationMinutes: template?.estimatedMinutes || 45,
    completed: false,
    exercises: {},
  };
  const existing = grp.exercises?.[exerciseId]?.sets;
  if (Array.isArray(existing) && existing.length > 0) {
    return { day, grp, sets: existing.map((s) => ({ ...s })) };
  }
  const count = exMeta?.defaultSets || 3;
  const sets = Array.from({ length: count }, () => ({
    reps: exMeta?.defaultReps ?? 10,
    weight: exMeta?.defaultWeight ?? 0,
    done: false,
  }));
  return { day, grp, sets };
}

export function updateWorkoutSet(dateIso, groupId, exerciseId, setIdx, patch) {
  const { day, grp, sets } = ensureExerciseSets(dateIso, groupId, exerciseId);
  if (!sets[setIdx]) return;
  sets[setIdx] = { ...sets[setIdx], ...patch };

  const nextSessions = {
    ...state.workoutSessions,
    [dateIso]: {
      ...day,
      [groupId]: {
        ...grp,
        exercises: {
          ...(grp.exercises || {}),
          [exerciseId]: { sets },
        },
      },
    },
  };
  setState({ workoutSessions: nextSessions });
}

export function addWorkoutSet(dateIso, groupId, exerciseId) {
  const { day, grp, sets } = ensureExerciseSets(dateIso, groupId, exerciseId);
  const last = sets[sets.length - 1] || { reps: 10, weight: 0 };
  sets.push({ reps: last.reps, weight: last.weight, done: false });

  const nextSessions = {
    ...state.workoutSessions,
    [dateIso]: {
      ...day,
      [groupId]: {
        ...grp,
        exercises: {
          ...(grp.exercises || {}),
          [exerciseId]: { sets },
        },
      },
    },
  };
  setState({ workoutSessions: nextSessions });
}

export function toggleWorkoutComplete(dateIso, groupId) {
  const template = state.workoutTemplates.find((g) => g.id === groupId);
  const day = state.workoutSessions[dateIso] || {};
  const grp = day[groupId] || {
    startedAt: new Date().toISOString(),
    durationMinutes: template?.estimatedMinutes || 45,
    completed: false,
    exercises: {},
  };

  const nextSessions = {
    ...state.workoutSessions,
    [dateIso]: {
      ...day,
      [groupId]: { ...grp, completed: !grp.completed },
    },
  };
  setState({ workoutSessions: nextSessions });
}

export function addCustomExercise(groupId, exercise) {
  const id = uid('ex');
  const nextTemplates = state.workoutTemplates.map((g) => {
    if (g.id !== groupId) return g;
    return {
      ...g,
      exercises: [
        ...g.exercises,
        {
          id,
          name: String(exercise.name || '').trim(),
          defaultSets: Math.max(1, Number(exercise.sets) || 3),
          defaultReps: Math.max(1, Number(exercise.reps) || 10),
          defaultWeight: Math.max(0, Number(exercise.weight) || 0),
          restSeconds: Math.max(15, Number(exercise.restSeconds) || 90),
        },
      ],
    };
  });
  setState({ workoutTemplates: nextTemplates });
  return id;
}

/**
 * Finds the most recent completed set for an exercise strictly before `beforeDate`.
 * @returns {{ date: string, weight: number, reps: number, volume: number } | null}
 */
export function getPreviousSessionStats(groupId, exerciseId, beforeDate) {
  const dates = Object.keys(state.workoutSessions)
    .filter((d) => d < beforeDate)
    .sort()
    .reverse();

  for (const d of dates) {
    const sets = state.workoutSessions[d]?.[groupId]?.exercises?.[exerciseId]?.sets || [];
    const doneSets = sets.filter((s) => s.done);
    if (doneSets.length === 0) continue;
    const best = doneSets.reduce((acc, s) => {
      const vol = (Number(s.weight) || 0) * (Number(s.reps) || 0);
      const accVol = (Number(acc.weight) || 0) * (Number(acc.reps) || 0);
      return vol >= accVol ? s : acc;
    }, doneSets[0]);
    return {
      date: d,
      weight: Number(best.weight) || 0,
      reps: Number(best.reps) || 0,
      volume: (Number(best.weight) || 0) * (Number(best.reps) || 0),
    };
  }
  return null;
}

/* --- Settings & Backup --- */
export function updateSettings(patch) {
  setState({ settings: { ...state.settings, ...patch } });
}

export function exportStateJSON() {
  return JSON.stringify(state, null, 2);
}

export function importStateJSON(rawJson) {
  const parsed = JSON.parse(rawJson);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid backup format.');
  }
  const required = ['tasks', 'workoutTemplates', 'workoutSessions', 'settings'];
  for (const key of required) {
    if (!(key in parsed)) {
      throw new Error(`Missing required key: "${key}".`);
    }
  }
  if (!Array.isArray(parsed.tasks) || !Array.isArray(parsed.workoutTemplates)) {
    throw new Error('Invalid tasks or workoutTemplates structure.');
  }
  state = {
    version: STATE_VERSION,
    selectedDate: parsed.selectedDate || toISODate(new Date()),
    activeRoute: parsed.activeRoute || 'insights',
    tasks: parsed.tasks,
    workoutTemplates: parsed.workoutTemplates,
    workoutSessions: parsed.workoutSessions,
    settings: { ...createInitialState().settings, ...parsed.settings },
  };
  persist();
  notify(Object.keys(state));
}

export function resetAllData() {
  state = createInitialState();
  persist();
  notify(Object.keys(state));
}
