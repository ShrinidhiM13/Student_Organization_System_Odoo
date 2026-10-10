---
name: Campus Pulse Modern
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#414753'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#717785'
  outline-variant: '#c1c6d6'
  surface-tint: '#005db6'
  primary: '#005bb2'
  on-primary: '#ffffff'
  primary-container: '#0073df'
  on-primary-container: '#fefcff'
  inverse-primary: '#a9c7ff'
  secondary: '#485f83'
  on-secondary: '#ffffff'
  secondary-container: '#bdd6ff'
  on-secondary-container: '#455c80'
  tertiary: '#6341c9'
  on-tertiary: '#ffffff'
  tertiary-container: '#7c5ce4'
  on-tertiary-container: '#fffbff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d6e3ff'
  primary-fixed-dim: '#a9c7ff'
  on-primary-fixed: '#001b3d'
  on-primary-fixed-variant: '#00468b'
  secondary-fixed: '#d5e3ff'
  secondary-fixed-dim: '#afc8f1'
  on-secondary-fixed: '#001c3b'
  on-secondary-fixed-variant: '#2f486a'
  tertiary-fixed: '#e7deff'
  tertiary-fixed-dim: '#cdbdff'
  on-tertiary-fixed: '#1f005f'
  on-tertiary-fixed-variant: '#4d26b3'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  headline-display:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: '800'
    lineHeight: 48px
    letterSpacing: -0.03em
  headline-display-mobile:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '800'
    lineHeight: 34px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 22px
    fontWeight: '700'
    lineHeight: 28px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  title-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 22px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 18px
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.01em
  label-xs:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-desktop: 1.5rem
  margin: 1rem
  margin-desktop: 2rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
  space-2xl: 3rem
---

## Brand & Style

This design system targets higher education students, club presidents, campus event directors, and university administrators. The interface balances high-energy collegiate discovery with structured, institutional-grade administrative utility. The tone is optimistic, highly organized, accessible, and vibrant.

The aesthetic blends **Modern Corporate SaaS** with **Soft Modular Bento-style Surfaces**. High-contrast typography pairs with soft-tinted canvas backdrops (`#EAF4FF`), dedicated floating light navigation sidebars (`#F4F9FF`), crisp snow-white cards (`#FFFFFF`), and playful pastel indicator surfaces. Interactive elements feature subtle micro-borders, controlled ambient drop shadows, and friendly, generous corner radii that maintain an inviting yet deeply efficient digital environment.

## Colors

The color palette is built around an electric primary sky blue contrasted against an authoritative midnight navy, supported by rich lavender accents and tinted functional neutrals.

- **Primary Canvas (`#EAF4FF`):** Pale ice blue defining the main viewport background to reduce eye strain compared to pure white.
- **Surface Elevation 1 (`#F4F9FF`):** Sidebar panels, filter bars, and header background zones.
- **Surface Container Base (`#FFFFFF`):** High-contrast interactive cards, modals, dropdown panels, and authentication cards.
- **Surface Soft Blue (`#E8F3FF`):** Category tiles, feature callout boxes, and selected state chips.
- **Primary Brand (`#0879E8`):** High-visibility action buttons, active navigation states, link highlights, and key icons.
- **Deep Navy (`#102B4C`):** Hero headline elements, primary navigation typography, and major structural accents.
- **Purple & Lavender Accent (`#8060E8`, `#F3EEFF`):** Secondary discovery tags, featured event badges, AI/assistant badges, and special status chips.
- **Neutral Text Primary (`#111827`):** High legibility body text and headers.
- **Neutral Text Secondary (`#64748B`):** Metadata, helper text, breadcrumbs, and inactive icons.
- **Structural Outlines (`#E2E8F0`):** Soft 1px separation borders for cards, inputs, and tab segments.
- **Status Accents:** Success (`#16A34A`), Warning (`#F59E0B`), and Error (`#DC2626`).

## Typography

The typography scale utilizes **Inter** throughout every role to ensure maximum legibility across dense data tables, responsive form controls, and promotional headlines. 

- **Display & Headlines:** Headlines rely on tight letter tracking (`-0.02em` to `-0.03em`) and heavy weights (`700` to `800`) to create high-impact hero titles like "Unlock Your Campus!" where dual-color spans (`#102B4C` with `#0879E8`) command attention.
- **Body:** Standardized at `14px` (`body-md`) for dashboard listings, club descriptions, and tables, maintaining a calm `20px` line-height for balanced vertical scanning.
- **Labels & Micro-copy:** Labels use medium-to-semibold weights (`600`) in `11px` to `12px` to establish clear distinction for category tags, metric counters, pill buttons, and auth badge indicators.

## Layout & Spacing

The layout model is anchored by an app shell consisting of a fixed or collapsible left navigation rail (width: `256px` expanded, `72px` collapsed), a sticky top discovery bar with pill-shaped search inputs, and a multi-column fluid content area.

- **Grid Architecture:** 
  - **Desktop (>= 1280px):** 12-column layout, `1.5rem` (24px) gutters, and `2rem` outer padding.
  - **Tablet (768px - 1279px):** 8-column layout, `1rem` (16px) gutters, left navigation collapses to an off-canvas drawer or mini icon dock.
  - **Mobile (< 768px):** 4-column layout, `1rem` margins, with fixed bottom navigation bar replacing the sidebar.
