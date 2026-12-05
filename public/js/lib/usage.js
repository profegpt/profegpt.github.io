/**
 * Anonymous usage counts for profestats.web.app: +1 counters per UTC day, and
 * nothing else. No ids, no cookies, no text of what was asked. Stored with the
 * other sites' visit counts (Departed's Realtime Database, block "visits"; see
 * departed/VISITS.md), whose rules accept only +1 steps on these keys:
 *
 *   v visits (once per browser session)    u browsers (once per browser per day)
 *   t translations   d dictionary lookups   c conjugations asked for
 *   m chat messages  g Tilde games finished
 *
 * Skipped for Do Not Track, automated browsers and the local server. Written
 * without a double slash, which Apps Script cuts served script text at.
 */
const BASE = 'https:' + '/' + '/departed-rooms-6e8e1e-default-rtdb.firebaseio.com/visits/profegpt/';

function off() {
  try {
    return navigator.doNotTrack === '1' || navigator.webdriver || /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname);
  } catch { return true; }
}

export function count(key) {
  if (off()) return;
  const day = new Date().toISOString().slice(0, 10);
  try {
    fetch(`${BASE}${day}/${key}.json?x-http-method-override=PUT`, {
      method: 'POST',
      body: '{".sv":{"increment":1}}',
      headers: { 'Content-Type': 'text/plain' },
      keepalive: true,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    }).catch(() => {});
  } catch { /* counting never gets in the way */ }
}

/** A visit: once per browser session, and a browser once per day. */
export function visit() {
  if (off()) return;
  const day = new Date().toISOString().slice(0, 10);
  try {
    if (!sessionStorage.getItem('profe.visit')) { sessionStorage.setItem('profe.visit', day); count('v'); }
    if (localStorage.getItem('profe.visit.u') !== day) { localStorage.setItem('profe.visit.u', day); count('u'); }
  } catch { /* storage blocked: not counted */ }
}
