---
name: "Quiz Studio — Cute Cartoon Minimal"
description: "A cheerful, ultra-simple cartoon study notebook built on warm cream paper, rounded typography, clean 2px dark-ink outlines, and accessible Light/Dark study modes."
---

## Overview

**Quiz Studio** adopts a friendly, simple cartoon-notebook aesthetic: warm cream surfaces, rounded bubbly display headings, clean 2px dark-ink outlines, cute bird mascot accents, and tactile pill buttons with a subtle flat bottom edge. Everything stays minimal and uncluttered so daily studying on Windows and Android remains fast, comfortable, and focused.

Default mode is **Light Mode** (`#FBF9F3` warm cream paper ground), paired with a high-contrast **Dark Mode** (`#131411`) for comfortable evening study.

## Colors

A cheerful, high-contrast cartoon palette: warm cream paper (`#FBF9F3`), crisp charcoal ink (`#1B1C19`), bright sky-cobalt primary (`#0047AF` / `#1D5FD6`), and soft sky-blue containers (`#DCE4FF`) paired with mint, amber, and coral status accents. Never use color alone to convey answer correctness or sync state—always pair color with an icon and text label.

```yaml
colors:
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  light:
    primary: "#0047AF"
    on-primary: "#FFFFFF"
    primary-container: "#1D5FD6"
    on-primary-container: "#FFFFFF"
    secondary: "#4C5D8B"
    on-secondary: "#FFFFFF"
    secondary-container: "#DCE4FF"
    on-secondary-container: "#1B1C19"
    tertiary: "#883400"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#AF4500"
    on-tertiary-container: "#FFFFFF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FBF9F3"
    on-background: "#1B1C19"
    surface: "#FBF9F3"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F5F3EE"
    surface-container: "#F0EEE8"
    surface-container-high: "#EAE8E2"
    surface-container-highest: "#E4E2DD"
    on-surface: "#1B1C19"
    surface-variant: "#DFE2F2"
    on-surface-variant: "#424654"
    outline: "#1B1C19"
    outline-variant: "#C3C6D6"
    inverse-surface: "#30312D"
    inverse-on-surface: "#F2F1EB"
  dark:
    primary: "#B1C5FF"
    on-primary: "#002C72"
    primary-container: "#1D5FD6"
    on-primary-container: "#FFFFFF"
    secondary: "#B4C5FA"
    on-secondary: "#1C2F5A"
    secondary-container: "#344572"
    on-secondary-container: "#FFFFFF"
    tertiary: "#FFB695"
    on-tertiary: "#571F00"
    tertiary-container: "#AF4500"
    on-tertiary-container: "#FFFFFF"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    success: "#86EFAC"
    on-success: "#052E16"
    success-container: "#14532D"
    on-success-container: "#DCFCE7"
    warning: "#FCD34D"
    on-warning: "#451A03"
    warning-container: "#78350F"
    on-warning-container: "#FEF3C7"
    background: "#131411"
    on-background: "#E4E2DD"
    surface: "#131411"
    surface-container-lowest: "#0E0F0B"
    surface-container-low: "#1B1C19"
    surface-container: "#1F201C"
    surface-container-high: "#2A2A27"
    surface-container-highest: "#343531"
    on-surface: "#E4E2DD"
    surface-variant: "#424654"
    on-surface-variant: "#C3C6D6"
    outline: "#8D909F"
    outline-variant: "#424654"
    inverse-surface: "#E4E2DD"
    inverse-on-surface: "#30312D"
```

## Typography

Friendly rounded typography with full Vietnamese diacritic support: **Baloo 2** brings soft cartoon charm to screen titles and prompts, **Nunito** keeps body copy and quiz options super legible, and **Source Code Pro** anchors counters and `.md` labels.

```yaml
typography:
  display-lg:
    fontFamily: "Baloo 2"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.25px
  display-lg-mobile:
    fontFamily: "Baloo 2"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Baloo 2"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Baloo 2"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Nunito"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Nunito"
    fontSize: 15px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Nunito"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Nunito"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Nunito"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Nunito"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

A **Fluid Grid** on mobile (`390px`, `16px` page padding) expanding to a **Split-Pane Workspace** on desktop (`1280px`, `max-w-7xl`). Generous spacing keeps the cartoon cards airy and simple.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 16px
```

## Elevation & Depth

Clean **2px dark-ink outlines** (`border-2 border-light-outline`) with a flat **bottom-edge cartoon press** (`border-b-4`) on interactive cards and buttons. No blurry drop shadows, no gradients, and no clutter.

## Shapes

Soft, friendly rounded corners everywhere: `8px` (`sm`) on small badges and inputs, `16px` (`DEFAULT`) on cards and containers, `20px` (`md`) on feature panels, and `9999px` (`full`) on buttons and chips.

```yaml
rounded:
  none: 0px
  sm: 8px
  DEFAULT: 16px
  md: 20px
  full: 9999px
```

## Motion & Micro-interaction

Snappy, tactile `120ms` press feedback (`active:translate-y-0.5`) so buttons feel like physical cartoon tiles.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, encouraging, and simple. Natural Vietnamese copy; avoid jargon or admin-dashboard clutter.
- **Capitalisation:** Sentence case across all Vietnamese UI labels.
- **Numbers:** Use `tabular-nums` for counters (`1/3`), percentages (`82%`), and counts (`480`).
- **Local vs. Synced clarity:** Always distinguish local device state (`Lưu trên máy`, `Hồ sơ khách`) from synced state (`Đã đồng bộ Drive`, `N thay đổi chờ gửi`).
- **Accessibility & Input:** Never rely on color alone for answers or states (always pair with icons and text labels). Provide clear keyboard focus rings (`focus-visible:outline-2 focus-visible:outline-offset-2`) on Windows and `>= 48px` touch targets on Android/Tablet.

## Components

- `components/button.html`
- `components/card.html`
- `components/chip.html`
- `components/tabs.html`