- **Vertical Rhythm:** Components adhere to an 8pt base grid (`space-sm` = 8px, `space-md` = 16px, `space-lg` = 24px, `space-xl` = 32px), with micro-spacing scaled to 4px (`space-xs`). Section stacks maintain `space-xl` separation, while compact cards and list item groups utilize `space-md`.

## Elevation & Depth

Visual depth is achieved through layered tonal planes and diffused, soft drop shadows tinted with deep navy rather than neutral grey.

- **Layer 0 (Canvas):** `#EAF4FF` base plane.
- **Layer 1 (Panels & Sidebar):** `#F4F9FF` with a right border in `#E2E8F0`. No shadow required.
- **Layer 2 (Cards & Tiles):** Pure `#FFFFFF` surfaces paired with a crisp `1px solid #E2E8F0` border and a delicate shadow: `0px 2px 8px -2px rgba(16, 43, 76, 0.05), 0px 1px 3px 0px rgba(16, 43, 76, 0.03)`.
- **Layer 3 (Hover & Floating Elements):** Lifted state for interactive cards and secondary popovers: `0px 12px 24px -6px rgba(16, 43, 76, 0.08), 0px 4px 8px -2px rgba(16, 43, 76, 0.04)`.
- **Layer 4 (Modals & Split Auth Dialogs):** Central floating dialogs use a bold drop shadow over a semi-transparent slate scrim (`rgba(16, 43, 76, 0.4)`): `0px 24px 48px -12px rgba(16, 43, 76, 0.18), 0px 8px 16px -4px rgba(16, 43, 76, 0.08)`.

## Shapes

The design system incorporates a distinct, approachable, rounded aesthetic:
- **Base Components (`rounded-md` / 8px):** Input text fields, action buttons, table rows, and secondary navigation tab items.
- **Card Containers (`rounded-lg` / 16px):** Event cards, organization profiles, and dashboard widget enclosures.
- **Special Hero Cards & Modals (`rounded-xl` / 24px):** Split authentication cards, onboarding carousels, and category discovery blocks.
- **Pills (`rounded-full` / 9999px):** Search inputs, filter chips, social login buttons, status badges, and segmented toggles.

## Components

### Buttons
- **Primary:** High-fill `#0879E8` with `#FFFFFF` text, `height: 44px`, `border-radius: 8px` or `rounded-full` depending on context. Hover state uses `#0263C4`.
- **Secondary / Outline:** `#FFFFFF` background with `1px solid #E2E8F0`, `#111827` label, subtle hover tint to `#F4F9FF`.
- **Social Login Buttons:** Pill-style (`rounded-full`) or soft-corner (`rounded-md`), white background, `1px solid #E2E8F0`, left-aligned SVG brand icon, and centered `14px` bold neutral-800 text.
- **Post Action Button:** Sidebar action button with soft lavender-to-blue gradient border or gentle tinted background (`#F3EEFF`), featuring primary brand accents.

### Chips & Badges
- **Category Discovery Chips:** Rounded square or squircle cards (`rounded-xl`, `88px` x `96px`) with soft blue backdrops (`#E8F3FF`), centered 3D/flat icon, and `12px` bold titles underneath.
- **Status Tags:** Pill-shaped tags (`rounded-full`) with `12px` semibold labels.
  - *Tech/Leadership:* `#F3EEFF` background with `#8060E8` text.
  - *Registration Open:* `#DCFCE7` background with `#16A34A` text.
  - *Expiring / Priority:* `#FEF3C7` background with `#D97706` text.

### Inputs & Search Bars
- **Main Header Search:** Pill container (`rounded-full`), `#FFFFFF` or `#F4F9FF` background, `height: 42px`, `1px solid #E2E8F0`, left search icon in `#64748B`, placeholder in `14px` regular.
- **Form Controls:** Clean input fields with `1px solid #E2E8F0`, `#FFFFFF` interior, `rounded-md` (8px), padding `12px 14px`, transition to `border-color: #0879E8` and `box-shadow: 0 0 0 3px rgba(8, 121, 232, 0.15)` on focus.

### Cards
- **Event / Opportunity Cards:** Vertical cards with `rounded-lg` (16px), pure `#FFFFFF` background, subtle border `#E2E8F0`, and upper poster banner with aspect ratio `4:3` or `16:9`. Lower content block houses organization logo avatar, bold event title, date/location metadata with icons, and a full-width bottom CTA or registration tag.
- **Split Authentication Dialog:** Dual-pane floating card (`rounded-xl` / 24px) containing:
  1. *Left Promo Banner:* High-energy yellow or primary blue graphic panel showcasing student achievements, trophies, and community imagery.
  2. *Right Interactive Form:* Role selector segment (`I'm a Student` / `I'm an Organizer`), one-click SSO integrations (Google, Microsoft, LinkedIn), divider text, and clean OTP/password field groups.

### Segmented Controls & Tabs
- Dual toggle switch for role or category switching housed in a `#F4F9FF` track with `rounded-full` or `rounded-md`, where the active segment slides with `#FFFFFF` elevation and shadow `0 2px 4px rgba(16, 43, 76, 0.06)`.