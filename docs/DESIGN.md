# Static Affairs — Design Specification

Status: reflects the owner-approved light petrol-blue direction and the design
review decisions. Prototype defaults and remaining visual decisions are listed
below for validation and owner review.

## 1. Purpose and scope

Static Affairs is the personal business brand of an independent freelance software
developer. Design for potential clients first: make the offering understandable,
show credible engineering work where available, and make contacting the developer
straightforward. The site should feel personal and technically accomplished, not
like a recruitment portfolio, a large agency or a generic AI product.

Read `docs/PRODUCT.md` for product requirements and `AGENTS.md` for engineering
rules. This document governs visual and interaction design; it does not prescribe
new dependencies, a new scaffold, a hosting provider or an implementation roadmap.
If a design proposal conflicts with a confirmed product requirement, surface the
conflict before changing either document.

## 2. Visual identity

- Light, precise, technical, understated, approachable and professional.
- Near-white backgrounds, dark readable text and a restrained petrol-blue accent.
- Establish hierarchy through typography, spacing, alignment and subtle borders.
- Prefer real engineering artifacts to decorative imagery: genuine screenshots,
  diagrams, code examples and demos where relevant and approved for publication.
- Use first-person singular where describing the developer or collaboration. Do
  not imply a team, agency, seniority, client history or outcomes not substantiated.
- Make the brand and independent developer identity easy to identify. Use a simple
  text wordmark until a final logo is approved; the punctuation and capitalization
  of the wordmark are not yet fixed.

Avoid default dark mode, navy/neon AI-startup aesthetics, purple-blue gradients,
glow effects, glassmorphism, generic 3D objects, excessive animation, gratuitous
badges, decorative bento grids, card-heavy layouts, lifestyle/editorial styling,
beige/olive/terracotta-dominant palettes and unmodified generic UI kit aesthetics.
Do not add visual novelty at the expense of clarity or performance.

## 3. Color system

Define these semantic tokens centrally in the existing Tailwind/CSS setup. Use
token names in components and keep the original palette values.

| Token | Value | Intended use |
| --- | --- | --- |
| `background` | `#F9FBFC` | Main page background |
| `foreground` | `#16232B` | Headings, body text, strong labels |
| `primary` | `#2F6F77` | Primary actions, links, focus accents |
| `primary-foreground` | `#FFFFFF` | Text on primary buttons |
| `primary-hover` | `#255E66` | Primary action hover |
| `surface-tint` | `#DCEAEC` | Highlighted sections and tinted feedback surfaces |
| `accent` | `#5C8599` | Illustrations, sufficiently contrasting non-text accents |
| `surface` | `#FFFFFF` | Project surfaces and overlays where appropriate |
| `surface-muted` | `#F1F6F7` | Quiet backgrounds and subtle grouping |
| `muted-foreground` | `#5C6B73` | Supporting text on light neutral surfaces |
| `border-subtle` | `#C9D7DB` | Decorative dividers and subtle surface boundaries |
| `border-muted` | `#869DA4` | More pronounced decorative dividers |
| `border-control` | Alias of `muted-foreground` (`#5C6B73`) | Functional boundaries for controls on light surfaces |
| `focus-ring` | Alias of `primary` (`#2F6F77`) | Offset keyboard focus indicator on light surfaces |
| `success` | `#16803D` | Positive feedback icon or accent, paired with a message |
| `destructive` | `#B42318` | Error feedback, with a text or icon cue |

### Contrast audit

Ratios below are calculated from the specified opaque sRGB hex values, not from
rendered UI. Compare unrounded ratios to the threshold. WCAG 2.2 AA requires at
least 4.5:1 for ordinary text, 3:1 for qualifying large text, and 3:1 for visual
information necessary to identify controls and their states where SC 1.4.11 applies.

| Pair | Ratio | Design rule |
| --- | ---: | --- |
| Foreground / background | 15.45:1 | Suitable for ordinary text |
| Foreground / surface-tint | 13.00:1 | Suitable for ordinary text, including feedback |
| White / primary | 5.74:1 | Suitable for primary button text |
| White / primary hover | 7.31:1 | Suitable for hovered primary button text |
| Primary / background | 5.53:1 | Suitable for ordinary link text |
| Primary / surface-tint | 4.65:1 | Suitable for ordinary link text at full opacity |
| Muted foreground / background | 5.32:1 | Suitable for supporting text |
| Muted foreground / surface-tint | 4.47:1 | Use foreground for ordinary text |
| Accent / background | 3.84:1 | Not suitable for ordinary text |
| Accent / white | 3.98:1 | Not suitable for ordinary text |
| Border-control / surface | 5.52:1 | Suitable for functional control boundaries |
| Border-control / surface-tint | 4.47:1 | Suitable for functional control boundaries |
| Border-muted / surface | 2.85:1 | Decorative only |
| Border-subtle / background | 1.42:1 | Decorative only |
| Success / surface-tint | 4.06:1 | Suitable for a status icon; use foreground for the message |
| Destructive / background | 6.33:1 | Suitable for ordinary text on this background |

