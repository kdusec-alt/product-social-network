# UI design system

## Direction

Visual reference: user-provided Viva Engage and Linear examples. The intended language is quiet, product-centered, legible, and consistent rather than dense dashboard decoration. This candidate adds a small shared token layer and interaction states without replacing page structure or existing flows.

## Tokens

`classic/paleo.css` defines `--vp-brand`, `--vp-focus`, `--vp-surface`, `--vp-canvas`, `--vp-border`, `--vp-text`, `--vp-muted`, radius and spacing tokens. Dark theme overrides foreground/surface tokens. Existing component-specific CSS remains in place to protect known workflows.

## Shared behavior

- Use existing system/Noto Sans TC stack and existing 14–16 px typography; keep line-height at least 1.4 for headings and 1.5 body.
- Use consistent button/input styles already shared by existing selectors; keep clear disabled state.
- Keyboard focus gets a visible two-pixel outline; reduced-motion preference reduces animations.
- Existing resize handle remains, with keyboard focus styling; layout and page interactions are not recreated.
- Dark theme selectors remain explicit; check text contrast in each view before broadening any override.
- Meeting Mode 2.0 uses a responsive MRC-centered decision workspace with agenda, six-check summary, linked issues, action tracking, minutes and history; its theme selectors use the existing light/dark tokens and print mode hides controls.

## Validation status and boundaries

Automated tests cover browser script parsing and the server bundle, not visual rendering. No before/after browser screenshot comparison, full WCAG 2.2 AA audit, assistive-technology test, or exhaustive mobile/tablet review is claimed. IT/product UAT should capture the same views in light/dark, Traditional Chinese/English/Vietnamese, desktop/tablet/mobile before approving a wider design-token rollout.
