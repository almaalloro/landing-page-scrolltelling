# MyWay — landing page

A static landing page for MyWay: plain HTML, CSS and a small JavaScript file. No build step, no dependencies.

Live preview: https://almaalloro.github.io/landing-page-scrolltelling/

## Open it

Double-click `index.html`, or upload the whole folder to any web host as it is.
An internet connection is needed for the fonts (Cormorant Garamond and Manrope, loaded from Google Fonts).

## What's in the folder

| Path | What it is |
|---|---|
| `index.html` | The landing page |
| `styles.css` | All styling (colours, type, layout, responsive rules) |
| `scroll.js` | The scroll effects |
| `media/` | Hero video and poster, logo, film stills, How it works photos |
| `directions/` | Style explorations shown to the client, kept for reference (not linked from the page) |

## Design

- Colours: dark blue `#0F1A30`, off-white `#E4E1DA`
- Accent: tea rose `#D8918B` (`--rose` in `styles.css`), kept to small details only: labels and numerals on dark blue, fine lines, icons. It's too light for text on the off-white sections.
- Headlines: Cormorant Garamond. Body and interface: Manrope.
- Style: "Heritage Keepsake" with a clean AgeTech finish, for an upper-middle-class American retiree audience.

## Scroll effects (`scroll.js`)

Kept deliberately subtle. The hero has no scroll effects.

1. **Reveals.** Sections fade in and rise slightly as they come into view, and replay each time you scroll back to them.
2. **"From photos to a finished film."** The words come into focus one by one, then a thin line plays across underneath like a video progress bar.
3. **How it works steps.**
   - Each card slides in from its side as it comes into view, following the scroll position.
   - While you scroll, the cards and photos react to scroll speed and direction, like a joystick, and spring back when you stop.

To change the strength:

- `styles.css`: `--reveal-distance`, `--reveal-duration` and `--card-slide`
- `scroll.js`: `PUSH` (card, photo and text push, in px) and `GAIN`

Visitors who have "reduce motion" turned on in their device settings see the page with no movement. Without JavaScript, all content still shows.

## Placeholders to replace before launch

- Contact email: `[CONTACT EMAIL]` in the Book a demo button, in `index.html`
- Film titles, names, ages and durations in the Films section
- Film stills `media/film-1.jpg` to `film-3.jpg`

How it works photos are `media/step-1.jpg` to `step-4.jpg` (3:2).

When replacing an image or the CSS on a live site, bump the `?v=` number on its link in `index.html` so browsers fetch the new file.