- Pair primary buttons with `primary-foreground` in default, hover and pressed
  states. Use `primary-hover` for hover and preserve the applicable contrast in
  pressed states. Keep secondary controls and prose links readable against their
  actual surfaces in every enabled state. Inline prose links stay underlined.
- When a border, fill or icon is needed to identify a control or its state, it
  must reach at least 3:1 against the relevant adjacent colors. Use
  `border-control` for required outlines on light surfaces. Reserve
  `border-subtle` and `border-muted` for decoration.
- Indicate current, selected, expanded and error states with a visible cue beyond
  color and expose the state programmatically where applicable. When disabled
  controls are needed, expose their disabled state and keep explanatory text
  readable. Use regular `foreground` text for success messages on tinted
  surfaces, with an optional `success` icon. Pair error accents with clear text.
- Give keyboard focus an outline with a visible offset from the control edge.
  Require at least 3:1 against adjacent surfaces as a design rule. Use a
  contrasting gap or a two-color indicator on filled controls or mixed
  backgrounds where a single outline cannot meet that rule. Keep the indicator
  visible beyond clipping containers and sticky elements.
- Verify rendered pairings for default, hover, pressed, selected and focus
  states, including any opacity and overlays. Use `foreground` for ordinary
  supporting text on `surface-tint`.

References: [WCAG contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum),
[non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast).

## 4. Typography

Prefer Geist Sans for headings and body and Geist Mono for technical labels and
code in the first prototype. Use sensible fallback fonts. Prefer licensed local
font files for reproducible builds. Record each font’s source, version and license
when the files are added.

| Role | Desktop starting range | Mobile starting range | Notes |
| --- | --- | --- | --- |
| Hero H1 | 3.5–4.5 rem | 2.375–2.5 rem | Strong hierarchy, natural line wrapping |
| H2 | 2–2.5 rem | 1.75–2 rem | Section headings |
| H3 | 1.25–1.5 rem | 1.25–1.5 rem | Subsections and services |
| Body | 1–1.125 rem | 1–1.125 rem | Comfortable reading |
| Technical labels | 0.75–0.8125 rem | 0.75–0.8125 rem | Use sparingly for supporting information |

Use rem-based sizing and unitless line heights. Use these ranges as starting
points. Prefer line heights of 1.05–1.2 for headings and 1.5–1.7 for body text.
Limit long-form reading width to roughly 60–75 characters. Use weight and size
before color for hierarchy. Avoid
excessive uppercase, arbitrary tracking, forced line breaks or clipping translated
text. Check the actual German copy and user text enlargement.

## 5. Layout, spacing and surfaces

- Cap main content at 1200 px, measured inside the container and excluding its
  outer gutters.
- A 12-column desktop grid is optional. Use fewer columns or a single column
  where the content calls for it.
- Prefer outer gutters of 48–64 px on wide layouts and 20–24 px on narrow layouts
  where space permits. Start with section gaps of 96–120 px on wide layouts and
  56–72 px on narrow layouts.
- Use 4, 8, 12, 16, 24, 32, 48, 64, 96 and 120 px as preferred spacing defaults.
  Adjust for actual content and readability.
- Buttons: 6–8 px radius. Cards/surfaces: 8–12 px where a container is useful.
  Borders: generally 1 px. Shadows are reserved for functional elevation.
- Prefer flat sections, editorial alignment without lifestyle styling, and a
  limited number of surfaces. Do not put every paragraph or feature into a card.
- Avoid horizontal page scrolling, fixed-height text containers, and content
  that depends on a single screen size. Code and wide technical figures may use
  a contained scrolling area when necessary.

## 6. Homepage and navigation

Proposed order, consistent with the product spec; final order is still an owner
choice. Do not hard-code unapproved marketing copy or fabricate missing content.

| Section | Design intent |
| --- | --- |
| Navigation | Text wordmark, Services, conditional Work, About, Contact, EN/DE |
| Hero | One clear H1, concise business value, primary consultation CTA, secondary action |
| Services | Three equally weighted offerings, described in terms of client needs |
| Selected Work | Real project previews and case-study links, only when approved material exists |
| Engineering Approach | A concise, truthful description of collaboration and engineering quality |
| About | Personal and academic background supporting trust, not a hiring profile |
| Contact | Consultation and direct email; clear next step and honest availability |
| Footer | Professional links, contact and applicable legal/privacy pages |

