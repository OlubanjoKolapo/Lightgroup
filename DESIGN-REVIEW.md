# Light Group website concept: design review

A critique of every major decision in this redesign, checked against industry standards. Each item gives the decision, the standard it was judged against, the evidence, and a verdict:

- **Meets**: passes the standard.
- **Trade-off**: deliberate, with the cost noted.
- **Open**: still needs work or client input.

Measured on the production build (`npm run build && npm run preview`) with Playwright and Chromium on an Intel UHD 620 laptop GPU.

---

## 1. Concept and brand

| Decision | Standard / test | Evidence | Verdict |
|---|---|---|---|
| **One idea: "Bring every asset into the light" / "Mettez chaque actif en lumière."** It plays on the company name, and *mettre en lumière* is a natural French idiom, so both languages carry the pun. | Brand-strategy "swap test": put a competitor's logo on it and it should stop working. | A competitor named anything other than "Light" can't use the line. The idea also explains the product: unseen assets become visible. | Meets |
| **Signature visual (v3): a white architectural model of an oil field** with pumpjacks, wellheads, a pipe rack, tanks, a control cabin and a LoRa gateway mast. Everything physical is white, and blue is used only for the signal. | Nielsen Norman Group: decorative imagery should carry meaning. The 3D should explain something. | The scene *is* the product: sensors ping, packets arc to the gateway, data rises to the cloud, and coverage ripples across the ground. Visitors can click or tap the ground to send their own signal. (The Africa dot map still appears in the bento.) | Meets |
| **The logo's orbit runs through the system**: the signal rings in the hero, the ring around "light" in headlines, section markers, the cloud icon and the form's success mark. | A design system needs one motif that recurs consistently (Material and IBM Carbon both build on brand primitives). | The motif appears across 8+ components, always meaning "signal in motion". | Meets |
| **Logo redrawn as vector (SVG)** from the supplied 200 px JPEG. | Brand assets should be vector for retina and print (WCAG 1.4.5 also favours real text over images of text). | The redraw was compared side by side with the original and is close. The type is set in Hanken Grotesk Bold, the closest open match to the logo's Helvetica-style lettering. | **Open:** swap in the client's master vector logo before launch. |
| **Colour: white, ink and one blue** sampled from the logo (`#3A7EE4`). Green, amber and red are used **only** for status. | Status colours stay separate from brand colour (IBM Carbon, GOV.UK). Never rely on colour alone (WCAG 1.4.1). | Every status also has a text label ("Normal / Warning / Alarm") and a dot. Blue is never used to mean a status. | Meets |
| **Type (v3): Hanken Grotesk, one family throughout** (open licence, self-hosted, variable). Replaced Geist after client feedback that it felt "AI-ish" and robotic. | The fonts must fit the brand, cover French accents and have tabular figures for live numbers. | See "Typeface, third pass" below. Every live value uses `tabular-nums`. | Meets |

### Hero, second pass (after client feedback: "the hero could be better")

| Weakness in v1 | Change in v2 | Why it's better |
|---|---|---|
| The orbit ring was heavy, and its end dot floated loose at the screen edge | Ring is about 40% thinner and lies around the continent. The logo's dot now travels along it, trailing light. | The logo motif becomes a moving signal instead of a static ornament. |
| Arcs between sites read as stray hairlines | Replaced by light columns rising from each site, with data packets climbing them | Each column shows "this site reports upward to the cloud". |
| The map was flat: every dot the same grey, no depth | Steeper 3D tilt, dots fade with distance, a soft blue pool of light under the continent | Reads as a real object in space while staying white and clean. |
| The "light" idea was only in the headline | A beam of light periodically scans the continent and wakes the dots it crosses. The cursor works as a torch. | The headline is now literally shown. |
| Small labels scattered over the map | One glass card in a fixed top-right slot. It shows the featured site's reading, sparkline, status and signal quality, with a leader line to the site, and cycles every ~5 s. | One clear secondary focal point instead of several competing ones. Translated. Hidden on phones. |
| The interaction was undiscoverable (a tiny hint, bottom right) | An orbit-shaped custom cursor with the label "Click to send a signal" (touch devices keep the text hint) | People see what they can do the moment they hover. |
| The subtitle ran four lines | Two to three lines | Faster to scan. Keeps the CTA above the fold on a laptop. |
| Tablet (1024px) had the map over the text | Framing changes with screen width: map smaller and further right between 760 and 1360 px | No overlap at 1024, 1280 or 1440 (all checked). |

