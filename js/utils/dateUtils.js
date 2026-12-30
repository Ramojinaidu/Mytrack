/**
 * PulseBoard Date & Time Utilities
 * Pure helper functions with zero external dependencies.
 */

const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/**
 * Converts a Date object (or ISO string) to local YYYY-MM-DD.
 * @param {Date|string} input
 * @returns {string}
 */
export function toISODate(input = new Date()) {
  if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input)) {
    return input;
  }
  const d = input instanceof Date ? input : new Date(input);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Parses a local YYYY-MM-DD string into a Date at local midnight.
 * @param {string} iso
 * @returns {Date}
 */
export function parseISODate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/**
 * Adds (or subtracts) calendar days to a YYYY-MM-DD string.
 * @param {string} iso
 * @param {number} delta
 * @returns {string}
 */
export function addDays(iso, delta) {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + delta);
  return toISODate(d);
}

/**
 * Returns true if the given YYYY-MM-DD string is today (local time).
 * @param {string} iso
 * @returns {boolean}
 */
export function isToday(iso) {
  return iso === toISODate(new Date());
}

/**
 * Formats a YYYY-MM-DD string for the header date bar.
 * @param {string} iso
 * @returns {{ primary: string, secondary: string }}
 */
export function formatHeaderDate(iso) {
  const d = parseISODate(iso);
  const primary = `${DAY_SHORT[d.getDay()]}, ${MONTH_SHORT[d.getMonth()]} ${d.getDate()}`;
  const todayIso = toISODate(new Date());
  if (iso === todayIso) return { primary, secondary: 'Today' };
  if (iso === addDays(todayIso, -1)) return { primary, secondary: 'Yesterday' };
  if (iso === addDays(todayIso, 1)) return { primary, secondary: 'Tomorrow' };
  return { primary, secondary: String(d.getFullYear()) };
}

/**
 * Returns the 7-day rolling window ending on the given date (inclusive).
 * @param {string} endIso
 * @returns {Array<{ iso: string, label: string, dayNum: number, isToday: boolean }>}
 */
export function getWeekDates(endIso) {
  const todayIso = toISODate(new Date());
  const days = [];
  for (let offset = -6; offset <= 0; offset++) {
    const iso = addDays(endIso, offset);
    const d = parseISODate(iso);
    days.push({
      iso,
      label: DAY_SHORT[d.getDay()],
      dayNum: d.getDate(),
      isToday: iso === todayIso,
    });
  }
  return days;
}

/**
 * Formats seconds as MM:SS for rest timer display.
 * @param {number} totalSeconds
 * @returns {string}
 */
export function formatSeconds(totalSeconds) {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Formats minutes as e.g. "2h 15m" or "45m".
 * @param {number} minutes
 * @returns {string}
 */
export function formatDuration(minutes) {
  const m = Math.max(0, Math.round(minutes));
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem === 0 ? `${h}h` : `${h}h ${rem}m`;
}

/**
 * Calculates consecutive active days (at least one completed task or done workout set).
 * @param {Array} tasks
 * @param {Object} workoutSessions
 * @param {string} endIso
 * @returns {number}
 */
export function calcStreak(tasks, workoutSessions, endIso) {
  let streak = 0;
  for (let i = 0; i < 60; i++) {
    const iso = addDays(endIso, -i);
    const hasCompletedTask = tasks.some(
      (t) => t.completed && (t.dueDate === iso || (t.completedAt && toISODate(t.completedAt) === iso))
    );
    const daySession = workoutSessions[iso];
    const hasDoneSet = daySession
      ? Object.values(daySession).some((grp) =>
          grp?.completed ||
          Object.values(grp?.exercises || {}).some((ex) =>
            (ex?.sets || []).some((s) => s.done)
          )
        )
      : false;

    if (hasCompletedTask || hasDoneSet) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }
  return streak;
}
