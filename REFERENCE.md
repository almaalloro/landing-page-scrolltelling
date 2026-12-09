# MyWay landing page: reference (old page)

> **Reference only.** This records the existing page so we can reuse its content, brand and message.
> The new page's layout will be designed from scratch, so nothing below about structure or layout is a constraint.

Source: `reference/index.html` (a self-unpacking bundle; readable markup in `reference/unpacked.html`).

---

## 1. Product and audience (as the page tells it)

- **Product:** MyWay, an "AI creative companion for later life". An AI guide called **Frank** helps older people turn their photos and spoken memories into short films.
- **Main buyer:** senior living communities (the CTA is "Book a demo"; the offer covers a studio, training and an annual film plan).
- **People it serves:** residents (they make the films), staff (they run the activity) and families (they watch the films).
- **Trust signal:** backed by the Israel Innovation Authority.

---

## 2. Design tokens

### Colours
| Token | Hex | Used for |
|---|---|---|
| `paper` | `#E4E1DA` | Page background, step cards |
| `ink` | `#0F1A30` | Main text, dark panels, primary button |
| `ink-2` | `#16233F` | Line-illustration strokes |
| `ink-chip` | `#223459` | Feature chips on dark panels |
| `muted` | `#C9D0E3` | Body text on dark panels, placeholders |
| `footer-text` | `#3A4256` | Footer text |
| `rose` | `#E8A0B4` | Accent on dark panels, illustration highlights, secondary CTA |
| `berry` | `#A3386A` | Eyebrows, step numbers, tagline on light |
| `white` | `#FFFFFF` | Text on dark |

### Type
- **Display:** DM Serif Display 400 (headings, the statement, step titles). Some headings ask for 600, which this font doesn't have, so the browser fakes bold.
- **Body/UI:** Instrument Sans 400/500/600.
- **Scale:**
  - H1: `clamp(42px, 6vw, 72px)` / 1.04 / −0.035em
  - H2: `clamp(32px, 4.2vw, 48px)` / 1.08
  - Statement: `clamp(28px, 3.6vw, 44px)` / 1.25
  - H3: 34 / 22 / 20 / 18px
  - Body: 17 / 15px
  - Eyebrow: 14px / 500

### Layout
- Container: max 1120px, 32px side padding.
- Section rhythm: 128px bottom padding; a 2px ink rule above "How" and "Films".
- Radius: 6px panels, 4px cards and chips, 999px buttons (48px tall; 44px in the nav).
- Design canvas: 1440 × 4000.

---

## 3. Page structure

```
HEADER     logo · How it works · Films · For communities · [Book a demo]
HERO       eyebrow · H1 · 16:9 video placeholder
PROBLEM    one large serif statement
HOW        H2 · dark panel (Frank intro + 4 step cards) · tagline
FILMS      H2 · 3 portrait film placeholders
COMMUNITY  dark panel: eyebrow · H2 · 3 audiences · 3 chips · [Book a demo]
FOOTER     logo · "Backed by" + badge
```

### 3.1 Header
- Logo (`assets/myway-logo.png`, 28px tall).
- Nav: "How it works" → `#how`, "Films" → `#films`, "For communities" → `#communities`.
- Primary button "Book a demo" (ink) → `#communities`.
- Not sticky, and there's no mobile menu (it just wraps).

### 3.2 Hero
- Eyebrow: *AI creative companion for later life*
- H1: **Bridging generations through accessible technology.**
- Media: 16:9 placeholder with a play icon, labelled `[Video: The making of MyWay]`.
- No CTA and no subhead.

### 3.3 Problem statement
- *After retirement, many people lose their role, their audience and their voice, and a lifetime of memories goes untold.*
- Text only: no image and no person.

### 3.4 How it works (`#how`)
- H2: **From photos to a finished film.**
- Dark panel, left: eyebrow *Meet Frank* · H3 *Your AI creative companion.* · *Warm, voice-first and easy for everyone.*
- Dark panel, right: 4 stacked step cards, each with a small line illustration:
  1. **Pick photos** (scattered photo prints)
  2. **Talk to Frank** (tablet with a speech bubble and a voice waveform)
  3. **Photos come alive** (a photo with sparkles)
  4. **Watch the story** (two people and a heart)
- Tagline: *No editing. No typing. No prompting.* (berry)

### 3.5 Films (`#films`)
- H2: **Films made with MyWay.**
- 3 portrait (4:5) placeholders `[Sample film 1–3]`, each titled `[Film title]`.

### 3.6 For communities (`#communities`)
- Eyebrow: *For senior living communities* · H2: **Bring MyWay to your community.**
- 3 columns:
  - **Residents:** A meaningful creative experience.
  - **Staff:** A ready-to-run activity, supported from day one.
  - **Families:** Films that reach them, wherever they are.
- Chips: Studio installation · Training and support · Annual film plan
- CTA: "Book a demo" (rose) → `mailto:[CONTACT EMAIL]`

### 3.7 Footer
- Logo (22px) · "Backed by" + Israel Innovation Authority badge (`assets/innovation-authority-badge.png`, 64px).

---

## 4. Behaviour
- Static: no animation, no scroll effects, no interaction beyond anchor links.
- It's packaged as a self-unpacking JS bundle (it loads React and a runtime but doesn't use them for anything visible), so it **shows nothing without JavaScript**, which is bad for SEO and first paint.

---

## 5. Open placeholders and gaps
| Item | Status |
|---|---|
| Hero video "The making of MyWay" | placeholder |
| 3 sample films and titles | placeholder |
| Contact email for the demo CTA | `[CONTACT EMAIL]` |
| Real photos of residents, families, the studio | none |
| Testimonials, quotes, numbers or outcomes | none |
| Pricing, FAQ, about or team | none |
| Meta description, OG image, favicon | none |

---

## 6. What to carry over to the new build
These are notes for discussion, not decisions. The layout starts from a blank page.

1. **The story is already there but compressed.** The arc goes problem → companion → 4-step process → outcome (films) → offer. Each beat gets one line, which suits scrolltelling: give each beat its own "scene".
2. **The hero leads with an abstract claim** ("Bridging generations…") rather than with a person or a memory. The problem statement is the more emotional opening.
3. **The four steps are a natural pinned sequence:** one photo moving from a print → a conversation → coming alive → being watched by family.
4. **Frank is introduced but never shown.** There's no voice, face or sample dialogue.
5. **There's no proof:** no films, quotes or numbers yet. The films section is the payoff of the story and is currently empty.
6. **The buyer (communities) only appears at the end,** and the page never says who the reader is: the resident, a family member or a care-home manager.
7. **Only one CTA** (mailto), and there's no CTA in the hero.
8. **Technical:** build as plain, server-rendered HTML/CSS before adding scroll effects. Respect `prefers-reduced-motion` and make sure the whole story reads without animation.
