# Design System — Mẻ Bánh

> Source of truth: the approved design in `code/frontend/src` (template "Clay", motion "lively").
> Every value below is extracted from it. Changing a value here without
> changing the approved design is a defect.
>
> Colours are named by their token. Their values live in `code/frontend/src/theme.css`; hex values below are what they read today. The owner may re-tint the four palette colours (`--ground`, `--surface`, `--ink`, `--accent`, with `--ink-soft` and `--accent-ink` following) and edit words (`src/content.json`, quoted here by key) in the Studio; the roles do not change. Contrast ratios are computed for today's values and must be re-checked if the owner re-tints.

Last updated: 2026-12-13

## 1. Foundations

### 1.1 Color

Tailwind names each token through `@theme inline` in `src/index.css`: `bg-ground`, `bg-surface`, `text-ink`, `text-ink-soft`, `bg-accent`, `text-accent-ink`, `border-line`, `border-field`, `bg-danger`, `bg-wash`. No raw hex, no arbitrary colour classes, no palette colours from outside the theme.

| Token (utility) | Value today | Used for |
|---|---|---|
| `--ground` (`bg-ground`) | `#FFFFFF` | Page background, drawer and menu panels, review cards |
| `--surface` (`bg-surface`) | `#EBE2D9` | Cream: quiet button of a pair, category chip, cart-count badge, selected payment option, dropdown panel |
| `--ink` (`text-ink`) | `#33271B` | Body and heading text, selected size chip fill |
| `--ink-soft` (`text-ink-soft`) | `#6E5E4C` | Secondary text, captions, placeholders, disabled text |
| `--accent` (`bg-accent`) | `#815F3A` | Warm brown: primary buttons, call dock button, progress fill, focus ring colour |
| `--accent-ink` (`text-accent-ink`) | `#FFF4E0` | Text on `--accent` |
| `--accent-soft` | `#EDE2D2` | Tint band behind the reviews |
| `--line` (`border-line`) | `rgba(51,39,27,0.14)` | Hairline dividers and card borders; meant to be nearly invisible |
| `--field-line` (`border-field`) | `rgba(51,39,27,0.45)` | Edge of a form field, option box, white button |
| `--wash` | 6% `--ink` mixed into `--surface` | Hover/selected fill in the management area |
| `--danger` (`bg-danger`) | `#B42318` | Destructive actions and failed fields only; not a palette colour |
| `--danger-ink` | `#FFFFFF` | Text on `--danger` |
| `--product-ground` | `#F1F1EF` | Tile behind a product picture until it loads |
| `--product-ground-ink` | `#6E5E4C` | Caption on that tile |
| `--picture-ground` / `--picture-ink` | `--surface` / `--ink-soft` | Placeholder block where a photograph is missing |
| `--on-photo` | `#FAEAD3` | Cream text laid on a photograph (hero, PageBand, header over the hero) |
| `--photo-deep` | `#56412E` | Band colour with no photograph; tint over photos |
| `--scrim` | `rgba(40,28,18,0.62)` | Foot gradient under text on photographs; text-shadow |
| `--pill-dark` / `--pill-light` | `#352818` / `#FFFFFF` | Dark and white buttons sitting on a photograph |

**Management-area scope.** `[data-dashboard]` (set by `DashboardLayout`) re-points the same token names to one fixed, neutral application palette and is not editable per brand: `--ground #F8FAFC`, `--surface #FFFFFF`, `--ink #0F172A`, `--ink-soft #64748B`, `--accent #2563EB`, `--accent-ink #FFFFFF`, `--line #E2E8F0`, `--field-line #CBD5E1`, `--danger #DC2626`, `--wash #F1F5F9`, radius 6px / 4px. Typeface is unchanged. It is a scope on one area, not a second theme: there is no dark mode (`color-scheme: light`).

#### Contrast audit

Ratios computed from today's values (WCAG relative luminance). Body ≥ 4.5:1, large text ≥ 3:1, UI borders ≥ 3:1.

