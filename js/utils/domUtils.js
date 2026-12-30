/**
 * PulseBoard Safe DOM Utilities
 * Builds DOM trees without unsafe innerHTML interpolation.
 */

/**
 * Creates a DOM element with attributes, event listeners, and children.
 * @param {string} tag
 * @param {Object} [attrs]
 * @param  {...(Node|string|number|null|undefined|false)} children
 * @returns {HTMLElement}
 */
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);

  if (attrs && typeof attrs === 'object') {
    for (const [key, val] of Object.entries(attrs)) {
      if (val === null || val === undefined || val === false) continue;
      if (key === 'className') {
        node.className = val;
      } else if (key === 'dataset' && typeof val === 'object') {
        for (const [dk, dv] of Object.entries(val)) {
          if (dv !== undefined && dv !== null) node.dataset[dk] = String(dv);
        }
      } else if (key.startsWith('on') && typeof val === 'function') {
        node.addEventListener(key.slice(2).toLowerCase(), val);
      } else if (key === 'style' && typeof val === 'object') {
        Object.assign(node.style, val);
      } else if (val === true) {
        node.setAttribute(key, '');
      } else {
        node.setAttribute(key, String(val));
      }
    }
  }

  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    node.appendChild(
      child instanceof Node ? child : document.createTextNode(String(child))
    );
  }

  return node;
}

/**
 * Removes all child nodes from an element.
 * @param {HTMLElement} node
 */
export function clearEl(node) {
  if (!node) return;
  while (node.firstChild) node.removeChild(node.firstChild);
}

/**
 * Creates an inline SVG element from a markup path string.
 * @param {string} viewBox
 * @param {string} innerSvg
 * @param {string} [className]
 * @returns {SVGSVGElement}
 */
export function svgIcon(viewBox, innerSvg, className = '') {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', viewBox);
  svg.setAttribute('aria-hidden', 'true');
  if (className) svg.setAttribute('class', className);
  svg.innerHTML = innerSvg;
  return svg;
}

/**
 * Displays a transient toast notification at the top of the viewport.
 * @param {string} message
 * @param {'info'|'error'} [type]
 * @param {number} [durationMs]
 */
export function showToast(message, type = 'info', durationMs = 2600) {
  const root = document.getElementById('toast-root');
  if (!root) return;

  const toast = el(
    'div',
    {
      className: `toast${type === 'error' ? ' is-error' : ''}`,
      role: 'status',
    },
    message
  );

  root.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 180ms ease';
    setTimeout(() => toast.remove(), 200);
  }, durationMs);
}

/**
 * Generates a short unique local ID.
 * @param {string} prefix
 * @returns {string}
 */
export function uid(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}
