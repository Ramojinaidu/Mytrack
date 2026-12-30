/**
 * PulseBoard Muscle-Group Workout Cards Component
 * Interactive Push / Pull / Legs / Core cards with set/rep/weight logging,
 * progressive overload comparison, and inline countdown rest timer.
 */
import { el, showToast } from '../utils/domUtils.js';
import { formatSeconds } from '../utils/dateUtils.js';
import { getPreviousSessionStats } from '../store.js';

let expandedGroupId = 'push';
let restTimerRemaining = 0;
let restTimerInterval = null;
let restTimerLabel = '';
let activeTimerClockEl = null;
let activeTimerBarEl = null;

export function stopRestTimer() {
  if (restTimerInterval) {
    clearInterval(restTimerInterval);
    restTimerInterval = null;
  }
  restTimerRemaining = 0;
  restTimerLabel = '';
  if (activeTimerBarEl) activeTimerBarEl.style.display = 'none';
}

function updateTimerDisplay() {
  if (activeTimerClockEl) {
    activeTimerClockEl.textContent = formatSeconds(restTimerRemaining);
  }
  if (activeTimerBarEl) {
    activeTimerBarEl.style.display = restTimerRemaining > 0 ? 'flex' : 'none';
  }
}

function startRestTimer(seconds, label = 'Rest Timer') {
  if (restTimerInterval) clearInterval(restTimerInterval);
  restTimerRemaining = Math.max(5, Math.round(seconds));
  restTimerLabel = label;
  updateTimerDisplay();

  restTimerInterval = setInterval(() => {
    restTimerRemaining -= 1;
    if (restTimerRemaining <= 0) {
      stopRestTimer();
      showToast('Rest complete — next set!');
      return;
    }
    updateTimerDisplay();
  }, 1000);
}