### Navigation

Use a simple visible header, optionally sticky if it improves navigation. A sticky
header must not obscure focused content or anchor targets. Use normal links for
navigation, consistent active states and a clearly labeled locale switcher. Links
to homepage sections must work from subpages.

Use a nonmodal disclosure for mobile navigation by default. Give the toggle
button a localized accessible name and keep `aria-expanded` in sync with its
state. Enter and Space toggle the disclosure. On opening, focus stays on the
toggle and Tab moves through ordinary navigation links in document order.
Collapsed links are hidden and skipped by keyboard navigation. Escape closes
the disclosure and returns focus to the toggle when focus is inside it.
Activating a navigation link closes the disclosure and allows normal navigation
to the destination. Tab and Shift+Tab can leave the expanded disclosure freely.

### Hero and conversion

Explain who offers the service, what problems can be addressed, and how to start a
conversation. Use a single dominant action: booking an introductory consultation
when enabled, otherwise an email action requesting the consultation. The confirmed
consultation is free and 30 minutes. Example CTA: “Book an introductory call”; final
copy is open. If no approved work exists, use a secondary link to Services or About
rather than an empty portfolio link. Keep direct email available. No fake availability,
performance stats, client logos, portrait or social proof. A genuine portrait is
optional and requires owner approval.

### Contact

Provide visible, localized prompts for the visitor’s name, email address and a
short project description in English and German. Ask email users to include
all three in their message. When booking is enabled, verify that the
provider’s booking flow requests the same details in the visitor’s locale.

### Services and engineering approach

Use three equally weighted service groups, preferably a clean row/grid or flat
list with subtle separators. Explain business needs first, technical capabilities
second. Icons are optional and should be consistent and functional. The approach
section should describe actual working practices, not pretend a mature agency
process or promise outcomes without evidence.

## 7. Project and case-study design

Only render the Selected Work section, its links and project-related CTAs when
approved projects exist. No fabricated screens, results, metrics, clients or
project names. Clearly identify personal, academic, client or illustrative work
and the developer's own contribution. An illustrative concept must be labeled as
such and must not be used as evidence of client success.

A project preview may include an authentic screenshot or diagram, title, concise
problem/outcome summary, context, a small selection of technologies and applicable
case-study, source or demo links. Use a consistent layout and natural image aspect
ratios. Do not fill missing images with generic dashboard mockups. Case studies
should emphasize context, contribution, architecture, trade-offs, verification and
outcomes. Provide accessible text alternatives for technical graphics and permission
for any client material. Keep long technical prose readable and provide a clear
route back to work or contact.

## 8. Component and interaction conventions

These are visual conventions, not a mandate to build a component library upfront.
Extract reusable primitives when actual usage warrants them; reuse existing patterns.

| Element | Rules |
| --- | --- |
| Primary action | Solid primary background, white text, clear hover and focus |
| Secondary action | Quiet outline or text action; required boundaries meet contrast rules |
| Text link | Persistent underline in inline prose, including hover and focus |
| Section heading | Consistent spacing, semantic heading hierarchy; optional concise intro |
| Project preview | Real media, restrained borders, clear link target, no nested conflicting links |
| Icons | Consistent style, accessible name on icon-only controls; decorative icons hidden from AT |
| Feedback | Readable message with a cue beyond color and programmatic announcement when needed |
| Contact | Localized intake prompts, direct email, and an external booking link when enabled |

Prefer 44 × 44 CSS px interactive targets. Meet WCAG 2.2 AA Success Criterion
2.5.8, which calls for at least 24 × 24 CSS px unless an applicable exception,
such as sufficient target spacing or an inline link, applies. Use restrained
150–250 ms transitions only where helpful and respect `prefers-reduced-motion`.
Never hide essential content behind hover,
scroll-triggered animations or delayed effects. Avoid layout shifts caused by
interactive effects. Do not introduce animation libraries or UI dependencies solely
for visual novelty. Dark mode and AI assistant UI are out of MVP scope.

## 9. Responsive, localization and accessibility requirements

- Use shared layouts for English and German. Set the document language to the
  requested locale and localize page metadata, navigation, accessible labels
  and contact prompts.
- When a requested case-study translation is unavailable, retain the requested
  locale’s navigation and page controls. Display the original article with a
  visible notice in the requested locale identifying the article’s language.
  Set `lang` on the article to its original language, including when it differs
  from the document language.
- Let actual localized content determine responsive breakpoints. Check long
  English and German labels and paragraphs with natural wrapping and readable
  body text. Use 320, 390, 768, 1024, 1440 and 1920 CSS px as representative
  review widths, and inspect transitions between them where needed.
- Use semantic landmarks, descriptive headings, a skip link where appropriate,
  meaningful link names, suitable image alternatives and a logical focus order.
