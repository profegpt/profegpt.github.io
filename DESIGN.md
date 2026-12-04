# Profe design tokens

The stylesheet (`public/styles.css`) uses only these. The palette is due to be
replaced (the current one is borrowed); everything else here is settled.

## Type
Two families: `--display` (Fredoka) for headings and the wordmark, `--sans`
(Nunito) for everything else. Six sizes, each with one job:

| Token | Size | Job |
|---|---|---|
| `--t-cap` | 13px | captions, chips, small labels, the footer |
| `--t-small` | 15px | interface text: buttons, the nav, form labels |
| `--t-body` | 17px | reading text: definitions, examples, answers |
| `--t-h3` | 22px | sub-headings inside a page |
| `--t-h2` | 26 to 30px | section headings, the word of the day |
| `--t-h1` | 34 to 48px | page titles and dictionary headwords |

Text is never shrunk to fit. Headings are written in sentence case; nothing is
forced to upper or lower case, and there is no letter-spacing on labels.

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
Photographs of each country (landmark, food, traditions), painted in oil with
a Kuwahara filter (`scripts/paint-photos.py`), credited on the Credits page. The
widest closes each page full width; the rest share one row at one height. The
old drawn illustrations are kept in `archive/art-drawn` and the git tag
`drawn-illustrations`.

## Rules from the owner
- Each page opens on its tool, with a visible title; no landing heroes.
- No arrows on buttons, no eyebrow labels, no filler lines, no emoji in
  interface text, no middle-dot separators, no two-word sentences.
- Never `.focus()` a button. Only a text box may be focused, and only when
  typing is the next thing to do.
