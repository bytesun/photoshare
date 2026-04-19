# Design Brief: PhotoShare

**Aesthetic:** Dark editorial luxury. Warm charcoal depth + amber gold accents. Magazine-inspired grid composition.

| **Dimension** | **Direction** |
|:---|:---|
| **Tone** | Refined, editorial, gallery-like. Thoughtful whitespace. Understated luxury. |
| **Differentiation** | Album-first navigation alongside photo feed. Shareable public album links. Grid-based masonry layout. |
| **Primary Use** | Photo sharing + curation via albums. Browse feed, create albums, share collections. |

## Palette (OKLCH)

| **Token** | **L** | **C** | **H** | **Usage** |
|:---|:---|:---|:---|:---|
| `background` | 0.12 | 0.005 | 250 | Page background, deep charcoal |
| `foreground` | 0.96 | 0.008 | 80 | Body text, highest contrast |
| `card` | 0.16 | 0.007 | 250 | Photo/album cards, slight elevation |
| `primary` | 0.78 | 0.14 | 80 | Amber accent, CTA buttons, album count badge |
| `secondary` | 0.22 | 0.008 | 250 | Secondary surfaces, rarely used |
| `muted` | 0.2 | 0.007 | 250 | Inactive pills, secondary content |
| `accent` | 0.78 | 0.14 | 80 | Active album filter, highlights |
| `destructive` | 0.58 | 0.22 | 25 | Delete/remove actions (red) |

## Typography

| **Role** | **Font** | **Usage** |
|:---|:---|:---|
| **Display** | Playfair Display (Serif) | Album titles, page headers, hero text. Size: 24px–32px. Weight: 600–800. |
| **Body** | Figtree (Sans-serif) | Photo captions, descriptions, metadata. Size: 12px–16px. Weight: 400–600. |
| **Mono** | System fallback | Code/debug only (not in MVP). |

## Elevation & Depth

- **Card shadow:** `shadow-photo` (0 4px 24px rgba(0,0,0,0.4)) on hover
- **No gradients.** Depth via layered surfaces, borders, negative space.
- **Album badge:** `bg-background/80 backdrop-blur-sm` for semi-transparency over image

## Structural Zones

| **Zone** | **Treatment** |
|:---|:---|
| **Header/Nav** | `bg-card border-b` — elevated card with bottom divider |
| **Main content** | `bg-background` — deep charcoal base |
| **Album cards** | `bg-card rounded-lg border-border` — layered cards with subtle border |
| **Photo grid** | Masonry columns; `photo-grid` utility for responsive layout |
| **Footer** | `bg-card border-t` — optional, mirrors header treatment |

## Spacing & Rhythm

- **Default gap:** 1rem (16px) between grid items, card content
- **Dense sections:** 0.5rem for tight grouping (e.g., album metadata)
- **Breathing room:** 2rem+ for section separators, hero areas
- **Padding:** Cards 1rem (16px), sections 2rem (32px)

## Component Patterns

| **Component** | **Classes** |
|:---|:---|
| **Album card** | `.album-card` + `.album-card-thumbnail` + `.album-card-count` + `.album-card-content` + `.album-card-title` |
| **Album filter pill** | `.album-filter-pill` (inactive), `.album-filter-pill.active` (when selected) |
| **Album header** | `.album-header` (page-level), `.album-header-title`, `.album-header-actions` |
| **Photo/album grid** | `.photo-grid` / `.album-grid` + `.photo-grid-item` / `.album-grid-item` for masonry layout |

## Motion

- **Transitions:** All interactive elements `transition-all duration-200` (0.2s cubic-bezier)
- **Hover states:** Cards lift via `shadow-photo` on hover; filter pills change `bg` + `text` color
- **No animations:** Reserved for future feature (e.g., load/share interactions)

## Constraints

- **No full-page gradients.** Layered surfaces only.
- **No rainbow palettes.** Warm charcoal + amber gold only. Reds for destructive actions.
- **Typography pairs only.** Playfair Display + Figtree. No system fonts for display.
- **AA+ contrast enforced.** All text meets WCAG AA minimum on both backgrounds.

## Signature Detail

**Semi-transparent album badge** over thumbnail images. `bg-background/80 backdrop-blur-sm` creates a magazine-style overlay indicating photo count without blocking the image preview. Reinforces the editorial aesthetic and album-first navigation.
