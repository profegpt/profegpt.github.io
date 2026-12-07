# Profe design tokens

The stylesheet (`public/styles.css`) uses only these, and all of them are
settled, the palette included (Profe's own values, in the tokens at the top of
the stylesheet).

## Type
Two families: `--display` (Fredoka) for headings and the wordmark, `--sans`
(Nunito) for everything else. Three sizes only:

| Token | Size | Job |
|---|---|---|
| `--t-small` | 15px | the nav, labels, captions, the footer, the accent keyboard's letters |
| `--t-body` | 17px | reading text, sub-headings (in the display face), and every control's text: buttons, tabs, chips, what is typed in a box |
| `--t-title` | 32 to 48px | page titles, section titles, headwords |

The wordmark in the header is the logo and keeps its own size. Text is never
shrunk to fit. Headings and the header's page names are lowercase, as part of the look (words being taught
keep their own case). Every button, tab, menu, placeholder and text-box button is in sentence case, the familiar web
convention: Historia, Diccionario, Ver el resultado, Busca. One rule, written into the labels themselves, never applied
by CSS. The keys of the accent keyboard are letters and stay lowercase. The header's language switch (cambiar
idioma) keeps the header's look instead: lowercase, 15px, weight 800. There is no letter-spacing on labels.

## Buttons and boxes
Two kinds of button: secondary (2px outline, white) and primary (filled with
the brand colour). Every chip, key, tab and icon button is one of the two.
A control's label is the body text, its size and its weight (Nunito 600, not bold), the same as what is typed in the
box beside it and the text around it, so bold inside a control is emphasis that shows (a chat suggestion's marked
phrase); a chat suggestion takes the type of the message it sits in. The accent keyboard's keys keep their heavy
letters. 16px either side (about 1em, as Bootstrap, GOV.UK, GitHub's Primer and Apple's guidelines set theirs). Buttons, tabs
and search boxes share one height, `--control` (48px); only the compact buttons inside a pane's bar are smaller (36px),
their text the size of the bar's label beside them (15px). On a phone a row of tabs fills its line.
One box thickness: every border is 2px. Every drawn icon (menu, rules,
numbers, backspace, send) is a 2px line on a 24px grid, drawn by `icon()` in
`public/js/lib/dom.js`.

## Spacing
A 4px scale, and every margin, padding and gap is one of these:
`--sp-1` 4, `--sp-2` 8, `--sp-3` 12, `--sp-4` 16, `--sp-5` 24, `--sp-6` 32,
`--sp-7` 48. Hairlines (1 to 2px) are the only exception.

## Corners
`--radius-xs` 8px (focus rings, small tags), `--radius-sm` 12px (buttons,
inputs, tiles), `--radius` 16px (panels, photographs). Circles use 50%.

## Surfaces
Flat. No shadows of any kind, and no darker "ledge" under buttons, tiles or
inputs: a border is 2px and one colour, and a filled button's border is its
fill. Nothing is wrapped in a card for the sake of it.

## Pictures
Photographs of each country (landmarks, cities, landscapes, food, festivals),
shown as they were taken (no filter; the oil-painted set is kept at the git tag
`painted-photos`), credited on
the Credits page, no captions. They are spread over the site
(`PLAN` in `public/js/data/photos.js`): behind half of the translator, under
"find a word", beside the word of the day, and one themed section per page in
its own layout (mosaic, grid, split, stagger, filmstrip, pair), tinted with the
mean colour of its own pictures (sections on the same page share one tint). The
old drawn illustrations are kept in `archive/art-drawn` and the git tag
`drawn-illustrations`.

## Rules from the owner
- Each page opens on its tool, with a visible title; no landing heroes.
- No arrows on buttons, no eyebrow labels, no filler lines, no emoji in
  interface text, no middle-dot separators, no two-word sentences.
- Never `.focus()` a button. Only a text box may be focused, and only when
  typing is the next thing to do.