Re-measured after v2: desktop LCP 0.38 s, mobile (throttled) LCP 2.2 s, CLS ≤ 0.001, no console errors, reduced-motion and no-WebGL paths still pass.

### Hero, third pass (client: "the map could be better… the floating cards look AI, take them out")

**What competitors do.** Industrial IoT and oil-and-gas monitoring sites mostly lead with the real field: photos of wellheads, pipelines and pumpjacks, or a product render. Most are dark and busy, with stock imagery and dashboard screenshots. Floating glass "stat cards" over a visual are now a common template and read as generic. What builds trust in this sector is **the physical asset**, shown plainly.

**Direction chosen.** Keep the physical asset, and drop the darkness, stock photos and cards. The hero is now a calm **white presentation model** of an oil field, like an architect's maquette: two nodding pumpjacks (real kinematics, about 11 strokes a minute), wellheads, an elevated pipe rack, two storage tanks, a control cabin, and a guyed lattice mast carrying the LoRa gateway. It sits on a faint dot grid with soft shadows. Only the signal is blue.

| Weakness in v2 | Change in v3 | Why it's better |
|---|---|---|
| Africa map was abstract: it said "Africa", not "your assets" | A model of the customer's actual site | Passes the swap test for this sector *and* shows the product: sensor → LoRa → gateway → cloud |
| Floating glass card and leader line | **Removed.** No cards and no labels in the hero | Calmer and less templated. The only text in the hero is the headline block. |
| Custom orbit cursor | Removed; the native crosshair and a plain text hint remain | Less "effect", same discoverability |
| Many simultaneous effects (beam, columns, orbit, torch) | One rhythm: a sensor pings, its link draws, the packet arrives, coverage ripples. About every 2 s, in a shuffled order | Reads in one glance and feels unhurried |
| Static links would clutter | A dashed link appears only while its packet is in flight, then fades | Shows the topology without a permanent "network diagram" |
| No-WebGL fallback was a 2D redraw of the map | A real still of the same scene (47 KB desktop, 33 KB phone JPEG), loaded only when WebGL is missing | The fallback looks identical to the live version |

Checked at 1440, 1280 (FR), 1024 and 390 px: no overlap with the headline, the mast and guy wires stay in frame, and the phone layout places the model below the buttons. Measured: 61 fps on Intel UHD 620 (real GPU, canvas verified drawing), desktop LCP 0.24 s, throttled mobile LCP 1.8 s, CLS 0. No console errors in the live, reduced-motion (static frame, click still plays a signal) or no-WebGL paths.

### Typeface, third pass (client: "the font looks AI-ish… make it calm, secure, relaxed")

**Diagnosis.** Only part of the robotic feel came from Geist itself. The rest came from how it was set: weight 600 at −0.05em tracking (tight, "tech launch" display) and monospace on every small label.

**Process.** Twelve open-licence families were set in the real headline and paragraph and judged on four questions: is it calm, does it feel secure, is it relaxed, does it fit the logo?

| Round | Fonts | Outcome |
|---|---|---|
| 1 | Geist, Onest, Manrope, Mona Sans, Instrument Sans, Schibsted Grotesk, Funnel, Public Sans, Figtree, Hanken Grotesk, and others | Geist, Onest, Manrope, Mona Sans and Instrument Sans still read as "startup/AI". Schibsted and Funnel read as quirky; Public Sans as stiff and governmental. |
| 2 | Figtree vs Hanken Grotesk, set in the live site with calmer settings | Both are calm. Figtree is the most relaxed but rounder and close to consumer-app type. Hanken has the same grotesk build as the logo's lettering and feels steadier. |

**Pick: Hanken Grotesk.** It is calm, secure, relaxed when set at weight 500, and the closest match to the logo. The settings changed with it: display weight 600 → 500, tracking −0.052em → −0.03em, line height 0.95 → 1.0, and the statement at weight 400. Kickers, chips, hints and labels now use the sans. A monospace companion (DM Mono) was tried for codes and later removed (see "Status, buttons and type").

### Backgrounds (client: "too plain, add something light, nothing crazy")

One family of very low-contrast textures, each tied to the field idea and kept off text where possible:

| Where | Texture | Why it's there |
|---|---|---|
| Hero | Pale-blue light wash behind the model + topographic contour lines (8% ink, every fifth line 28% blue), faded with a radial mask | Reads as the survey terrain the field sits on; the blue wash is the "light" |
| Statement | True halftone (dot size, not just opacity, falls off from the corner), 8.5% | Gives the quiet text section a printed, editorial texture |
| Platform | 64 px drafting grid that fades in and out | "Engineering paper" behind the capability bento |
| Live demo | Soft blue light pool under the console | Lifts the console off the page |
| Approach | Mirrored contours | Its first step is literally "visit the site and map it" |
| Contact | Light wash over the existing faint Africa dot map | Bookends the hero |

The contours and halftone are generated by `npm run bg` (scripts/build-bg.mjs, seeded so they never change): 7 KB and 9 KB gzipped, loaded as CSS backgrounds. Checked: LCP is still the headline (desktop 0.4 s, throttled mobile 1.8 s), no horizontal scroll at 360–1440 px, and body text contrast is unchanged because every texture sits under 10% ink.

### Status, buttons and type (client: "the glowing dots and faded pills look AI")

| Before | After | Why |
|---|---|---|
| Pulsing blue dot inside every dark button; pulsing dots in the hero chip and "Simulated feed" | Removed | Decoration with no meaning. The button label and colour already carry the action. |
| Status as tinted pills with a coloured dot (green "All systems normal", red outlined "Trigger a leak") | An icon and plain words: green check (normal), amber outline triangle (warning), solid red triangle and red text (alarm). "Trigger a leak" is a normal dark button with a water-drop icon. | Follows high-performance control-room practice (ISA-101): the normal state stays quiet, and colour is kept for abnormal states, so an alarm stands out at once. Shape plus words means colour is never the only cue (WCAG 1.4.1). |
| Leak toast and diagram alert with red outline, pink fill and pulsing dot | White card, neutral border, red triangle icon and red title | Same system everywhere. |
| "Your team" card: alert text overflowed the card; chart rose while saying "pressure low" | Alert is icon, title and asset ID inside the card; the chart now drops through a dashed limit line to a red point; incoming link centred | Fits in English and French, and the chart now agrees with the message. |
| DM Mono for codes, map labels, ticker and diagram | One family (Hanken Grotesk) everywhere, with tabular figures where numbers update | Removes the last "terminal" note; one less font to download. |

## 2. Layout and composition

| Decision | Standard / test | Evidence | Verdict |
|---|---|---|---|
| Split hero: headline left, interactive field model right. | Each screen has one clear focal point (Gestalt; F-pattern reading). | Eye path: headline → model → buttons. The model is placed with the camera's view offset rather than by moving the model, so perspective stays correct. | Meets |
| Varied section rhythm: loud hero → quiet statement → pinned diagram → bento → tabs → console → spec grid → timeline. | Avoid the generic "hero, 3 icon cards, logo bar" template; alternate intense and quiet sections. | No two adjacent sections share a layout. The quiet statement deliberately follows the busiest screen. | Meets |
| Bento grid for the 5 capabilities, each tile with its own working visual (live sparklines, LoRa chirp, alert rule, exploded device). | A bento grid only earns its place if the tiles differ in kind and weight. | One dominant tile (IoT), and one dark tile as the single colour-inverted accent. | Meets |
| Interactive "control room" demo (simulated leak on an oil field). | Show, don't tell: interactive product demos usually beat static screenshots on B2B landing pages. | Fully working: select assets with the keyboard or pointer, trigger a leak, watch the alarm escalate, see the SMS and valve close, reset. Labelled "Simulation · illustrative data" next to it. | Meets |

## 3. Accessibility (WCAG 2.2 AA)

| Check | Standard | Result | Verdict |
|---|---|---|---|
| Body text contrast | 4.5:1 (1.4.3) | Ink 19.7:1 · secondary 10.4:1 · muted 5.9:1 (5.5:1 on grey) | Meets |
| Status text on tinted badges | 4.5:1 | OK 4.9 · Warning 5.4 · Alarm 5.8 | Meets |
| Brand blue `#3A7EE4` as text | 3:1 for large text | 3.97:1, used **only** for display-size words. Small blue text uses `#1D5FCF` (5.9:1). | Meets |
| Inactive steps in "How it works" | 3:1 | Raised from 1.8:1 to roughly 3:1 during this review | Meets (after fix) |
| Statement word-by-word reveal | WCAG doesn't cover scroll-revealed text, but unrevealed words sit at 16% opacity | Readable once scrolled. Shown fully with reduced motion. | Trade-off |
| Keyboard | 2.1.1, 2.4.7 | Skip link first, then logo, nav, language switch, buttons. Visible focus ring everywhere. The demo's map assets are focusable buttons with labels. Industry tabs follow the WAI-ARIA tabs pattern (arrow keys). | Meets |
| Reduced motion | 2.3.3 | Smooth scroll, idle motion, ripples and ticker are off. All text is shown fully. Tested. | Meets |
| No WebGL | Progressive enhancement | Shows a designed still map, not a blank space. Tested with WebGL disabled. | Meets |
| Smallest text | Industry rule of thumb ≥ 12px; this project's own bar is 13px | HTML text raised to ≥ 12.5px during this review. The demo's SVG labels scale with the map, so the map pans on phones instead of shrinking. | Mostly meets |
| Language | 3.1.1 / 3.1.2 | `<html lang>` updates on switch. Language is detected from the browser, `?lang=fr`, or a saved choice, and set before first paint (no flash). | Meets |
| Form | 3.3.1, 3.3.3 | Inline, translated errors linked with `aria-describedby` and `aria-invalid`. Focus moves to the first error, then to the success heading. | Meets |
| Screen-reader audit | | **Not done** with NVDA or VoiceOver. | **Open** |