- Check keyboard navigation, visible focus, menu opening/closing, anchor offsets,
  zoom/text enlargement, reduced motion and representative screen-reader behavior.
- Target WCAG 2.2 AA; use automation and manual verification. Do not equate a
  perfect Lighthouse or automated score with conformance.
- Avoid unnecessary external embeds, tracking, heavy media and unnecessary client
  JavaScript. Use appropriately sized assets and reserve media dimensions. Follow
  the performance targets and release policy in `docs/PRODUCT.md`.

## 10. Design verification and acceptance

For each meaningful UI change, check affected routes and states in a running
browser. Record results and limitations. Use representative mobile and desktop
screenshots where useful. Before release, cover these journeys in browser tests
in both locales, with manual checks where needed.

| Journey | Observable acceptance criteria |
| --- | --- |
| Routing and orientation | Visiting `/` redirects to `/en`. Both homepages open directly and identify the developer, services and consultation next step in the selected locale. |
| Language switching | Switching locales preserves the current page when a translation exists. The destination has the correct document language, metadata, accessible labels and contact prompts. For an untranslated case study, the requested locale's navigation stays in place, its notice identifies the original language, and the original article has its own correct `lang`. |
| Navigation | Header and footer links reach their intended destinations. Section links from subpages land on the correct section of the localized homepage, with the target visible below any sticky header. |
| Mobile menu | The named toggle opens and closes via pointer, Enter and Space, and exposes the correct expanded state. Tab reaches only visible links in order and can leave the disclosure. Escape from inside closes it and restores focus. Activating a link closes it and reaches the intended destination. |
| Booking-enabled contact | On mobile and desktop, the primary CTA opens the approved flow for a free 30-minute consultation. The booking flow requests name, email and a short project description with localized prompts. Verify the flow end to end without creating an unintended appointment. Direct email still works and prompts for the same details in the page language. |
| Email-only contact | The consultation CTA and direct email link open an email to the approved address on mobile and desktop. The localized instructions request name, email and a short project description. Booking controls are absent. |
| Selected Work and project routes | With approved projects, previews lead to the corresponding case studies and visitors can return to Work or reach Contact. With zero approved projects, Selected Work and its related links and CTAs are absent. |

Verify accessibility on rendered pages and representative component states.

- At 320 CSS px, content reflows without lost information, lost functionality
  or horizontal page scrolling. Content that needs a two-dimensional layout,
  such as a wide technical diagram, may scroll within its own area.
- At 200% text resizing, content and controls remain readable and operable.
  Apply text-spacing overrides together and verify that nothing clips, overlaps
  or becomes unavailable. Set line height to 1.5 times the font size, paragraph
  spacing to 2 times the font size, letter spacing to 0.12 em and word spacing
  to 0.16 em.
- Use the keyboard to complete the relevant journeys and verify that each
  focused element has a visible, unobscured indicator. Check rendered contrast
  for focus, text and control-state cues, and verify pointer targets against
  the target-size rule. Check reduced motion and representative screen-reader
  behavior.

Run the existing lint, typecheck and build commands. Evaluate performance on a
production build and document material issues. Lighthouse 95+ remains an
optimization goal. The owner approves the visual result and release inputs.
Browser tooling selection is outside this specification.

[WCAG 2.2](https://www.w3.org/TR/WCAG22/).

## 11. Open design decisions

- Final wordmark wording and styling, logo, favicon, production font choice
  and exact type scale after review of the Geist prototype.
- Final homepage order, hero composition and English/German copy.
- Exact CTA wording, booking provider and integration details (product decisions).
- Real project inventory, visual assets, case-study content and portrait choice.
- Final token usage, spacing, component variants and content-driven breakpoints
  after prototype review on desktop and mobile.

The approved light petrol-blue direction and the avoidance rules are the baseline.
Do not use these open decisions as permission to invent business facts or introduce
unrequested features. Record owner decisions explicitly before treating proposals
as fixed requirements.

## 12. Reference material

The earlier owner brief identifies these visual/engineering references. They are
inspiration, not templates or an instruction to copy their current designs. Their
live sites were not reviewed in preparing this document.

- [Paco Coursey](https://paco.me/) — restraint and typography.
- [Emil Kowalski](https://emilkowal.ski/) — precise functional interactions.
- [Brittany Chiang](https://brittanychiang.com/) — clear project presentation.
- [Jared Tan](https://www.jared-makes-stuff.com/) — real technical work and demos.
- [Original palette preview](https://www.realtimecolors.com/?colors=16232b-f9fbfc-2f6f77-dceaec-5c8599&fonts=Inter-Inter).

Quality priority: credibility, engineering quality, usability, visual refinement,
then optional functionality.
