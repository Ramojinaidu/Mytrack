/**
 * PulseBoard Settings & JSON Backup Modal
 * Configures Todoist REST API v2 token, daily goals, units, and JSON export/import.
 */
import { el, clearEl, showToast } from '../utils/domUtils.js';
import { toISODate } from '../utils/dateUtils.js';

export function openSettingsModal(state, handlers = {}) {
  const root = document.getElementById('modal-root');
  if (!root) return;

  function close() {
    clearEl(root);
    document.removeEventListener('keydown', onKeyDown);
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') close();
  }

  const fileInput = el('input', {
    type: 'file',
    accept: 'application/json,.json',
    style: { display: 'none' },
    onChange: async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        handlers.onImportJSON?.(text);
        close();
      } catch (err) {
        showToast(err.message || 'Failed to read backup file', 'error');
      }
    },
  });

  const form = el(
    'form',
    {
      className: 'field',
      style: { gap: '12px' },
      onSubmit: (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const token = String(fd.get('todoistToken') || '').trim();
        handlers.onSaveSettings?.({
          todoistToken: token,
          todoistSyncEnabled: token.length > 0,
          dailyFocusGoalMinutes: Math.max(30, Number(fd.get('dailyFocusGoalMinutes')) || 180),
          awakeHours: Math.max(8, Math.min(24, Number(fd.get('awakeHours')) || 16)),
          weightUnit: String(fd.get('weightUnit') || 'kg'),
          defaultRestSeconds: Math.max(15, Number(fd.get('defaultRestSeconds')) || 90),
        });
        showToast('Settings saved');
        close();
      },
    },
    el(
      'label',
      { className: 'field' },
      el('span', { className: 'field-label' }, 'Todoist API v2 Token (stored locally)'),
      el('input', {
        type: 'password',
        name: 'todoistToken',
        className: 'input',
        placeholder: 'Leave blank for Offline/Local Mode',
        value: state.settings?.todoistToken || '',
        autocomplete: 'off',
      })
    ),
    state.settings?.lastSyncAt
      ? el(
          'div',
          { className: 'mono', style: { fontSize: '0.68rem', color: 'var(--pastel-lime)' } },
          `Last sync: ${new Date(state.settings.lastSyncAt).toLocaleString()}`
        )
      : null,
    el(
      'div',
      { className: 'form-grid-2' },
      el(
        'label',
        { className: 'field' },
        el('span', { className: 'field-label' }, 'Weight Unit'),
        el(
          'select',
          { name: 'weightUnit', className: 'select' },
          el('option', { value: 'kg', selected: (state.settings?.weightUnit || 'kg') === 'kg' }, 'Kilograms (kg)'),
          el('option', { value: 'lb', selected: state.settings?.weightUnit === 'lb' }, 'Pounds (lb)')
        )
      ),
      el(
        'label',
        { className: 'field' },
        el('span', { className: 'field-label' }, 'Rest Timer (sec)'),
        el('input', {
          type: 'number',
          name: 'defaultRestSeconds',
          className: 'input',
          min: '15',
          step: '15',
          value: String(state.settings?.defaultRestSeconds || 90),
        })
      )
    ),
    el(
      'div',
      { className: 'form-grid-2' },
      el(
        'label',
        { className: 'field' },
        el('span', { className: 'field-label' }, 'Awake Hours / Day'),
        el('input', {
          type: 'number',
          name: 'awakeHours',
          className: 'input',
          min: '8',
          max: '24',
          value: String(state.settings?.awakeHours || 16),
        })
      ),
      el(
        'label',
        { className: 'field' },
        el('span', { className: 'field-label' }, 'Focus Goal (min)'),
        el('input', {
          type: 'number',
          name: 'dailyFocusGoalMinutes',
          className: 'input',
          min: '30',
          step: '15',
          value: String(state.settings?.dailyFocusGoalMinutes || 180),
        })
      )
    ),
    el(
      'button',
      { type: 'submit', className: 'btn btn-primary', style: { width: '100%' } },
      'Save Settings'
    )
  );

  const backupRow = el(
    'div',
    {
      style: {
        borderTop: '2px solid #000',
        paddingTop: '12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
      },
    },
    el('span', { className: 'field-label' }, 'Backup & Restore (JSON)'),
    el(
      'div',
      { className: 'form-grid-2' },
      el(
        'button',
        {
          type: 'button',
          className: 'btn btn-blue btn-sm',
          id: 'btn-export-json',
          onClick: () => {
            const json = handlers.onExportJSON?.();
            if (!json) return;
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `pulseboard-backup-${toISODate(new Date())}.json`;
            a.click();
            URL.revokeObjectURL(url);
            showToast('Backup exported');
          },
        },
        'Export JSON'
      ),
      el(
        'button',
        {
          type: 'button',
          className: 'btn btn-yellow btn-sm',
          id: 'btn-import-json',
          onClick: () => fileInput.click(),
        },
        'Import JSON'
      )
    ),
    el(
      'button',
      {
        type: 'button',
        className: 'btn btn-ghost btn-sm',
        id: 'btn-reset-data',
        onClick: () => {
          handlers.onResetData?.();
          close();
        },
      },
      'Reset Demo Data'
    ),
    fileInput
  );

  const sheet = el(
    'div',
    {
      className: 'modal-sheet',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': 'Settings and backup',
      onClick: (e) => e.stopPropagation(),
    },
    el(
      'div',
      { className: 'modal-head' },
      el('h2', { className: 'modal-title' }, 'Config & Backup'),
      el(
        'button',
        {
          type: 'button',
          className: 'btn btn-ghost btn-sm btn-icon',
          'aria-label': 'Close settings',
          onClick: close,
        },
        '✕'
      )
    ),
    form,
    backupRow
  );

  root.appendChild(el('div', { className: 'modal-backdrop', onClick: close }, sheet));
  document.addEventListener('keydown', onKeyDown);
}
