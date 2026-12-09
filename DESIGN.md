# Design

Vintage retro, after a habit-tracker app the user picked (2026-12-09). The page is a stack of flat, rounded colour tiles on warm paper, each tile one true fact about the keyboard. Built for a 390px phone first, with a two-column layout from 880px where the hero stays on the left.

## Colour

| Token | Value | Use |
|---|---|---|
| paper | #eee2cc | page ground, with a faint printed grain |
| card | #fbf4e6 | cream tiles, install panel, dock |
| ink | #2a2f38 | headings and text on paper and cream |
| soft | #6b5e4b | secondary text, labels |
| line | #ddceb2 | dividers, pill and dock borders |
| navy / navy-ink / navy-soft | #2e3a4c / #f7ebd6 / #b9c3cf | Bangla tile |
| orange / orange-ink | #b9501f / #fbf3e6 | the action colour: Download, ticked steps, music tile |
| sage / sage-ink | #c8d8c0 / #2e4a31 | privacy tile |
| peach / peach-ink | #f3d2bc / #7a3018 | One UI tile |
| mustard / mustard-ink | #d3a843 / #2e2a1e | key effects tile, caret, first note of each word |

Each tile sets its own text colour from its hue. Every pair passes WCAG AA.

## Type

- IBM Plex Mono 400 and 700 everywhere, self-hosted, Latin subset only (user decision 2026-12-09: a monospace font, no ASCII block title). Headings 700 with slight negative tracking, text 400 at 15 to 17px with 1.55 line height.
- Hind Siliguri 600 for Bangla, loaded from Google Fonts with only the characters the page uses.
- No big decorative numbers and no uppercase stat labels: every tile says its fact in a plain sentence.

## Shape and depth

Tiles have a 22px radius and a 10px gap, the Download button 18px. Nothing has a shadow or a gradient: tiles are separated by colour alone.

## Components

- Download: full-width burnt orange slab, 64px tall, arrow icon, with "Free · size · Android version" under it. It appears at the top and again after the install steps.
- Tile: a title that states the benefit in the visitor's words, a drawn glyph top right, then one or two plain sentences. Two columns on a phone, wide tiles span both.
- Install: three numbered steps in orange circles, and the Samsung Auto Blocker and Play Protect help folded into a "stopped it?" disclosure.
- Icons: authored inline SVG symbols, one weight.
- No screenshots or demo keyboards (the owner removed them twice) and no sticky download bar.

## Motion

One authored moment: the music tile draws the kalimba melody of "ami tomake bhalobashi" note by note at typing tempo (130ms a note) when it scrolls in. The Bangla tile types its phonetic example. Ease-out cubic-bezier(0.16, 1, 0.3, 1). Reduced motion shows both finished.
