# Mẻ Bánh in Clay

The owner chose the template **Clay** (`design/template.jpg`): a white page, warm
browns and cream, a soft serif for every heading, the goods on pale tiles. There
is no direction to choose. This file says how a small bakery in District 3 sits
in it.

**What the business is.** Mẻ Bánh bakes to order every morning: birthday cakes,
mousse cakes, cheesecakes, bread and croissants, cookies — twenty things in five
categories, each in one to three sizes. Customers browse, open a cake's page to
choose a size, order for delivery in the city or pick-up in District 3, and pay
by bank transfer or cash. They can make an account to follow their orders; the
owner and admins sign in separately to confirm orders and move them to baking,
out for delivery and delivered.

## Where the template's devices carry the bakery's things

| Device | Component | What it holds here |
|---|---|---|
| Cream pill | `ProductCard.tsx` (`cream`, `brown`, `white`) | the hero's button, the category pills, every secondary action |
| Action pair | `ProductCard.tsx` | "Add to cart" (cream) and "Buy now" (brown) under every cake, loaf and box |
| Overlaid promise card | `PhotoCard.tsx`, `Home.tsx` | three tall photographs: baked each morning, cakes with your message, delivered or collected |
| Price above name | `ProductCard.tsx` | "From 420.000 ₫" over the name, the category as a chip at its right |
| Centred section head | `SectionHead.tsx`, `PageBand.tsx` | every band on the home page; the centred heading on every page behind it |
| Round arrow pair | `Home.tsx` `Hero` | back and next on the hero photograph, bottom right |

## What moved from the template, and what did not

- **Palette: not moved.** White ground `#FFFFFF`, cream `#EBE2D9`, ink `#33271B`, accent
  `#815F3A`, accent ink `#FFF4E0`. A toasted brown already reads as crust and
  caramel; re-tinting it would only have made it less like what the owner saw.
  Added `--accent-soft #EDE2D2` for the one band of soft colour (what customers say).
- **Faces: not moved.** Fraunces 600 for headings, Inter for text.
- **Shape and scale: not moved.** 12px cards, 8px buttons, h1 56px, h2 40px at 1440.
- **What the template cannot make.** It is one studio shoot in one brown. Here the
  photographs are warm stock, credited in the footer. Where a product has no warm
  frame it stands on the pale tile as it is: a cake photographed on a table is
  still a cake on a tile. The team has no photographs, so it is four names and
  four roles — never four strangers' faces.
- **Product grid shape.** The template is drawn for six things or more; Mẻ Bánh
  has twenty, so the shop is three to a row with filters, and every shelf has at
  least three things.

## Reference log (looked at, not copied)

| Site | Taken | Adapted |
|---|---|---|
| https://bakes-saigon.com/en/pages/banh-kem-banh-sinh-nhat | Category pills above the grid, a product count, sort at the right, the size written into the name (Ø12 cm, Ø15 cm) with its price | Pills and count on `/shop`, size and "serves" on the product's page, in Clay's tiles |
| https://bakes-saigon.com/en | Delivery promise (districts, a free-delivery amount), shop hours as a block | Delivery rules as one record, shown in the cart, checkout and delivery page |
| https://banhkemhannie.com/ship-banh-kem-tan-noi-ho-con-rua-quan-3/ | A cake listed by size with its price; delivery by neighbourhood; how cakes travel | The sizes table on a product's page; "how we pack" on the delivery page |

Faces: the template's own — Fraunces (OFL) for headings, Inter for text.

## THE PAGES NOBODY DREW

**/shop** — Who arrives: somebody choosing a cake for a day, or a box for tomorrow.
First screen: a centred serif heading with the count, five category pills, a search
and a sort, then the first row of cards. Look: *centred section head*, *cream pill*
(the pills), *price above name* and the *action pair* on every card. Taken from
https://bakes-saigon.com/en/pages/banh-kem-banh-sinh-nhat — the pills above the
grid, the count, the sort at the right, the size beside the price.

**/shop/:id** — Who arrives: a buyer who has chosen a cake and must choose its size
and day. First screen: the picture on its tile at the left (7 of 12 columns) and
at the right the name, the stars, the price in 36px for the chosen size, the size
chips, quantity and the action pair; the notice line under it. Look: *price above
name* (the price leads), *action pair*, *cream pill*. Under it the sizes laid
out to compare — size, serves, price right-aligned — then ingredients and
allergens, tabs, reviews, three more from the oven. From
https://banhkemhannie.com/ship-banh-kem-tan-noi-ho-con-rua-quan-3/ — a cake sold by
size with its own price, and the delivery notes — and
https://bakes-saigon.com/en — size in the name, the free-delivery promise.

**/bag** — Who arrives: somebody who has added things and wants to see the total and
when it can be ready. First screen: the lines at the left (picture, name, size,
stepper, line total) and the cream summary at the right with the total in 30px,
how far from free delivery, the earliest date. Look: *centred section head*,
*cream pill* pair (keep shopping, check out). Empty: the best sellers as cards.
From https://dribbble.com/search/shopping-cart-page — lines left, totals panel
right, one clear button.

**/checkout** — Who arrives: somebody ready to order who needs to say where, when and
how they will pay. First screen: four numbered sections at the left (details,
delivery or pick-up, date and window, payment) and the order on cream at the
right with the total and what happens next. Look: *centred section head*, *cream
pill* (choice cards for delivery/pick-up and for transfer/cash), brown place-order
button. Taken from https://dribbble.com/search/checkout-page — the form at the left,
a tinted order summary with thumbnails at the right.

**/order/:id** — Who arrives: a customer straight after ordering, or days later to see
where it is. First screen: a photograph with the answer over it in the serif —
"We have your order", "Your order is in the oven" — and the order number; under
it the five steps as one line. Look: *overlaid promise* (type on a photograph),
*centred head*. Then what was ordered with pictures, and on cream when and where
and how to pay. From https://dribbble.com/search/order-tracking-page — status as a
line of steps with the order id above.

