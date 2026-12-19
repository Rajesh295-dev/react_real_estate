# ReactEstate Design System — DF-01

Status: foundation candidate; visual rollout and acceptance pending.

## 1. Visual theme
Original, calm, professional real-estate marketplace. Airbnb inspires image-led discovery and Zillow inspires structured property facts. Do not reproduce their branding, layouts pixel-for-pixel, proprietary fonts or assets. Use the ReactEstate name and teal/slate identity.

## 2. Color roles
| Role | Value |
|---|---|
| Primary | #0F766E |
| Primary hover | #115E59 |
| Text | #0F172A |
| Secondary text | #64748B |
| Canvas | #F8FAFC |
| Surface | #FFFFFF |
| Decorative border | #E2E8F0 |
| Control border | #64748B |
| Error | #B91C1C |
| Focus | #0F766E |

Use white text on primary actions. Decorative borders are not sufficient for identifying controls. Verify contrast in context; never convey status by color alone.

## 3. Typography
Use Inter if already locally available, otherwise system sans-serif. No external font requests. Body 16px/1.5, secondary 14px/1.5, labels 14px/1.4 medium, headings 24–40px with responsive sizing and 1.2 line height. Use tabular numerals for prices. Do not truncate essential facts.

## 4. Components
Primary actions: teal, white text, 10px radius, minimum 44px target. Secondary actions: white surface, slate text, visible control border. Icon buttons need accessible names and visible focus. Property cards: 4:3 image, price, title, location, verified facts, explicit saved state. Detail: gallery, price and facts first, description and amenities next. Missing data must be labeled unavailable, not invented. Search filters have persistent labels, URL-compatible state and explicit reset. Maps need a usable list alternative. Forms have labels, inline errors and pending states. Messaging preserves selection and distinguishes pending, failed and delivered only when supported by evidence.

## 5. Layout
Use 4, 8, 12, 16, 24, 32, 48, 64px spacing. Max content width 1440px; gutters 16px mobile, 24px tablet, 32px desktop. Search results use list/map split only when space permits. Avoid horizontal overflow and nested scrolling traps.

## 6. Elevation
Use borders for ordinary surfaces, subtle shadows for cards and stronger shadows for overlays. Radius 10px controls, 16px cards. Avoid decorative gradients and excessive animation.

## 7. Guardrails
Preserve API contracts, authorization, session fencing and transactional semantics. No fake listing facts, inert controls, remote placeholder images, unapproved dependencies or tracking. Provide loading, empty, error, pending and unknown states. Use semantic HTML, keyboard navigation, visible focus and reduced-motion support. WCAG 2.2 AA is a target, not a certification.

## 8. Responsive behavior
Validate 375, 768 and 1440px plus 320px reflow. Below 768px use single-column discovery and explicit map/list toggle. At 768–1023px use flexible grids; from 1024px allow split view when content fits. Preserve access to filters, navigation and actions at every width.

## 9. Agent guide
Read the constitution, active spec, plan, tasks and this document before frontend work. Import tokens using Sass @use; avoid duplicated literal design values. Keep functional reliability changes separate from visual rollout. Report deviations and test evidence; do not claim acceptance from compilation alone.
