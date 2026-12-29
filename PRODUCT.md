# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences that weigh the same:

- **Regulars from Maassluis**, mostly on a phone. They check the menu, prices and opening hours, then order online or call.
- **New customers from Google** ("snackbar Maassluis"). They want to know whether Pommies is good, what it serves and where it is.

A third surface serves the staff and customers in the shop: the menu on the TVs behind the counter (`/tv/1` … `/tv/n`), read from about 3 metres away.

## Product Purpose

The website and the TV menus for Snackbar Pommies, Koningshoek 92295, 3144 BA Maassluis. The site gets people to order (through onesix) or to walk in. The TVs show the same menu and prices in the shop. Success means a visitor finds the menu, the price and whether Pommies is open within seconds, and then orders.

## Positioning

- Fresh fries (verse patat).
- Strong in burgers, chickenburgers and chicken specialities, more than a classic snackbar.
- Sharp combi deals with fries and a drink.

## Operating Context

- Ordering happens on onesix (`https://online.byonesix.com/pommies`). The site only links to it.
- The menu (13 categories, about 110 products, prices, sold-out state) comes from onesix and syncs automatically. The site never edits it.
- The owner edits everything else in Sanity Studio (`/studio`): texts, opening hours, hero video and photos, announcements, and which categories each TV shows.
- Three TVs in the shop (left: burgers as a photo grid, middle: list, right: combi deal carousel), driven by one Windows 10 pc behind the counter running Edge in kiosk mode, one window per screen. Pages reload every 5 minutes. Each TV's layout, blocks, background and darkening are chosen in Studio.

## Capabilities and Constraints

- One-pager: video hero with an order button, menu, opening hours, route with map, contact and calling, jobs (werken bij).
- Opening hours drive an open/closed badge ("Nu open · tot 22:00", "Opent om 12:00", "Morgen open om 12:00").
- Announcements: a "mededeling" shows as a bar at the top of the site and as "Let op" on the TVs. An "actie" shows as a block.
- Sold-out products are struck through on the site and the TVs.
- Category names and product names are onesix's. New onesix categories do not appear on the TVs automatically.
- Extra closed dates (holidays) are set in Studio and override the weekly hours in the badge.
- The hero video is stock footage by choice (HANDOFF decision 6). Keep it until the owner supplies own footage.
- Not decided: a separate, smaller mobile hero video (needs ffmpeg).

## Brand Commitments

- Name: Snackbar Pommies. Logo from the onesix page.
- Language: Dutch, plain and friendly, short sentences.
- The current site uses a dark "film" style with Pommies gold. The TV pages use the same style but stay calm: large prices, no scroll animation.

## Evidence on Hand

- Own photos of the shop and the food exist. Some are in Sanity (hero photos and atmosphere photos, settings document).
- Product photos come from onesix (`img.onesix.co`).
- Pommies was once named the best friterie of Zuid-Holland ("De beste friterie van Zuid-Holland", the hero headline). Confirmed by Ismail on 21-12-2026; source and year not on file.
- No reviews, ratings or testimonials are confirmed. Do not invent them.

## Product Principles

1. Menu, price and "are they open" come first, on a phone, in seconds.
2. Ordering is always one tap away, and it goes to onesix.
3. The menu has one source (onesix), so the site and the TVs never disagree.
4. The owner can change everything except the menu himself, without a developer.
5. Stay a recognisable snackbar site: familiar patterns over clever ones.

## Accessibility & Inclusion

- Respect reduced motion: the hero video becomes a still image.
- Touch targets of at least 44px. TV text readable from about 3 metres.