export function renderWorkoutCards(container, state, handlers = {}) {
  const unit = state.settings?.weightUnit || 'kg';
  const defaultRest = Number(state.settings?.defaultRestSeconds) || 90;
  const daySessions = state.workoutSessions[state.selectedDate] || {};

  // Section header
  const head = el(
    'div',
    { className: 'section-head' },
    el(
      'div',
      {},
      el('h2', { className: 'section-title' }, 'Workout Splits'),
      el(
        'span',
        { className: 'label-upper', style: { color: 'var(--ink-muted)' } },
        `Push · Pull · Legs · Core (${unit})`
      )
    ),
    el(
      'button',
      {
        type: 'button',
        className: 'btn btn-yellow btn-sm',
        id: 'btn-start-rest',
        onClick: () => startRestTimer(defaultRest, 'Quick Rest'),
      },
      `Rest ${defaultRest}s`
    )
  );

  // Live inline rest timer bar
  const clockEl = el('span', { className: 'rest-timer-clock' }, formatSeconds(restTimerRemaining));
  const timerBar = el(
    'div',
    {
      className: 'rest-timer-bar',
      id: 'rest-timer-bar',
      style: { display: restTimerRemaining > 0 ? 'flex' : 'none' },
    },
    el(
      'div',
      {},
      el('div', { className: 'label-upper', style: { color: 'var(--ink-muted)' } }, restTimerLabel || 'Rest Timer'),
      clockEl
    ),
    el(
      'div',
      { style: { display: 'flex', gap: '6px' } },
      el(
        'button',
        {
          type: 'button',
          className: 'btn btn-ghost btn-sm',
          onClick: () => {
            restTimerRemaining += 30;
            updateTimerDisplay();
          },
        },
        '+30s'
      ),
      el(
        'button',
        {
          type: 'button',
          className: 'btn btn-primary btn-sm',
          onClick: () => stopRestTimer(),
        },
        'Stop'
      )
    )
  );

  activeTimerClockEl = clockEl;
  activeTimerBarEl = timerBar;

  const grid = el(
    'div',
    { className: 'workout-grid' },
    ...state.workoutTemplates.map((group) => {
      const grpSession = daySessions[group.id];
      const isExpanded = expandedGroupId === group.id;

      let totalSets = 0;
      let doneSets = 0;
      for (const ex of group.exercises) {
        const sets = grpSession?.exercises?.[ex.id]?.sets;
        if (Array.isArray(sets) && sets.length > 0) {
          totalSets += sets.length;
          doneSets += sets.filter((s) => s.done).length;
        } else {
          totalSets += ex.defaultSets || 3;
        }
      }

      const isComplete = Boolean(grpSession?.completed) || (totalSets > 0 && doneSets === totalSets);

      const cardHead = el(
        'button',
        {
          type: 'button',
          className: 'workout-card-head',
          'aria-expanded': isExpanded ? 'true' : 'false',
          onClick: () => {
            expandedGroupId = isExpanded ? null : group.id;
            handlers.onRerender?.();
          },
        },
        el(
          'div',
          { className: 'workout-title-wrap' },
          el('span', { className: 'workout-title' }, group.name),
          el('span', { className: 'workout-subtitle' }, group.muscles)
        ),
        el(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
          el(
            'span',
            { className: `badge ${isComplete ? 'badge-lime' : 'badge-dark'}` },
            isComplete ? 'DONE' : `${doneSets}/${totalSets}`
          ),
          el('span', { className: 'mono', style: { fontWeight: '800' } }, isExpanded ? '▾' : '▸')
        )
      );

      let bodyEl = null;
      if (isExpanded) {
        const exerciseEls = group.exercises.map((ex) => {
          const prev = getPreviousSessionStats(group.id, ex.id, state.selectedDate);
          const loggedSets = grpSession?.exercises?.[ex.id]?.sets;
          const sets =
            Array.isArray(loggedSets) && loggedSets.length > 0
              ? loggedSets
              : Array.from({ length: ex.defaultSets || 3 }, () => ({
                  reps: ex.defaultReps ?? 10,
                  weight: ex.defaultWeight ?? 0,
                  done: false,
                }));

          const currentBestVol = sets
            .filter((s) => s.done)
            .reduce((max, s) => Math.max(max, (Number(s.weight) || 0) * (Number(s.reps) || 0)), 0);
          const beatPrev = prev && currentBestVol > prev.volume;

          const setRows = sets.map((s, idx) => {
            const weightInput = el('input', {
              type: 'number',
              inputMode: 'decimal',
              step: '0.5',
              min: '0',
              className: 'set-input',
              value: s.weight ?? 0,
              'aria-label': `${ex.name} set ${idx + 1} weight in ${unit}`,
              onChange: (e) => {
                handlers.onUpdateSet?.(group.id, ex.id, idx, {
                  weight: Math.max(0, Number(e.target.value) || 0),
                });
              },
            });

            const repsInput = el('input', {
              type: 'number',
              inputMode: 'numeric',
              min: '0',
              className: 'set-input',
              value: s.reps ?? 0,
              'aria-label': `${ex.name} set ${idx + 1} reps`,
              onChange: (e) => {
                handlers.onUpdateSet?.(group.id, ex.id, idx, {
                  reps: Math.max(0, Number(e.target.value) || 0),
                });
              },
            });

            const doneBtn = el(
              'button',
              {
                type: 'button',
                className: `set-done-btn${s.done ? ' is-done' : ''}`,
                'aria-label': s.done
                  ? `Undo ${ex.name} set ${idx + 1}`
                  : `Complete ${ex.name} set ${idx + 1}`,
                onClick: () => {
                  const nextDone = !s.done;
                  handlers.onUpdateSet?.(group.id, ex.id, idx, { done: nextDone });
                  if (nextDone) {
                    startRestTimer(ex.restSeconds || defaultRest, `${ex.name} Rest`);
                  }
                },
              },
              s.done ? '✓' : '○'
            );

            return el(
              'div',
              { className: 'set-row' },
              el('span', { className: 'set-idx' }, `#${idx + 1}`),
              weightInput,
              repsInput,
              doneBtn
            );
          });

          return el(
            'div',
            { className: 'exercise-box' },
            el(
              'div',
              { className: 'exercise-head' },
              el(
                'div',
                {},
                el('div', { className: 'exercise-name' }, ex.name),
                prev
                  ? el(
                      'div',
                      { className: `exercise-prev${beatPrev ? ' overload-up' : ''}` },
                      beatPrev
                        ? `↑ PR! Last: ${prev.weight}${unit} × ${prev.reps}`
                        : `Last: ${prev.weight}${unit} × ${prev.reps}`
                    )
                  : el('div', { className: 'exercise-prev' }, `First session · Rest ${ex.restSeconds || defaultRest}s`)
              ),
              el(
                'button',
                {
                  type: 'button',
                  className: 'btn btn-ghost btn-sm',
                  onClick: () => handlers.onAddSet?.(group.id, ex.id),
                },
                '+ Set'
              )
            ),
            el(
              'div',
              { className: 'set-row', style: { marginBottom: '-2px' } },
              el('span', { className: 'label-upper', style: { color: 'var(--ink-card-muted)', textAlign: 'center' } }, 'SET'),
              el('span', { className: 'label-upper', style: { color: 'var(--ink-card-muted)', textAlign: 'center' } }, unit.toUpperCase()),
              el('span', { className: 'label-upper', style: { color: 'var(--ink-card-muted)', textAlign: 'center' } }, 'REPS'),
              el('span', { className: 'label-upper', style: { color: 'var(--ink-card-muted)', textAlign: 'center' } }, 'OK')
            ),
            el('div', { className: 'set-list' }, ...setRows)
          );
        });

        bodyEl = el(
          'div',
          { className: 'workout-body' },
          ...exerciseEls,
          el(
            'div',
            { style: { display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' } },
            el(
              'button',
              {
                type: 'button',
                className: 'btn btn-ghost btn-sm',
                onClick: () => handlers.onOpenQuickAdd?.('exercise', group.id),
              },
              '+ Exercise'
            ),
            el(
              'button',
              {
                type: 'button',
                className: `btn btn-sm ${isComplete ? 'btn-lime' : 'btn-primary'}`,
                onClick: () => handlers.onToggleGroupDone?.(group.id),
              },
              isComplete ? 'Session Completed ✓' : 'Finish Workout'
            )
          )
        );
      }

      return el(
        'article',
        { className: `workout-card card-${group.accent || 'lime'}` },
        cardHead,
        bodyEl
      );
    })
  );

  container.appendChild(head);
  container.appendChild(timerBar);
  container.appendChild(grid);
}