| Foreground | Background | Ratio | Passes |
|---|---|---|---|
| `--ink` | `--ground` | 14.5:1 | AA |
| `--ink` | `--surface` | 11.3:1 | AA |
| `--ink-soft` | `--ground` | 6.2:1 | AA |
| `--ink-soft` | `--surface` | 4.9:1 | AA |
| `--accent-ink` | `--accent` | 5.3:1 | AA |
| `--accent` | `--ground` (link/icon colour) | 5.8:1 | AA |
| `--accent` | `--surface` | 4.5:1 | AA (borderline) |
| `--ground` | `--ink` (selected size chip, "Coming soon" label) | 14.5:1 | AA |
| `--danger-ink` | `--danger` | 6.6:1 | AA |
| `--field-line` over `--ground` (field edge, ≈ `#A39E98`) | `--ground` | ≈ 2.7:1 | FAIL for 3:1 UI border — see Known deviations |
| `--on-photo` over `--scrim`/`--photo-deep` | photograph | depends on the photograph; scrim and 30% `--photo-deep` tint are the only guarantee | Not measurable statically |
| Management `--accent-ink` | Management `--accent` | 5.2:1 | AA |

### 1.2 Spacing

Base unit 4px. Tailwind's spacing scale is this scale (`p-4` = `--space-4`).

| Token | Value |
|---|---|
| `--space-1` | `4px` |
| `--space-2` | `8px` |
| `--space-3` | `12px` |
| `--space-4` | `16px` |
| `--space-6` | `24px` |
| `--space-8` | `32px` |
| `--space-12` | `48px` |
| `--space-16` | `64px` |

Page chrome: `--gutter` `clamp(20px, 5.5vw, 72px)` (side padding of every page); `--header-h` `72px`; `--dock-space` `88px + safe-area inset` (bottom padding below 1024px while ContactDock shows).

### 1.3 Typography

- Headings: `--font-display` = "Fraunces" (soft serif), fallback `system-ui, sans-serif`. Used for h1–h3, the site name, and the mobile menu links.
- Body: `--font-body` = "Inter", fallback `sans-serif`. Body is 17px / 1.6, antialiased.
- Mono: none used.

| Token / use | Size | Line height | Weight | Used for |
|---|---|---|---|---|
| `--size-h1` | `clamp(2.75rem, 3.9vw, 3.5rem)` (44–56px) | 1.04 | 600 | Page and hero h1 |
| `--size-h2` | `clamp(1.75rem, 2.8vw, 2.5rem)` (28–40px) | 1.04 | 600 | Section h2 |
| h3 | per component (Tailwind size) | 1.04 | 600 | Card and block titles |
| Site name | `text-2xl` (24px) | — | 600 | Header logotype, display face |
| Price on a card | `text-xl` (20px), tabular numerals | — | 600 | Product card price |
| Card name | `0.9375rem` (15px) | — | 500 | Product name |
| Body | 17px | 1.6 | 400 | Running text |
| Small | `text-sm` (14px) | — | 400–500 | Buttons, nav links, field text |
| Caption | `text-xs` (12px) | `leading-relaxed` | 400 | Card blurb, review meta, stepper labels |
| Chip | `0.6875rem` (11px) | — | 400 | Category chip on a card |
| Eyebrow label | `text-xs`, uppercase, `tracking-wider` | — | 400 | Variant picker legend |

| Token | Value | Used for |
|---|---|---|
| `--weight-display` | `600` | h1–h3 |
| `--tracking-display` | `-0.02em` | h1–h3 |
| Body weight | `400` | Running text |
| Medium weight | `500` (`font-medium`) | Buttons, labels, card names |

Headings are set in the base layer with `text-wrap: balance` and `overflow-wrap: anywhere`. Heading levels are used in order. Numbers (prices, counts, dates) use `tabular-nums`.

### 1.4 Radius, border, shadow, motion

| Token | Value | Used for |
|---|---|---|
| `--radius` | `12px` (6px in management) | Large surfaces |
| `--radius-sm` | `8px` (4px in management) | Buttons, inputs, search field |
| `--radius-pill` | `999px` | Chips, badges, round icon buttons, dock buttons, progress segments |
| Utility `rounded` | Tailwind default | Quantity stepper, size chips, review card, page band |
| Border | `1px`, `--line` for dividers, `--field-line` for controls | |
| `--shadow-sm` | `0 1px 2px rgba(27,25,23,.06)` | Resting surfaces (management) |
| `--shadow-md` | `0 8px 24px -12px rgba(27,25,23,.25)` | Search panel on desktop |
| Floating layers | Tailwind `shadow-lg` / `shadow-xl` | Dock buttons, dropdown, dialog, cart drawer |
| `--duration-fast` | `120ms` | Hover, focus |
| `--duration-base` | `220ms` | Panel open/close |
| `--ease-out` | `cubic-bezier(0.2, 0.7, 0.2, 1)` | Transitions |

