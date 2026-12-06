import { count } from '../lib/usage.js';
import { freshExamples } from '../lib/tutor.js';
import { working, el, icon, ICONS, clear } from '../lib/dom.js';
import { renderMarkdown } from '../lib/markdown.js';
import { studyLang } from '../lib/study.js';
import { lang, t } from '../lib/i18n.js';

/** Words set off by quotation marks or guillemets (a topic's title: la «a» personal). */
const QUOTED = /(?:«\s*|"|“)([^«»"“”]+?)(?:\s*»|"|”)/g;
/** What a suggestion sends: its words, without the marks. */
const unquoted = (text) => String(text).replace(QUOTED, '$1');
/** A suggestion's label: sentence case, and the words the marks set off in bold instead (La **a** personal). */
function label(text) {
  const parts = String(text).replace(/^\p{Ll}/u, (c) => c.toUpperCase()).split(QUOTED);
  return parts.map((part, i) => (i % 2 ? el('b', {}, part) : part)).filter((part) => part !== '');
}
import { ask, getState, isBusy, subscribe } from '../lib/chat-session.js';
import { confirmReport } from '../lib/report.js';

/**
 * The chat page is a pure view over lib/chat-session.js. It owns no
 * conversation state, so unmounting it — switching page, language or theme —
 * cannot lose an answer that is still being looked up.
 */
export function renderChat(main) {
  const log = el('div', { class: 'chat__log' });
  const input = el('textarea', { rows: 1, placeholder: t('chat.placeholder'), 'aria-label': t('chat.messageLabel') });

  const send = el('button', { class: 'composer__send', type: 'submit', disabled: true, 'aria-label': t('chat.send') },
    icon(ICONS.send, { size: 16, fill: true }));

  const composer = el('form', { class: 'composer' }, input, send);
  const chat = el('div', { class: 'chat' }, log, composer);
  main.append(el('div', { class: 'page shell' }, el('div', { class: 'page__head' }, el('h1', {}, t('nav.chat'))), chat));

  // --- painting ------------------------------------------------------------

  // Keep the newest message and the box to type in on screen: never the page's end, where its pictures are.
  const scrollDown = () => composer.scrollIntoView({ block: 'end', behavior: 'smooth' });

  function bubble(role) {
    const body = el('div', { class: 'msg__body' });
    log.appendChild(el('div', { class: `msg msg--${role}` },
      el('div', { class: 'msg__who' }, role === 'user' ? t('chat.you') : 'PG'),
      body));
    return body;
  }

  /** Render the tutor's block list into a message body. */
  function paintBlocks(target, blocks) {
    for (const block of blocks) {
      if (block.type === 'md') {
        const holder = el('div', {});
        renderMarkdown(block.text, holder);
        while (holder.firstChild) target.appendChild(holder.firstChild);
      } else if (block.type === 'table') {
        target.appendChild(el('div', { class: 'tablewrap', style: { margin: '4px 0 12px' } },
          el('table', { class: 'conj', style: { minWidth: '0' } },
            el('thead', {}, el('tr', {},
              el('th', { scope: 'col' }, block.caption || block.head[0]),
              ...block.head.slice(1).map((label) => el('th', { scope: 'col' }, label)))),
            el('tbody', {}, ...block.rows.map(([left, ...cells]) =>
              el('tr', {}, el('th', { scope: 'row' }, left), ...cells.map((cell) => el('td', {}, cell))))))));
      } else if (block.type === 'suggestions') {
        // Questions the tutor can answer, offered when it could not answer the
        // one asked. Each one is asked as it stands when clicked.
        target.appendChild(el('div', { class: 'suggestions' },
          ...block.items.map((item) => el('button', {
            class: 'suggestions__item',
            type: 'button',
            onclick: () => { input.value = unquoted(item); resize(); submit(); },
          }, ...label(item)))));
      } else if (block.type === 'links') {
        target.appendChild(el('div', { class: 'wordlist' },
          el('span', {}, block.label),
          ...block.items.map((item) => el('a', { class: 'textlink', href: item.href, 'data-link': '' }, item.label))));
      }
    }
  }

  /** The opening message: what Profe can do, and a few questions to send with a click. */
  function greeting() {
    const body = bubble('bot');
    body.append(
      el('p', {}, t('chat.welcome')),
      el('div', { class: 'suggestions' },
        ...freshExamples(studyLang(), lang()).map((starter) => el('button', {
          class: 'suggestions__item',
          type: 'button',
          onclick: () => { input.value = unquoted(starter); resize(); submit(); },
        }, ...label(starter)))));
  }

  /** Rebuild the transcript from state — on mount, and on any structural change. */
  function paint(state) {
    clear(log);

    if (!state.messages.length && !state.busy) {
      greeting();
      return;
    }

    for (const message of state.messages) {
      const body = bubble(message.role === 'user' ? 'user' : 'bot');
      if (message.role === 'user') {
        body.appendChild(el('p', {}, message.content));
        continue;
      }
      paintBlocks(body, message.blocks ?? []);
      if (message.outOfScope) body.appendChild(reportButton(message));
    }

    if (state.busy) bubble('bot').append(...working());
  }

  /**
   * Under an answer that said the question is outside what Profe covers, and only there: report it. The popup shows
   * the question that got that answer, and takes a note if the student wants to add one.
   */
  function reportButton(message) {
    const button = el('button', { class: 'btn btn--sm btn--primary msg__report', type: 'button', disabled: Boolean(message.reported) },
      message.reported ? t('report.sent') : t('report.button'));
    button.addEventListener('click', async () => {
      const sent = await confirmReport({
        title: t('report.chatTitle'),
        rows: [
          [t('report.question'), message.question],
          [t('report.when'), new Date().toLocaleString(document.documentElement.lang || undefined, { dateStyle: 'long', timeStyle: 'short' })],
          [t('report.site'), window.location.hostname],
        ],
        note: true,
        report: { kind: 'chat', study: studyLang(), language: lang(), question: message.question },
      });
      if (sent) {
        message.reported = true;
        button.textContent = t('report.sent');
        button.disabled = true;
      }
    });
    return button;
  }

  function resize() {
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 200)}px`;
    send.disabled = !input.value.trim() || isBusy() || input.disabled;
  }

  function onChange(state) {
    paint(state);
    resize();
    if (state.messages.length) scrollDown();
  }

  // --- wiring --------------------------------------------------------------

  function submit() {
    const text = input.value.trim();
    if (!text || isBusy() || input.disabled) return;
    input.value = '';
    resize();
    count('m');
    ask(text);
  }

  composer.addEventListener('submit', (event) => { event.preventDefault(); submit(); });
  input.addEventListener('input', resize);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); submit(); }
  });

  const unsubscribe = subscribe(onChange);

  // Repaint whatever the session already holds — including an answer that
  // arrived while this view was unmounted.
  paint(getState());
  resize();

  input.focus({ preventScroll: true });

  // Deliberately does not abort the lookup: the answer finishes in the
  // background and is waiting when the visitor comes back.
  return () => { unsubscribe(); };
}
