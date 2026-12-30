/**
 * PulseBoard Header & Date Navigator Component
 * Styled after the reference: uppercase eyebrow, bold heading, live scheduled subtitle,
 * and 4-part date bar ([<] [DD/MM/YYYY 📅] [Today] [>]).
 */
import { el, clearEl, svgIcon } from '../utils/domUtils.js';
import { parseISODate } from '../utils/dateUtils.js';
import { isSyncConfigured } from '../services/todoistApi.js';

const DAY_LONG = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];
const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const ROUTE_COPY = {
  insights: { eyebrow: 'INSIGHTS', title: 'Today stats' },
  tasks: { eyebrow: 'TODOIST', title: 'Daily tasks' },
  workouts: { eyebrow: 'TRAINING', title: 'Workout splits' },
};

function formatDDMMYYYY(iso) {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

export function renderHeader(container, state, handlers = {}) {
  clearEl(container);

  const online = navigator.onLine !== false;
  const syncReady = isSyncConfigured(state.settings) && online;
  const copy = ROUTE_COPY[state.activeRoute] || ROUTE_COPY.insights;

  const d = parseISODate(state.selectedDate);
  const scheduledCount = state.tasks.filter((t) => t.dueDate === state.selectedDate).length;
  const subtitle = `${DAY_LONG[d.getDay()]}, ${MONTH_SHORT[d.getMonth()]} ${d.getDate()} · ${scheduledCount} scheduled`;

  const statusPill = el(
    'div',
    { className: 'status-pill', id: 'header-sync-status' },
    el('span', { className: `status-dot${syncReady ? ' online' : ''}` }),
    syncReady ? 'Todoist' : online ? 'Local' : 'Offline'
  );

  const headerTop = el(
    'div',
    { className: 'header-top', style: { alignItems: 'flex-start' } },
    el(
      'div',
      {},
      el('div', { className: 'header-eyebrow' }, copy.eyebrow),
      el('h1', { className: 'brand-title' }, copy.title),
      el('div', { className: 'brand-sub' }, subtitle)
    ),
    statusPill
  );

  const nativeDateInput = el('input', {
    type: 'date',
    className: 'date-native-input',
    value: state.selectedDate,
    'aria-label': 'Pick date',
    onChange: (e) => {
      if (e.target.value) handlers.onSelectDate?.(e.target.value);
    },
  });

  const dateBar = el(
    'div',
    { className: 'date-bar', role: 'group', 'aria-label': 'Date navigator' },
    el(
      'button',
      {
        type: 'button',
        className: 'date-nav-btn',
        id: 'btn-date-prev',
        'aria-label': 'Previous day',
        onClick: () => handlers.onDateChange?.(-1),
      },
      '‹'
    ),
    el(
      'label',
      { className: 'date-picker-box', id: 'date-picker-trigger' },
      el('span', { className: 'date-label' }, formatDDMMYYYY(state.selectedDate)),
      svgIcon(
        '0 0 24 24',
        '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
        'date-picker-icon'
      ),
      nativeDateInput
    ),
    el(
      'button',
      {
        type: 'button',
        className: 'date-today-btn',
        id: 'btn-date-today',
        onClick: () => handlers.onDateToday?.(),
      },
      'Today'
    ),
    el(
      'button',
      {
        type: 'button',
        className: 'date-nav-btn',
        id: 'btn-date-next',
        'aria-label': 'Next day',
        onClick: () => handlers.onDateChange?.(1),
      },
      '›'
    )
  );

  container.appendChild(headerTop);
  container.appendChild(dateBar);
}