**/account** — Who arrives: a customer who ordered before. First screen: their name
as the heading, orders in progress as cream cards each with its step line and
"View order" / "Order again", then past orders as a table. Look: *centred head*,
*action pair*. From https://dribbble.com/search/order-tracking-page — orders as rows
with a status.

**/sign-in** and **/register** — Who arrives: a customer who wants to follow an order.
First screen: a photograph at the left with the three things an account gives, and
the form under a centred serif heading at the right. Look: *overlaid promise*
(type on the photograph), *cream pill* (brown submit). From
https://dribbble.com/search/login-page — the form beside a photograph, short, centred.

**/about** — Who arrives: a visitor deciding whether to trust a small bakery. First
screen: a photograph band with "Small ovens, early mornings" over it. Look:
*centred section head* on every band, the soft-colour band for reviews, *overlaid*
type on the band. Story, three steps, what we will not do, four names, reviews.
From https://bakes-saigon.com/en — stores, express delivery, a promise about packing.

**/contact** — Who arrives: somebody with a question about an order or a custom cake.
First screen: a photograph band, then the ways to reach us at the left (only those
the owner has given) and the form at the right. Look: *centred head*, *cream pill*.
Map of the district, then the questions customers ask. From
https://dribbble.com/search/contact-page — ways to reach us beside the form, a
map, the questions underneath.

**/policies/delivery**, **/policies/returns**, **/policies/privacy**, **/policies/terms** —
Who arrives: a buyer who wants to know the rule before sending money. First screen:
a photograph band with the title over it, then the sections two to a row in the
serif. Look: *overlaid* title on a photograph, *centred head*. The delivery page
adds the live numbers (charge, free-from, smallest order, cut-off, areas,
windows) read from the same record the cart uses. From
https://banhkemhannie.com/ship-banh-kem-tan-noi-ho-con-rua-quan-3/ — delivery by
neighbourhood, how the cakes travel.

## What changed after the crits

- **Photographs.** The cheesecake shelf is four wide photographs, each the cake it is named for; the "Fig & Strawberry" cake became "Almond Crunch Cheesecake" because the only wide photograph stock had of a baked cheesecake was almond-topped. The three promise cards hold three tall photographs in one warm tone — cut-out cookies and flour on a brown tray, a hand dusting sugar over tarts on dark wood, a heap of golden croissants — so the tall frames crop almost nothing and no card is cold, black or yellow beside the others. There is no Burnt Basque on the shelf: the only burnt Basque stock had was a tall photograph, and one tall picture among wide ones breaks the row, so that record became the Strawberry Cheesecake, led by a wide photograph of a slice that its card holds to the left of the square (image_focus). Dark Chocolate Cake leads with the whole cake in a styled scene and Almond Croissant with the pastry on a wooden bakery tray — both wide, both in place — and their alone-on-white photographs move to the hover. New York Cheesecake leads with a slice and its compote on a plate, and its plain whole cake is the second picture. Every date is written one way, 13/12/2026 (`formatDate(value)`), the policy pages' "Last updated" date included: content.json holds it as an ISO date (2026-12-01) and the page prints it through formatDate. The contact page and the footer always draw a call row, a Zalo row and an opening-hours row: the working button or the hours once the owner types them into `contact.*`, a dashed "coming soon" row until then, with the shop's pick-up windows under the hours.
- **Type over photographs.** Every heading or line laid on a picture now has a firmer scrim and a soft text-shadow in the photograph's own brown (`PageBand`, `AuthShell`, `PhotoCard`, the hero). The hero gained one supporting line so its heading is read against a body size.
- **Search below 1024px** opens as a solid full-screen panel drawn into `<body>`, not a strip under the header.
- **Contact** now ends on the map, after the questions, so the page keeps one spacing between its parts.
- **Staff sign-in** is a photograph with what staff do here beside the form, not a card alone.

## COMMITMENTS

- The first screen of `/` is one brown photograph filling it, with the header in cream across its top, a three-line serif heading at the left that rises word by word, a cream button under it, and a pair of round dark arrows at the bottom right (`Home.tsx` `Hero`, 1440 and 390).
- Under the hero on `/` three tall photographs sit side by side, each with two lines of type and one button laid straight on its lower half and no panel behind them (`PhotoCard.tsx`, 1440; stacked at 390).
- Every product card is a pale tile, then the price set large above the name with its category chip at the right, a line about it, and two buttons side by side — cream at the left, brown at the right (`ProductCard.tsx` on `/`, `/shop`, `/shop/:id`).
- Every section head on `/` is a serif heading centred over two short centred lines; every page behind it opens on a centred serif heading or a photograph band with one (`SectionHead.tsx`, `PageBand.tsx`).
- The categories on `/` are a mosaic of five photographs — one tall at the left, two stacked at its right, two in a row beneath — each with the category's name in the serif and a white button.
- A cake's page at 1440 has its pictures at the left on a pale tile and, at the right, the price in 36px for the size chosen, size chips and the action pair in the first screen; under it the sizes laid out as a table with prices right-aligned (`Product.tsx`).
- `/order/:id` opens on a photograph with the order's status in the serif over it and the five steps as one segmented line beneath (`Order.tsx`, `StatusSteps.tsx`).
- One band of soft colour (`--accent-soft #EDE2D2`) holds what customers say, on `/` and on `/about`; no other band is coloured.
- Motion is lively: the hero heading splits into rising words, the hero picture drifts, the hero button leans to the pointer, the review count and the shop count count up, the promise cards tilt under the pointer, a card with a second picture shows it under the pointer.
