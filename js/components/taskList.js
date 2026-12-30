/**
 * PulseBoard Task List Component
 * Supports Todoist REST v2 sync trigger, local fallback, filter chips, and priority tags.
 */
import { el, svgIcon } from '../utils/domUtils.js';
import { isSyncConfigured } from '../services/todoistApi.js';
import { CATEGORY_META } from '../services/workoutData.js';

let activeFilter = 'all'; // 'all' | 'active' | 'done' | 'p1'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'done', label: 'Done' },
  { id: 'p1', label: 'P1 Urgent' },
];

export function renderTaskList(container, state, handlers = {}) {
  const dayTasks = state.tasks.filter((t) => t.dueDate === state.selectedDate);
  const doneCount = dayTasks.filter((t) => t.completed).length;

  const filtered = dayTasks.filter((t) => {
    if (activeFilter === 'active') return !t.completed;
    if (activeFilter === 'done') return t.completed;
    if (activeFilter === 'p1') return t.priority === 1;
    return true;
  });

  const syncConfigured = isSyncConfigured(state.settings);

  const head = el(
    'div',
    { className: 'section-head' },
    el(
      'div',
      {},
      el('h2', { className: 'section-title' }, 'Daily Tasks'),
      el(
        'span',
        { className: 'label-upper', style: { color: 'var(--ink-muted)' } },
        `${doneCount}/${dayTasks.length} completed`
      )
    ),
    el(
      'button',
      {
        type: 'button',
        className: `btn btn-sm ${syncConfigured ? 'btn-blue' : 'btn-ghost'}`,
        id: 'btn-sync-todoist',
        onClick: () => handlers.onSyncNow?.(),
      },
      syncConfigured ? 'Sync' : 'Local Only'
    )
  );

  const chips = el(
    'div',
    { className: 'chip-row', role: 'tablist', 'aria-label': 'Filter tasks' },
    ...FILTERS.map((f) =>
      el(
        'button',
        {
          type: 'button',
          className: `chip${activeFilter === f.id ? ' is-active' : ''}`,
          role: 'tab',
          'aria-selected': activeFilter === f.id ? 'true' : 'false',
          onClick: () => {
            activeFilter = f.id;
            handlers.onRerender?.();
          },
        },
        f.label
      )
    )
  );

  const list =
    filtered.length === 0
      ? el(
          'div',
          { className: 'empty-state' },
          el('strong', {}, activeFilter === 'all' ? 'No tasks for this day' : 'No matching tasks'),
          el(
            'p',
            { className: 'mono', style: { fontSize: '0.78rem' } },
            activeFilter === 'all'
              ? 'Tap + to capture a task or connect Todoist in Config.'
              : 'Switch filter chips to view other tasks.'
          ),
          activeFilter === 'all'
            ? el(
                'button',
                {
                  type: 'button',
                  className: 'btn btn-primary btn-sm',
                  onClick: () => handlers.onOpenQuickAdd?.('task'),
                },
                '+ Add Task'
              )
            : null
        )
      : el(
          'div',
          { className: 'task-list' },
          ...filtered.map((task) => {
            const catColor = CATEGORY_META[task.category]?.color || 'var(--pastel-lavender)';
            return el(
              'article',
              {
                className: `task-card${task.completed ? ' is-done' : ''}`,
                dataset: { taskId: task.id },
              },
              el(
                'button',
                {
                  type: 'button',
                  className: `task-check${task.completed ? ' is-checked' : ''}`,
                  'aria-label': task.completed
                    ? `Mark "${task.content}" incomplete`
                    : `Complete "${task.content}"`,
                  onClick: () => handlers.onToggleTask?.(task.id),
                },
                task.completed
                  ? svgIcon(
                      '0 0 24 24',
                      '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#111" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
                      ''
                    )
                  : null
              ),
              el(
                'div',
                { className: 'task-body' },
                el('div', { className: 'task-title' }, task.content),
                task.description
                  ? el(
                      'p',
                      { className: 'mono', style: { fontSize: '0.72rem', color: 'var(--ink-muted)' } },
                      task.description
                    )
                  : null,
                el(
                  'div',
                  { className: 'task-meta' },
                  el('span', { className: `badge priority-p${task.priority}` }, `P${task.priority}`),
                  el(
                    'span',
                    { className: 'badge', style: { backgroundColor: catColor } },
                    task.category || 'Personal'
                  ),
                  el('span', { className: 'badge badge-dark' }, `${task.focusMinutes || 25}m`),
                  task.source === 'todoist'
                    ? el('span', { className: 'badge badge-blue' }, 'TODOIST')
                    : null,
                  task.pendingSync
                    ? el('span', { className: 'badge badge-peach' }, 'QUEUED')
                    : null
                )
              ),
              el(
                'button',
                {
                  type: 'button',
                  className: 'task-del',
                  'aria-label': `Delete "${task.content}"`,
                  onClick: () => handlers.onDeleteTask?.(task.id),
                },
                svgIcon(
                  '0 0 24 24',
                  '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'
                )
              )
            );
          })
        );

  container.appendChild(head);
  container.appendChild(chips);
  container.appendChild(list);
}