## 4. Performance (Core Web Vitals)

| Metric | Google "good" threshold | Desktop | Mobile (4× CPU slowdown, ~1.6 Mbps, 150 ms latency) | Verdict |
|---|---|---|---|---|
| LCP | ≤ 2.5 s | 0.51 s | 1.91 s | Meets |
| CLS | ≤ 0.1 | 0.007 | 0 | Meets |
| FCP | ≤ 1.8 s | 0.32 s | 1.91 s | Borderline on slow mobile |
| Scrolling | 60 fps | 60 fps average; slowest 5% of frames ~17 ms (integrated GPU) | 60 fps average | Meets |

How it stays fast:
- The headline paints first. The 3D scene (Three.js, 134 KB gzipped) loads in a separate chunk, after the page is idle.
- The industries and demo code load only when you scroll near them (3 KB and 4 KB gzipped).
- Every animation loop pauses when off-screen or when the tab is hidden.
- Pixel ratio is capped (1.5 on phones).
- The Africa data is a 17 KB pre-computed grid, not a map library.

**Open:** the main bundle (81 KB gzipped) includes GSAP and Lenis. Splitting out SplitText, and preloading the Latin font file, would bring mobile FCP under 1.8 s.

## 5. Motion

| Decision | Standard | Verdict |
|---|---|---|
| One easing family (expo-out for reveals, eased in-out for the diagram packet). Durations 0.6–1.3 s for reveals, ≤ 0.35 s for hover. | Material / Apple HIG: short UI feedback, longer storytelling. | Meets |
| Reveals vary by content (line masks for headings, scale for tiles, clip for the panel, tilt for the console), not one fade-up everywhere. | Avoid uniform "everything fades up". | Meets |
| Lenis smooth scroll on desktop only. Native scroll on touch. Anchor links offset for the sticky header. | Don't take over scrolling on touch devices; respect reduced motion. | Meets |
| Hero pumpjacks and signals run continuously. | Movement over 5 s needs a pause control (WCAG 2.2.2) unless it's essential or decorative and stops off-screen. | **Trade-off:** it's decorative and stops when scrolled away or with reduced motion. A visible pause button would make it fully compliant. |

## 6. Content and truthfulness

- Every simulated number is labelled where it appears: "Simulated feed", "Illustrative reading", "Simulation · illustrative data", "Sites shown are illustrative".
- No invented clients, logos, testimonials or statistics. LoRa range is given as a typical industry figure ("2–15 km, terrain-dependent").
- **Claims to confirm with Light Group before launch:**
  - Their real sector focus (oil & gas comes from your brief, not their site).
  - Bilingual teams.
  - Solar/off-grid options.
  - LoRaWAN / open APIs.
  - Whether "EU868" is the right frequency plan for their region.
  - Real office, phone, email and LinkedIn link (none were available: lightgroup.co.com has a TLS certificate for a different host, and lightgroup.co belongs to an unrelated Australian hospitality group).
- The contact form says so when it can't send ("Prototype: messages are not sent yet").

## 7. Weakest points, ranked

1. **The logo is a redraw.** It needs the client's master file.
2. **Not tested on a real phone or in Safari or Firefox.** Only Chromium was checked, with phone emulation.
3. **No screen-reader pass.**
4. **The hero animation has no pause button** (WCAG 2.2.2 trade-off).
5. **The form has no back end** (it's a pitch prototype).
6. **No real photography.** Real site or team photos would add warmth and trust next to the technical visuals.
