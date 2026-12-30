/**
 * PulseBoard 3-Column Pastel KPI Strip
 * Matches reference layout: COMPLETION (blue), FOCUS TIME (lime), FREE TIME (peach).
 */
import { el } from '../utils/domUtils.js';
import { calcStreak } from '../utils/dateUtils.js';

export function computeDayMetrics(state, dateIso) {
  const dayTasks = state.tasks.filter((t) => t.dueDate === dateIso);
  const totalTasks = dayTasks.length;
  const doneTasks = dayTasks.filter((t) => t.completed).length;
  const plannedTaskMinutes = dayTasks.reduce(
    (sum, t) => sum + (Number(t.focusMinutes) || 0),
    0
  );

  const daySessions = state.workoutSessions[dateIso] || {};
  let workoutMinutes = 0;
  let setsDone = 0;
  for (const grp of Object.values(daySessions)) {
    const grpSetsDone = Object.values(grp?.exercises || {}).reduce(
      (sum, ex) => sum + (ex?.sets || []).filter((s) => s.done).length,
      0
    );
    setsDone += grpSetsDone;
    if (grp?.completed || grpSetsDone > 0) {
      workoutMinutes += grp.completed
        ? Number(grp.durationMinutes) || 45
        : grpSetsDone * 3;
    }
  }

  const taskFocusMinutes = dayTasks
    .filter((t) => t.completed)
    .reduce((sum, t) => sum + (Number(t.focusMinutes) || 0), 0);

  const totalFocusMinutes = taskFocusMinutes + workoutMinutes;
  const awakeMinutes = (Number(state.settings?.awakeHours) || 16) * 60;
  const freeMinutes = Math.max(0, awakeMinutes - totalFocusMinutes);

  const completionPct =
    totalTasks > 0
      ? Math.round((doneTasks / totalTasks) * 100)
      : setsDone > 0
        ? 100
        : 0;

  return {
    totalTasks,
    doneTasks,
    completionPct,
    plannedTaskMinutes,
    taskFocusMinutes,
    workoutMinutes,
    totalFocusMinutes,
    awakeMinutes,
    freeMinutes,
    setsDone,
  };
}

function splitHoursMinutes(totalMin) {
  const m = Math.max(0, Math.round(totalMin));
  return { h: Math.floor(m / 60), m: m % 60 };
}

export function renderKpiStrip(container, state) {
  const m = computeDayMetrics(state, state.selectedDate);
  const streak = calcStreak(state.tasks, state.workoutSessions, state.selectedDate);
  const focusHM = splitHoursMinutes(m.totalFocusMinutes);
  const plannedHM = splitHoursMinutes(m.plannedTaskMinutes);
  const freeHM = splitHoursMinutes(m.freeMinutes);
  const cycleHM = splitHoursMinutes(m.awakeMinutes);

  const strip = el(
    'section',
    { className: 'kpi-strip', 'aria-label': 'Daily metrics' },
    el(
      'div',
      { className: 'kpi-card card-blue' },
      el('span', { className: 'kpi-label' }, 'Completion'),
      el(
        'div',
        { className: 'kpi-value' },
        String(m.completionPct),
        el('span', { className: 'kpi-unit' }, '%')
      ),
      el(
        'div',
        { className: 'kpi-detail' },
        el(
          'span',
          { className: 'kpi-trend' },
          `${m.completionPct >= 50 ? '↗' : '↘'} ${m.doneTasks}/${m.totalTasks} done`
        )
      )
    ),
    el(
      'div',
      { className: 'kpi-card card-lime' },
      el('span', { className: 'kpi-label' }, 'Focus Time'),
      el(
        'div',
        { className: 'kpi-value' },
        `${focusHM.h}h`,
        el('span', { className: 'kpi-unit' }, `${focusHM.m}m`)
      ),
      el(
        'div',
        { className: 'kpi-detail' },
        el('span', { className: 'kpi-sub' }, `Planned: ${plannedHM.h}h ${plannedHM.m}m`),
        el(
          'span',
          { className: 'kpi-trend' },
          m.totalFocusMinutes > 0
            ? `↗ ${streak}d streak`
            : '↘ Not started'
        )
      )
    ),
    el(
      'div',
      { className: 'kpi-card card-peach' },
      el('span', { className: 'kpi-label' }, 'Free Time'),
      el(
        'div',
        { className: 'kpi-value' },
        `${freeHM.h}h`,
        el('span', { className: 'kpi-unit' }, `${freeHM.m}m`)
      ),
      el(
        'div',
        { className: 'kpi-detail' },
        el('span', { className: 'kpi-sub' }, `Cycle: ${cycleHM.h}h ${cycleHM.m}m`),
        el('span', { className: 'kpi-trend' }, '↗ Open space')
      )
    )
  );

  container.appendChild(strip);
}
