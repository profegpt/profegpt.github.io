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
/**
 * Where each icon's drawing sits in its 24px box: the box round its filled parts and the box round the centre lines
 * of its stroked parts (measured with getBBox). icon() centres the ink, not the nominal box, so every icon sits
 * exactly in the middle of its button at any size.
 */
const BOXES = {"swap":{"fill":null,"stroke":[3.5,4,20.5,20]},"search":{"fill":null,"stroke":[3,3,21,21]},"copy":{"fill":null,"stroke":[3,3,19,21]},"send":{"fill":null,"stroke":[4,4,21,21]},"speaker":{"fill":[4,5.3,12,18.7],"stroke":[15.4,7,20.119,17]},"down":{"fill":null,"stroke":[6,5,18,19]},"bulb":{"fill":[5.53,2.6,18.47,17.1],"stroke":[9.6,20.4,14.4,20.4]},"info":{"fill":[2.5,2.5,21.5,21.5],"stroke":null},"close":{"fill":null,"stroke":[5,5,19,19]},"podium":{"fill":null,"stroke":[3,6,21,18]},"help":{"fill":null,"stroke":[8,4.479,16,19.6]},"backspace":{"fill":null,"stroke":[5,6,21,18]},"lock":{"fill":[4.6,10.2,19.4,20.8],"stroke":[8.4,4,15.6,10.2]},"unlock":{"fill":[4.6,10.2,19.4,20.8],"stroke":[8.4,4.038,15.3,10.2]},"sun":{"fill":[7.598,7.6,16.4,16.4],"stroke":[2.3,2.3,21.7,21.7]},"moon":{"fill":[3.083,3.5,20.5,20.917],"stroke":null},"gear":{"fill":null,"stroke":[2.54,2.18,21.46,21.82]}};

function centred(shape, size) {
  const name = Object.keys(ICONS).find((key) => ICONS[key] === shape);
  const box = name && BOXES[name];
  if (!box) return '0 0 24 24';
  const half = 24 / size; // half of a 2px line, in the drawing's units
  const parts = [box.fill, box.stroke && [box.stroke[0] - half, box.stroke[1] - half, box.stroke[2] + half, box.stroke[3] + half]].filter(Boolean);
  const x = (Math.min(...parts.map((b) => b[0])) + Math.max(...parts.map((b) => b[2]))) / 2;
  const y = (Math.min(...parts.map((b) => b[1])) + Math.max(...parts.map((b) => b[3]))) / 2;
  return `${+(x - 12).toFixed(3)} ${+(y - 12).toFixed(3)} 24 24`;
}

export function icon(shape, { size = 18, fill = false } = {}) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', centred(shape, size));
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
      // Every line is 2px on screen at any icon size: the width does not scale with the drawing.
      node.setAttribute('stroke-width', '2');
      node.setAttribute('vector-effect', 'non-scaling-stroke');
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
  // Tilde's numbers: a podium. The third-place block (right) is a square; second (left) is one and a half squares
  // tall, first (middle) two. One outline with two dividers, so no line is drawn twice; nothing overshoots.
  podium: 'M3 18V9h6V6h6v6h6v6ZM9 9v9M15 12v6',
  help: 'M8 8.5a4 4 0 1 1 5.7 3.6c-1.1.5-1.7 1.4-1.7 2.6v.8M12 19.5v.1',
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

  // The settings gear: six broad teeth round a ring (eight crowd shut at button size with a 2px line), computed to be exactly symmetric about the centre (12, 12).
  gear: 'M9.89 5.11L10.09 2.18L13.91 2.18L14.11 5.11A7.2 7.2 0 0 1 16.91 6.73L19.55 5.44L21.46 8.74L19.02 10.38A7.2 7.2 0 0 1 19.02 13.62L21.46 15.26L19.55 18.56L16.91 17.27A7.2 7.2 0 0 1 14.11 18.89L13.91 21.82L10.09 21.82L9.89 18.89A7.2 7.2 0 0 1 7.09 17.27L4.45 18.56L2.54 15.26L4.98 13.62A7.2 7.2 0 0 1 4.98 10.38L2.54 8.74L4.45 5.44L7.09 6.73A7.2 7.2 0 0 1 9.89 5.11ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z',
};

/**
 * A loading message: its words and three dots that light up in turn ("traduciendo..."), the same everywhere
 * something is being fetched. A trailing ellipsis in the words is dropped, since the dots take its place.
 */
export function working(text = '') {
  const words = String(text).replace(/(?:…|\.\.\.)\s*$/, '');
  const dots = el('span', { class: 'dots', 'aria-hidden': 'true' }, el('span', {}, '.'), el('span', {}, '.'), el('span', {}, '.'));
  return words ? [words, dots] : [dots];
}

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
