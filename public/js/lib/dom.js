/** Tiny DOM helpers. Everything builds real nodes, so no string interpolation
 *  ever reaches innerHTML with untrusted content. */

export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'dataset') Object.assign(node.dataset, value);
    else if (key === 'style') Object.assign(node.style, value);
    else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (key in node && key !== 'list') node[key] = value;
    else node.setAttribute(key, value);
  }
  append(node, children);
  return node;
}

export function append(parent, children) {
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    parent.appendChild(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return parent;
}

export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
  return node;
}

// Written without a double slash: Apps Script can cut served script text at one.
const SVG_NS = 'http:' + '/' + '/www.w3.org/2000/svg';

/**
 * Build an icon from the sprite table below.
 *
 * A shape is either a path string (stroked) or a list of parts, each of which
 * may be filled or stroked at its own weight — filled bodies read far better
 * than outlines at 16px, which is the size these run at in the header.
 */
// Every drawn icon on the site is a 2px line on a 24px grid (DESIGN.md).
export function icon(shape, { size = 18, fill = false, width = 2 } = {}) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const parts = Array.isArray(shape) ? shape : [{ d: shape, fill }];
  for (const part of parts) {
    const node = document.createElementNS(SVG_NS, 'path');
    node.setAttribute('d', part.d);
    if (part.fill) {
      node.setAttribute('fill', 'currentColor');
      node.setAttribute('stroke', 'none');
      if (part.evenodd) node.setAttribute('fill-rule', 'evenodd');
    } else {
      node.setAttribute('fill', 'none');
      node.setAttribute('stroke', 'currentColor');
      node.setAttribute('stroke-width', String(part.width ?? width));
    }
    svg.appendChild(node);
  }
  return svg;
}

const SUN_RAYS = 'M19 12h2.7M16.95 16.95l1.91 1.91M12 19v2.7M7.05 16.95l-1.91 1.91'
  + 'M5 12H2.3M7.05 7.05 5.14 5.14M12 5V2.3M16.95 7.05l1.91-1.91';

export const ICONS = {
  swap: 'M7 4v13m0 0-3.5-3.5M7 17l3.5-3.5M17 20V7m0 0-3.5 3.5M17 7l3.5 3.5',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm10 2-4.35-4.35',
  copy: 'M9 9h10v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9Zm-2 6H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2',
  send: 'M4 12 21 4l-8 17-2-7-7-2Z',

  // The cone is filled and the waves are stroked, for the same reason the
  // padlock is: an all-outline speaker is mush at 16px. Two waves rather than
  // three — the third crowds the box at this size and reads as noise.
  speaker: [
    { d: 'M4 9.3h3.3L12 5.3v13.4L7.3 14.7H4z', fill: true },
    { d: 'M15.4 9.4a3.6 3.6 0 0 1 0 5.2', width: 2 },
    { d: 'M18.1 7a7.2 7.2 0 0 1 0 10', width: 2 },
  ],
  down: 'M12 5v14m0 0-6-6m6 6 6-6',

  // Tilde's hint: a filled bulb over a stroked base, for the same reason as
  // the speaker — outlines go to mush at button size.
  bulb: [
    { d: 'M12 2.6a6.5 6.5 0 0 0-4 11.6c.8.7 1.3 1.5 1.3 2.5v.4h5.4v-.4c0-1 .5-1.8 1.3-2.5A6.5 6.5 0 0 0 12 2.6z', fill: true },
    { d: 'M9.6 20.4h4.8', width: 2.4 },
  ],
  // Tilde's colours: a filled circle with an i cut out of it (evenodd), solid
  // for the same reason as the bulb.
  info: [
    { d: 'M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19Zm-1.25 4.6h2.5v2.5h-2.5Zm0 4.1h2.5v6.7h-2.5Z', fill: true, evenodd: true },
  ],
  // Tilde's delete key: a tag pointing left, with a cross in it.
  // A × whose ink runs edge to edge of its 24px box (with round caps), so it lines up with a padding exactly.
  close: 'M5 5l14 14M19 5L5 19',
  backspace: 'M9 6h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-4-6 4-6Zm3.5 3.5 5 5m0-5-5 5',

  // Solid bodies with a stroked shackle: an all-outline padlock turns to mush
  // at 16px, which is the size these run at in the header. The keyhole is cut
  // out of the body by winding it the opposite way (evenodd on one path).
  lock: [
    { d: 'M8.4 10.2V7.6a3.6 3.6 0 0 1 7.2 0v2.6', width: 2.2 },
    { d: 'M4.6 10.2h14.8v10.6H4.6zM12 13.6a1.5 1.5 0 0 0-.9 2.7v1.6h1.8v-1.6a1.5 1.5 0 0 0-.9-2.7z', fill: true },
  ],
  unlock: [
    { d: 'M8.4 10.2V7.6a3.6 3.6 0 0 1 6.9-1.4', width: 2.2 },
    { d: 'M4.6 10.2h14.8v10.6H4.6zM12 13.6a1.5 1.5 0 0 0-.9 2.7v1.6h1.8v-1.6a1.5 1.5 0 0 0-.9-2.7z', fill: true },
  ],

  // A filled disc plus heavy rays; the outline version reads as a flower.
  sun: [
    { d: 'M12 7.6a4.4 4.4 0 1 0 0 8.8 4.4 4.4 0 0 0 0-8.8z', fill: true },
    { d: SUN_RAYS, width: 2.2 },
  ],
  // One filled crescent, cut by a second circle rather than stroked.
  moon: [{ d: 'M20.5 14.6A8.9 8.9 0 0 1 9.4 3.5a8.9 8.9 0 1 0 11.1 11.1z', fill: true }],

  // The settings gear: eight square teeth round a ring, stroked rather than
  // filled so the hole in the middle survives at header size.
  gear: [{
    d: 'M10.3 2.5h3.4l.5 2.6 1.6.7 2.2-1.5 2.4 2.4-1.5 2.2.7 1.6 2.6.5v3.4l-2.6.5-.7 1.6 1.5 2.2-2.4 2.4-2.2-1.5-1.6.7-.5 2.6h-3.4l-.5-2.6-1.6-.7-2.2 1.5-2.4-2.4 1.5-2.2-.7-1.6-2.6-.5v-3.4l2.6-.5.7-1.6-1.5-2.2 2.4-2.4 2.2 1.5 1.6-.7zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
    width: 1.8,
  }],
};

export function debounce(fn, wait) {
  let timer;
  const wrapped = (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
  wrapped.cancel = () => clearTimeout(timer);
  return wrapped;
}

/** Strip diacritics so "informacion" finds "información". */
export function fold(text) {
  return String(text ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export async function postJson(url, body, options = {}) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(data.error || `Error ${response.status}`), { data });
  return data;
}

export async function getJson(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(data.error || `Error ${response.status}`), { data });
  return data;
}