Motion level is "lively" (`<html data-motion>`): a product picture scales to 1.05 over 0.6s on card hover, and a second picture, when a product has one, cross-fades in over 0.35s. Reduced motion removes movement and keeps the state change.

### 1.5 Layout and breakpoints

Tailwind 4 default breakpoints; the design switches mostly at `lg`.

| Name | Min width | Behaviour |
|---|---|---|
| `sm` | 640px | Step labels grow to `text-sm` |
| `md` | 768px | Management sidebar appears |
| `lg` | 1024px | Header shows full nav and account icon, hamburger and ContactDock hide, dock padding removed |
| `xl` | 1280px | No distinct rule |

Container: `max-w-page` = `--page` 1424px, centred, side padding `--gutter`. Product cards are container-query based: below 13rem the Add / Buy pair stacks, above it they sit side by side.

Z-index layers actually used:

| Layer | Value |
|---|---|
| Base | `0` |
| Management header, sidebar rail | `10` |
| Site header, select dropdown | `20` |
| Dialogs, sheets, cart drawer + overlay, ContactDock, motion progress bar | `50` |
| Search panel, mobile menu panel (sit under the header, over the page) | `60` |

## 2. Components

Only states visible in the approved code are listed. Where the code gives a control no focus or hover style, the browser default applies and that is recorded under Known deviations rather than documented as a state.

### 2.1 Button pair (ProductCard actions: `home.add`, `home.buy`)

**Purpose** — Put a product in the cart (cream) or buy it now (brown, goes to `/checkout`). Not for navigation.

**Anatomy** — `[cream "Add"] [brown "Buy"]`, side by side, stacked when the card is narrower than 13rem.

**Variants**

| Variant | Tokens | When |
|---|---|---|
| Cream (quiet) | `bg-surface text-ink` | Secondary action |
| Brown (primary) | `bg-accent text-accent-ink` | Primary action |
| White (outlined) | `bg-ground border-field text-ink` | Third option on forms (`white` export) |

**Sizes** — `px-3 py-2.5` in the pair, `px-5 py-2.5` standalone; `text-sm font-medium`; radius `--radius-sm`; label never wraps.

**States**

| State | Visual change | Tokens |
|---|---|---|
| Default | Flat fill as above | variant tokens |
| Hover | `opacity-90` | — |

**Accessibility** — real `<button type="button">`; the label is the content key. Hit height is about 40px, below the 44px target (see deviations).

### 2.2 ProductCard

**Purpose** — One product in a grid. Not for cart lines.

**Anatomy** — `[ProductImage 1:1] [price row: "From" (when sizes > 1) + price, category chip] [name, 2 lines] [blurb, 2 lines] [button pair]`. Price sits above the name.

**States**

| State | Visual change | Tokens |
|---|---|---|
| Default | As anatomy; text clamped to 2 lines so cards in a row share one height | `text-ink`, `text-ink-soft`, `bg-surface` chip |
| Hover | Name underlines; picture scales 1.05 and shows the second picture when present | motion "lively" |

### 2.3 ProductImage / Picture placeholder

**Purpose** — The picture of a product on a pale tile. **States:** `default` — the tile (`--product-ground`) is seen until the photograph loads, and where a product has no photograph a captioned block (`--picture-ground`, `--picture-ink`) stands in.

### 2.4 SiteHeader

**Purpose** — The site's top bar, with the mark and name at the left, links in the middle, and search, account and cart icons at the right.

**Variants**

| Variant | Tokens | When |
|---|---|---|
| `over` | absolute, `--on-photo` text, no border | Home page, across the hero photograph |
| Plain | relative, `text-ink`, `border-b border-line` | Every other page |

**States**

| State | Visual change | Tokens |
|---|---|---|
| Default | Height `--header-h`; nav hidden below `lg`, hamburger shown | `max-w-page`, `--gutter` |
| Link hover | Underline, 4px offset | — |
| Search open | Panel under the header with search field, "go" button and close icon (`aria-expanded` on the toggle) | `bg-ground`, `z-[60]` |
| Cart with items | Count badge on the cart icon | `bg-surface text-ink`, `text-[0.625rem]` |

