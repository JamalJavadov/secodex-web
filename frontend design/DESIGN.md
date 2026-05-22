---
name: Secodex Tactical Atlas
colors:
  surface: '#121316'
  surface-dim: '#121316'
  surface-bright: '#38393c'
  surface-container-lowest: '#0d0e10'
  surface-container-low: '#1b1c1e'
  surface-container: '#1f2022'
  surface-container-high: '#292a2c'
  surface-container-highest: '#343537'
  on-surface: '#e3e2e5'
  on-surface-variant: '#bbcac6'
  inverse-surface: '#e3e2e5'
  inverse-on-surface: '#2f3033'
  outline: '#859490'
  outline-variant: '#3c4a47'
  surface-tint: '#42dccb'
  primary: '#5ff3e1'
  on-primary: '#003732'
  primary-container: '#39d6c5'
  on-primary-container: '#005951'
  inverse-primary: '#006a61'
  secondary: '#b9c3ff'
  on-secondary: '#00218c'
  secondary-container: '#023de5'
  on-secondary-container: '#bec7ff'
  tertiary: '#ffd4b0'
  on-tertiary: '#4b2800'
  tertiary-container: '#ffaf63'
  on-tertiary-container: '#764100'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#66f9e7'
  primary-fixed-dim: '#42dccb'
  on-primary-fixed: '#00201c'
  on-primary-fixed-variant: '#005049'
  secondary-fixed: '#dee1ff'
  secondary-fixed-dim: '#b9c3ff'
  on-secondary-fixed: '#001258'
  on-secondary-fixed-variant: '#0032c3'
  tertiary-fixed: '#ffdcc0'
  tertiary-fixed-dim: '#ffb875'
  on-tertiary-fixed: '#2d1600'
  on-tertiary-fixed-variant: '#6b3b00'
  background: '#121316'
  on-background: '#e3e2e5'
  surface-variant: '#343537'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '600'
    lineHeight: '1.1'
    letterSpacing: -0.04em
  headline-md:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '500'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-sm:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '500'
    lineHeight: '1.4'
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  mono-label:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.2'
    letterSpacing: 0.05em
  mono-data:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: '400'
    lineHeight: '1.4'
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.2'
spacing:
  unit: 4px
  gutter: 24px
  margin-edge: 40px
  section-gap: 64px
  container-max: 1600px
---

## Brand & Style

The design system is engineered to evoke the precision of a high-end architectural blueprint and the operational gravity of a global security command surface. It targets high-level security analysts and infrastructure architects who require clarity under pressure.

The aesthetic fuses **Minimalism** with **Technical Editorial** influences. It rejects the over-saturated "gamer" aesthetic of traditional cybersecurity tools in favor of a sophisticated, document-centric layout. Visual hierarchy is established through precise linework, asymmetric density, and a "Tactical Studio" atmosphere where the interface acts as a quiet, high-performance instrument rather than a distraction.

Key visual pillars:
- **The Atlas Perspective:** Wide-angle layouts with macro and micro data views.
- **Architectural Precision:** Visible grid intersections and hair-line strokes (0.5px to 1px).
- **Cartographic Depth:** Information is layered like a map, with topographical metadata surrounding primary focus areas.

## Colors

The palette is rooted in **Obsidian** and **Carbon** for dark mode, providing a deep, non-reflective base that mimics a specialized hardware monitor. In light mode, it transitions to a **Warm Ivory** and **Soft Stone** aesthetic, reminiscent of archival technical paper.

Accents are used with surgical restraint:
- **Oxidized Teal:** Primary action and "System Healthy" indicators.
- **Deep Cobalt:** Informational layers, focus states, and secondary telemetry.
- **Warm Copper:** Non-critical warnings, authentication states, and physical asset markers.
- **Controlled Risk Red:** Exclusive to active threats and destructive actions.

Text utilizes **Porcelain White** (Dark) and **Ink** (Light) for maximum legibility, while **Desaturated Steel** serves as the utility color for metadata and borders.

## Typography

This design system employs a dual-typeface strategy to separate narrative content from technical telemetry.

**Inter** is the primary driver for the interface. It should be used for headings and body copy with tight letter-spacing in display sizes to maintain a "locked-in" editorial feel.

**JetBrains Mono** is used for all "Instrumental" data. This includes coordinates, timestamps, code snippets, status labels, and button labels. The monospaced nature reinforces the feeling of a precision tool where every character occupies a fixed, predictable space. Use uppercase for `mono-label` roles to increase the structural feeling of the UI.

## Layout & Spacing

The layout philosophy is based on a **Precision Editorial Grid**. It utilizes a 12-column system on desktop, but emphasizes asymmetric compositions—for example, a narrow left-hand column for technical telemetry (3 columns) and a wide right-hand area for the "Atlas" canvas (9 columns).

- **Margins:** Generous outer margins (40px+) create a "letterboxed" cinematic effect.
- **Linework:** Use 1px borders to define regions rather than background color shifts alone.
- **Micro-spacing:** Built on a 4px base unit. Component internal padding should be consistent (e.g., 8px, 12px, 16px).
- **Responsive Flow:** On mobile, columns stack vertically, and the technical telemetry strips convert into collapsible "Drawer" modules to preserve canvas space.

## Elevation & Depth

Depth in this design system is achieved through **Tonal Layering** and **Structural Outlines**, avoiding traditional soft shadows.

1.  **Floor:** The `bg_base` serves as the infinite void/paper.
2.  **Panels:** The `bg_surface` creates primary work areas, separated by 1px borders in `bg_panel` color or a low-opacity accent color.
3.  **Floating Instruments:** Modals and tooltips use a slight `backdrop-filter: blur(12px)` to suggest they are high-precision glass overlays hovering above the data.
4.  **Active Focus:** Instead of shadows, use an "Inner Glow" or a high-contrast border in `accent_teal` to show elevation and focus.

## Shapes

The shape language is strictly **Sharp (0px)**. 

To maintain the architectural blueprint aesthetic, all buttons, input fields, cards, and panels must have 90-degree corners. This reinforces the "engineered" and "technical" nature of the product. The only exceptions are circular indicators for status lamps or specific data visualization nodes (like map markers).

## Components

### Buttons
- **Primary:** Solid `accent_teal` with `neutral_dark` text. Sharp corners.
- **Ghost/Technical:** Transparent background, 1px `text_secondary` border, `mono-label` typography.
- **State Change:** Use a "scanning" animation or a slight flicker on hover to mimic hardware engagement.

### Precision Input Fields
- Underlined style or full 1px border.
- Floating `mono-label` top-left.
- Right-aligned metadata (e.g., character count or data type) in `mono-data` typography.

### Technical Atlas Modules (Cards)
- No shadows. Use a 1px border. 
- Header features a "Coordinate" or "Serial Number" in the top right corner.
- Backgrounds can use a very subtle dot-matrix pattern or grid-line overlay.

### Layered Document Previews
- Use `backdrop-filter` on overlapping document panes.
- Headers should look like file tabs with `mono-label` text.

### Status Indicators
- **Healthy:** Teal pulse (small dot).
- **Alert:** Copper steady glow.
- **Breach:** Red rapid flash.
- Always accompany colors with a text label (e.g., `[ STATUS: NOMINAL ]`) for accessibility and technical feel.