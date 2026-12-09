# Portfolio Admin — design system

Generated from ui-ux-pro-max guidance for an internal CMS admin (messages + blog).

## Pattern

App shell: fixed sidebar + scrollable main. Dense, operational, not marketing.

## Style

Data-dense dashboard + flat/minimal Swiss influence.

- KPI cards in one row
- Lists and tables over decorative cards
- Tight spacing (8–16px rhythm)
- Semantic tokens only (`background`, `card`, `border`, `muted`, `link`, `accent`)
- Lucide icons only; no emoji icons

## Density & motion

- Density: high (dashboard)
- Motion: subtle (150–200ms color/opacity); respect `prefers-reduced-motion`

## Layout

- Sidebar ~240px desktop; drawer on mobile
- Page header: title + one primary action
- Content full width of shell (no 1000px marketing max-width)
- Hide public site nav and footer inside the admin shell

## Anti-patterns

- Marketing hero / large profile chrome in sidebar
- Duplicate quick-link grids that repeat the sidebar
- Mixing Quick Actions into KPI metrics
- Purple glow, glass blur, or decorative gradients
- Emoji as icons

## Copy

Use the humanizer skill: plain operational language, no staged openers or filler.