**Accessibility** — icon buttons are 40×40 with `aria-label` from content (`header.search`, `header.account`, `header.bag`); nav has `aria-label="Main"`; the search panel is `role="dialog"`.

### 2.5 MobileMenu and MenuToggle

**Purpose** — Navigation below 1024px. A solid `bg-ground` panel under the header at `z-[60]`: search field, links in the display face at `text-3xl`, then the account link. States: `closed`, `open` (the toggle's label says which, for screen readers).

### 2.6 CartDrawer

**Purpose** — The cart as a right-hand panel over the page; the "pay" button leads to `/checkout`.

**States**

| State | Visual change | Tokens |
|---|---|---|
| Closed | Not rendered | — |
| Open, with lines | Panel `max-w-md`, `bg-ground`, `shadow-xl`, overlay `bg-black/40`, total and pay button | `z-50` |
| Open, empty | The `pages.bag.empty` words | — |

### 2.7 QuantityStepper

**Purpose** — How many: minus, number, plus; never below the minimum (1) or above stock.

**States**

| State | Visual change | Tokens |
|---|---|---|
| Default | Bordered group `rounded border-line`, 16px icons, `p-2.5` buttons, number `text-sm tabular-nums` | `text-ink` |
| Disabled (at min or max) | Button icon turns `text-ink-soft` | — |

**Accessibility** — group `aria-label="Quantity"`, buttons labelled "One fewer" / "One more", number is `aria-live="polite"`.

### 2.8 VariantPicker (cake sizes)

**Purpose** — One choice among a product's variants (a size) as chips, behaving as a radio group.

**States**

| State | Visual change | Tokens |
|---|---|---|
| Default (unselected) | `border-line text-ink`, `rounded px-3 py-2 text-sm`, min width 44px | — |
| Hover | Border becomes `--ink` | — |
| Selected | `border-ink bg-ink text-ground`, `aria-checked` | — |
| Unavailable | `text-ink-soft`, line-through, `cursor-not-allowed` | — |

**Accessibility** — `fieldset` with `legend`, `role="radiogroup"` and `role="radio"` chips. The legend is uppercase `text-xs tracking-wider`.

### 2.9 StatusSteps

**Purpose** — Where an order is, as five segments: confirmed, baking, out for delivery (reads "Ready to collect" for pick-up) and delivered, per the order flow in `lib/checkout`. A cancelled order draws nothing.

**States** — one row per step:

| State | Visual change | Tokens |
|---|---|---|
| Done | Bar `bg-accent`, label `text-ink` | — |
| Current | Bar `bg-accent`, label `font-semibold text-ink`, `aria-current="step"` | — |
| Upcoming | Bar `bg-line`, label `text-ink-soft` | — |

Bars are `h-1.5 rounded-full`; labels `text-xs`, `text-sm` from `sm`.

### 2.10 PageBand

**Purpose** — The opening of every page after Home: a photograph with a centred serif h1 and one line, `min-h` 15rem (19rem from `lg`), `rounded`, `mt-6`. Not for the home hero. **States:** `default` — foot-weighted scrim gradient plus a 30% `--photo-deep` tint over a parallax photograph; with no photograph the band is `--photo-deep`.

### 2.11 ReviewCard

**Purpose** — One customer review in a row. **States:** `default` — `bg-ground rounded p-6`; stars, text clamped to 3 lines, then name and date, then the cake link (underlines on hover). Sits on the `--accent-soft` reviews band.

### 2.12 ContactDock

**Purpose** — Call and Zalo within reach on a phone: round 56px buttons fixed bottom-right below 1024px, `z-50`. Each shows only when its number exists (`contact.phone`, `contact.zalo`).

| Variant | Tokens |
|---|---|
| Zalo | `bg-surface text-ink ring-1 ring-line shadow-lg`, `aria-label` = `contact.dock.zalo`, opens `https://zalo.me/<number>` in a new tab |
| Call | `bg-accent text-accent-ink shadow-lg`, `aria-label` = `contact.dock.call`, `tel:` link |

**States:** `default` only. A page with its own fixed bottom bar must leave the dock out.

### 2.13 AfterLaunch

**Purpose** — Draws a feature that is connected after launch (for example card payment) in its place, dimmed and unusable. **States:** `default` — children at 55% opacity, greyscale, inert and disabled, with a pill label (`site.soon`, "Coming soon") top-right, `bg-ink text-ground`.

### 2.14 Form controls (management kit, `components/ui`, shadcn)

Input, Textarea, Select, Checkbox, Switch, Tabs, Dialog, AlertDialog, Sheet, Dropdown menu, Tooltip, Badge, Table, Skeleton, Card, Avatar, Breadcrumb, Sidebar. Used in the management area and in forms.

| State | Visual change | Tokens |
|---|---|---|
| Default | `border-field`, `rounded-md`, `text-sm` | `--field-line` |
| Focus (keyboard) | `border-accent` and a 3px `ring-accent/50` | `--accent` |
| Invalid | `border-danger`, `ring-danger/20` | `--danger` |
| Disabled | `opacity-50`, not-allowed cursor | — |

Button variants in the kit: default (`bg-accent`), destructive (`bg-danger text-white`), plus outline/ghost forms. Overlays use `bg-black/50` (`bg-black/40` for the cart drawer). Data screens with rows have a `Skeleton` for loading.

### 2.15 Management layout (DashboardLayout, ListPage, RecordPage, OverviewPage, SettingsPage, SignInPage, DataTable, TableFilters)

**Purpose** — The owner's tool for products, categories, orders, reviews, team and settings: a sidebar down the left, a 56px sticky top bar (`z-10`), no marketing header or footer, dense rows. Guarded by `RequireRole`. The look is the fixed `[data-dashboard]` scope (section 1.1). Lists have a table with filters and a CSV export; a record opens onto a sectioned form.

**States** — a list shows its rows or an empty state that says what is missing and what to do; the first-account empty screen is a dedicated block (`components/admin/index.tsx`).

## 3. Content and formatting

- Voice: warm, short, a neighbourhood bakery speaking plainly. Every word is a `content.json` key, edited in the Studio.
- Currency: Vietnamese đồng via `formatPrice` in `lib/format`; dates via `formatDate`; prices and counts use tabular numerals.
- Capitalisation: sentence case for buttons, headings and labels; the eyebrow label (variant legend) is the only uppercase text.
- A cake with several sizes shows "From" (`home.from`) and the smallest size's price.
- Online card payment is not built: payment is by bank transfer or cash on delivery, and card or similar options sit inside `AfterLaunch`.
- Empty states name what is missing (for example `pages.bag.empty`).

## 4. Known deviations

| Where | Deviation | Why it stands | Follow-up |
|---|---|---|---|
| `--field-line` over `--ground` | About 2.7:1, under the 3:1 UI-border minimum; the theme comment asks for at least 3:1 | Approved palette | Darken the alpha (about 0.55) if the owner agrees |
| ProductCard pair, QuantityStepper, VariantPicker, header icon buttons, dock buttons, ProductCard link | No explicit `focus-visible` style; they rely on the browser default outline. The search input uses `outline-none` with its own panel | Approved as drawn; the management kit does have a ring | Add a shared ring (`--accent`) when these are built |
| ProductCard category chip | 11px text; cart badge 10px | Dense card design | Keep as is; do not shrink further |
| ProductCard pair, QuantityStepper, VariantPicker | Hit areas about 40px high, under the 44px target | Approved as drawn | Raise padding when touched |
| Management area | Tailwind blue and slate (`--accent #2563EB`) instead of the bakery brown | Deliberate: one fixed application look | None |
| PageBand, hero | Text laid on photographs; contrast depends on the photo | Scrim gradient and tint mitigate it | Check each photograph when added |
| PageBand scrim | Uses a linear gradient | Functional (text scrim), not decoration | None |
| Overlay colours | `bg-black/40` and `bg-black/50` are not theme tokens | Standard modal dimming | None |
| Radius | Utilities `rounded`, `rounded-md`, `rounded-lg` appear next to `--radius` / `--radius-sm` | The management kit and older components use Tailwind's own | Prefer the tokens in new work |
| `--accent` on `--surface` | 4.5:1, with no margin if the owner re-tints | Approved palette | Re-check on re-tint |

The design uses no purple or indigo, no decorative gradients, no emoji icons, and no filler copy.

## 5. Change log

| Date | Change | Design PR |
|---|---|---|
| 2026-12-13 | First version, extracted from the design awaiting approval | #1 |
