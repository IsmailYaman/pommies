# Pommies: website + menu op de tv's

Overdracht uit een sparsessie op 18-12-2026. Lees dit eerst en ga daarna verder met het bouwplan.

## De klant

Snackbar Pommies, Koningshoek 92295, 3144 BA Maassluis. Telefoon +31105916760, KvK 34100647.
Hij wil drie dingen:

1. Een simpele website met beweging (video in de hero).
2. Het menu op de smart-tv's achter de counter, met dezelfde gegevens als de website.
3. Zelf de inhoud kunnen aanpassen.

Het is een betalende klant (one-off), geen lead uit de klantenwerving-app.

## Wat er nu is

- `pommies.nl` stuurt met een 301 door naar `https://online.byonesix.com/pommies`. Dat is zijn bestelsite op het platform onesix (footer: "© onesix", byonesix.com).
- Onesix ondersteunt eigen domeinen: de pagina bevat `window.__ONESIX_REQUEST__ = {"domain":{"kind":"primary","customDomains":true},...}`.
- Domein en hosting zitten bij ezisp (Plesk, PHP 7.4). Nameservers: ns1.ezisp.org, ns2.ezisp.nl, ns3.ez-isp.com. A-record 91.213.13.53, www is een CNAME naar pommies.nl.
- Mail draait ook daar: MX `10 mail.pommies.nl`. **Bij het omzetten alleen `@` en `www` aanpassen. MX en de mailrecords blijven staan.**
- Het menu staat in onesix: 13 categorieën (Burgers, Chickenburgers, Kipspecialiteiten, Barbecue, Snacks, Broodjes met snacks, Chicken bucket, Combi Deals, Verse patat, Smoothies, Frisdranken, Sauzen, Milkshakes) en ongeveer 110 producten. Openingstijden staan er niet op.
- De bestelpagina is server-gerenderde HTML (±540 KB). Per product staat er een `<h3>` met de naam, een `<p class="text-muted">€ 3,90</p>` met de prijs en een `<img alt="<naam> image" src="https://img.onesix.co/files/<uuid>.png?width=...">`. Uitverkochte producten tonen "Niet beschikbaar". Er is geen `__NEXT_DATA__` of JSON-LD gevonden.

## Besluiten

| # | Onderwerp | Besluit |
|---|---|---|
| 1 | Opzet | Eigen repo, Next.js op Vercel, Sanity Studio op `/studio`. Geen template, niet multi-tenant. Geen Framer. |
| 2 | CMS | Sanity, in het account van Ismail. De klant wordt uitgenodigd als editor en het project kan later overgedragen worden. |
| 3 | Bron van het menu | **Onesix.** De site leest het onesix-menu elke 5 minuten uit (ISR/revalidate of een cron). Lukt het uitlezen niet, dan blijft de laatst bekende versie staan en komt er een melding. Geen apart kanaal zoals mail of Slack: de fout staat in de Vercel-logs en Ismail bekijkt die via Claude Code. Sanity houdt de rest bij: teksten, openingstijden, video, actiebanners en welke categorieën op welke tv staan. |
| 4 | Pagina's | One-pager: video-hero met bestelknop, menu, openingstijden, route met kaart, contact en bellen. Daarnaast `/tv/1` … `/tv/n`. |
| 5 | Tv's | Liggend. Eén URL per tv, de categorieën per tv kiest hij in Sanity. Per tv een Google TV-stick met Fully Kiosk Browser: autostart, schermbeveiliging uit, elke 5 minuten herladen. Een product dat "niet beschikbaar" is, wordt op de tv doorgestreept. |
| 6 | Video | Stockvideo, gecomprimeerd tot ±2–4 MB, met een posterbeeld. Bij reduced motion alleen het beeld. |
| 7 | Bestellen | Alleen een knop naar `https://online.byonesix.com/pommies`. `bestellen.pommies.nl` alleen als onesix dat gratis aanbiedt. |
| 8 | Hosting | Vercel Pro in het team van Ismail ($20/mnd, gedeeld met andere klanten). Sanity op de gratis tier. |
| 9 | Prijs | €1.099 eenmalig ("Premium met tv-menu": Starter €699 + tv-menu €400) plus €20/mnd voor hosting en onderhoud. Sticks (±€50/tv) en Fully Kiosk (€8/tv) betaalt de klant. Support daarna €60/uur (yamotion.com). |

## Voorstellen die nog op akkoord wachten

- **Stijl:** de donkere filmtemplate uit `klantenwerving-yamotion/app/demo/[token]/film-site.tsx` in de Pommies-kleuren en met zijn logo (van zijn onesix-pagina, `assets.byonesix.com`). De tv-pagina's in dezelfde stijl, maar rustig: grote prijzen, leesbaar op 3 meter, geen scrollanimaties.
- **Planning:** live binnen 2 weken na akkoord. Bouwen kost ±3–4 dagen, plus een middag op locatie voor de sticks.

## Open punten (niet van ons)

- [ ] Ismail: aantal tv's bevestigen (waarschijnlijk 4), en per tv een vrije HDMI-poort en stroom (stopcontact of USB).
- [ ] Klant: DNS-inlog bij ezisp opvragen, of Ismail als gebruiker toevoegen. Ismail logt zelf in; de agent geeft de exacte records.
- [ ] Ismail of klant: onesix vragen of er een officiële API of menufeed is (die is netter dan de HTML uitlezen) en of `bestellen.pommies.nl` gratis kan.
- [x] Openingstijden staan in Sanity (19-12-2026, van Google). Aanpassen in Studio onder "Instellingen en openingstijden".

## Risico's

- **Onesix-uitlezen breekt** als onesix de HTML verandert. Daarom de laatst bekende versie bewaren, een melding sturen en de parser testen met een opgeslagen voorbeeldpagina.
- **Mail valt weg** als bij de DNS-wijziging de MX-records mee veranderen. `mail.pommies.nl` heeft een eigen A-record en de SPF blijft geldig, dus alleen `@` en `www` omzetten is veilig.
- **FTP wijst naar Vercel** na de switch: `ftp.pommies.nl` is een CNAME naar `pommies.nl`. Alleen een probleem als de klant nog FTP gebruikt.
- **Ingebouwde tv-browsers** (Tizen, webOS) zijn onbetrouwbaar. Daarom de sticks.

## Bouwvolgorde (voorstel)

1. Repo opzetten: Next.js, Tailwind, Sanity Studio op `/studio`, schema's voor instellingen, openingstijden, actiebanners en tv-indeling.
2. Onesix-parser met een test op een opgeslagen HTML-voorbeeld, plus caching met de laatst bekende versie.
3. One-pager in de filmtemplate-stijl, met de stockvideo in de hero.
4. Tv-pagina's `/tv/[n]`, getest op 1920×1080 en op afstand.
5. Deploy op Vercel, daarna de DNS-records voor `@` en `www`.
6. Op locatie: sticks plaatsen en Fully Kiosk instellen.

## Status (19-12-2026)

Stap 1 en 2 zijn klaar.

- Sanity-project `iqayho0q` (dataset `production`, public), org "Ismail". Tokens staan in `.env.local`. CORS staat open voor `localhost:3000` en `localhost:3010`.
- Studio op `/studio` met: Instellingen (singleton: kop, intro, telefoon, adres, bestellink, openingstijden), Actiebanners, Tv's (nummer + categorieën), Menu (alleen lezen).
- Menu-sync: `lib/onesix/parse.ts` leest de HTML, `lib/onesix/sync.ts` schrijft alleen gewijzigde categorieën naar Sanity (`menuCategorie`, id `onesix-<id>`). Gaat er iets mis, dan wordt er niets geschreven en blijft het laatste menu staan. Cron: `/api/cron/menu` elke 5 min (`vercel.json`), beveiligd met `CRON_SECRET`. Na een wijziging volgt `revalidateTag("menu")`. Fout = `[menu-sync] failed` in de Vercel-logs.
- Uitverkochte producten hebben in onesix geen prijs. Op de tv tonen we dus naam doorgestreept, zonder prijs.
- Afwijking van besluit 6: geen stockvideo maar zijn eigen video van onesix (grill en burgers), de eerste 8 seconden zonder hercodering (4,5 MB) met poster, in `public/`. Sinds 21-12-2026 staan de video en het stilstaande beeld in Sanity (zie hieronder); de bestanden in `public/` zijn de reserve als die velden leeg zijn.
- Tests: `npm test` (parser, sync, open/gesloten). Lokaal draaien op poort 3010: `npx next dev -p 3010` (3000 is bezet).

Stap 3 is klaar (19-12-2026): one-pager in `app/site.tsx` in de filmstijl. Bevat video-hero met logo, bestelknop en bellen, introzin, actiebanners, menu met snelkoppelingen per categorie (uitverkocht = doorgestreept), openingstijden met "nu open", contact en route. De pagina leest Sanity via `sanity/fetch.ts` (`use cache`, 1 minuut, tag `menu`). Accentkleur is het goud van het logo (`#dfb57a`). De kaart is een statische afbeelding van OpenStreetMap (`public/kaart.webp`), dus geen embed en geen cookiebanner. Het adres Koningshoek 92295 klopt: OSM toont dat nummer.

Stap 4 is klaar (19-12-2026): tv-pagina's `app/tv/[n]/page.tsx`. Ze bevatten geen animaties. `lib/tv.ts` kiest het aantal kolommen en de lettergrootte, zodat alles op één 16:9-scherm past (27–35 px op 1080p). Bovenaan staan logo en "Bestel ook online", onderaan een actiebalk als er een actie voor tv's actief is. Uitverkocht = doorgestreept zonder prijs. Er staan 4 tv-documenten in Sanity met een voorstel voor de indeling: 1 burgers en kip, 2 snacks, 3 deals, patat en sauzen, 4 drinken. Die kan de klant aanpassen. Op 1920×1080 getest: alle 109 producten in beeld, ook met actiebalk.

Fully Kiosk per stick (voor stap 6):
- Start URL: `https://pommies.nl/tv/<nummer>`
- Auto-reload: elke 300 s (de pagina heeft ook een eigen `meta refresh` van 300 s)
- Uitzetten: screensaver, scherm uit en de statusbalk. Aanzetten: "Start on boot" en "Keep screen on".
- Scherm: liggend. Zoom 100%.

Demo-deploy (19-12-2026): Vercel-project `pommies` in team "Ismail's projects" (Hobby), gekoppeld aan https://github.com/IsmailYaman/pommies. Demo: https://pommies.vercel.app (Studio-CORS staat open). Elke push naar `main` deployt. Env vars staan op Vercel (production en preview).

**Let op, vóór go-live:** Hobby staat maar één cron per dag toe, daarom draait de menu-sync nu dagelijks om 06:00 UTC (`vercel.json`). Upgrade het team naar Pro en zet de schedule terug op `*/5 * * * *`. Hobby is ook niet bedoeld voor commercieel gebruik.

Toegevoegd (19-12-2026):
- Productfoto's bij het menu (van onesix).
- Sfeerfoto's: in Studio onder Instellingen, tab "Sfeerfoto's" (6 foto's van hun Facebook). De strook schuift mee met scrollen, kan met de hand gescrold worden en een klik opent een lightbox.
- Werken bij: sectie `#werken-bij` plus een menu-item. Vacatures zijn een eigen documenttype in Studio. Tekst en sollicitatiemail staan onder Instellingen, tab "Werken bij". Zonder mailadres belt de knop het telefoonnummer.

UI-audit (21-12-2026, branch `ui-audit`):
- Op telefoons staat onderaan een vaste balk met Menu, Bel, Route en Bestel. De scrollanimatie van de hero is er alleen vanaf tabletbreedte, zodat het menu sneller in beeld is.
- Onder de hero staat een strook met open/gesloten en een link naar de openingstijden. Sfeerfoto's staan nu na het menu, en de tijden en route vóór Werken bij.
- Menu: op mobiel blijft een rij categorieën bovenaan staan terwijl je scrolt. Producten staan direct in beeld, zonder animatie per item.
- JSON-LD `Restaurant` (`lib/jsonld.ts`) met de tijden uit Sanity, zodat Google ze toont.
- Hero op desktop: twee foto's vliegen links en rechts naast de video in. Ze staan in Studio onder Instellingen, tab "Foto's en video", veld "Foto's in de openingsvideo" (max. 2). Op de telefoon zie je ze niet.
- Openingsvideo en stilstaand beeld: in Studio onder Instellingen, tab "Foto's en video". Ze worden via de Sanity-CDN geserveerd. Een video boven de 8 MB geeft een validatiefout, omdat elke bezoeker hem downloadt; korte clips zijn volgens Sanity prima, lange video hoort bij Mux. Leeg = de bestanden in `public/`.
- Actiebanners hebben een veld "Soort". Een mededeling (bijv. "Dicht met kerst") is een goudkleurige balk helemaal bovenaan de site; die klapt in zodra je scrolt. Een actie is een blok boven het menu, met foto. Eén actie vult de volle breedte. Op de tv staat "Let op" bij een mededeling en "Actie" bij een actie.
- Menu (branch `menu-compact`): Frisdranken, Sauzen, Smoothies en Milkshakes staan compact zonder foto (lijst `BIJZAAK` in `app/site.tsx`, op naam). Vanaf 1280px staan producten in 2 kolommen. De categorie waar je bent licht op in de chips.
- Critique-fixes (branch `critique-fixes`, 21-12-2026): nieuwe velden in Studio onder Algemeen: "Hoe vind je ons?", "Goed om te weten", "Menu: deze categorieën eerst", "Menu: uitleg bij een categorie". Onder Openingstijden: "Extra dagen dicht" (25 en 26 december staan erin). Vacatures hebben "Tonen tot en met". Een volledig uitverkochte categorie klapt in tot één regel.
- Werken bij: eigen pagina `/werken-bij` met alle vacatures en één "Zo solliciteer je"-blok. De homepage toont de vacatures als rijen die daarheen linken. In de navigatie staat een bolletje met het aantal open vacatures. De foto naast "Zo solliciteer je" komt uit Studio (Werken bij → "Foto bij 'Zo solliciteer je'"); leeg = de tweede sfeerfoto.
- Critique run 2 (21-12-2026, score 24 -> 25/36 vóór deze fixes): menu staat direct onder de hero, de introzin erna; marquee weg. Gesloten = "Bekijk het menu" is de hoofdknop. Tablet houdt de onderbalk tot 1024px. "Bestel" per categorie opent onesix op die categorie (`#category_<id>`). Nieuw Studio-veld "Menu: uitleg bij een product" (naam precies zoals in onesix). Op Save-Data of 2G/3G laadt de hero alleen de poster. Nog voor de klant: "Goed om te weten" invullen (pinnen, afhalen, parkeren).
- Studio (25-12-2026): "Website: teksten, foto's en tijden" heeft tabs in de volgorde van de site: Contact en bestellen, Bovenaan (video), Menu, Over Pommies en foto's, Openingstijden en info, Werken bij, Onderaan de pagina. Alle vaste teksten op de site staan daar nu in (ook de regel boven het logo, de tekst onder Menu, "Trek gekregen?", de footerregel en Facebook). Alleen knoplabels en koppen van vaste onderdelen (Menu, Bel, Route, Openingstijden) staan nog in de code.
- Nog open: een mobiele versie van de hero-video (±1,5 MB). Daarvoor is ffmpeg nodig.

Volgende stap: demo bij de klant, daarna Pro en de DNS.

## Startprompt voor de nieuwe chat

> Lees `~/Projects/Personal/pommies-website/HANDOFF.md`. Stijl en planning zijn akkoord [of: pas aan]. Er zijn 4 tv's. Schrijf het bouwplan en begin met stap 1 en 2.


## Tv-menu's op de pc van de zaak (29-12-2026, branch `tv-menus`)

De klant heeft een eigen pc met drie tv's. Daarom geen sticks en geen Fully Kiosk meer (besluit 5 en 9 vervallen op dat punt).

- Pc: Windows 10, account `display`, 3,5 GB RAM, AMD R-464L. De oude app "DigitalSignage" (C:\Program Files\Digital Signage) had het menu in de code vastgebakken, staat er nog maar start niet meer.
- `C:\PommiesTV\start.ps1` opent `/tv/1..n` in Edge kiosk, één venster per scherm, van links naar rechts. Start via geplande taak "Pommies TV" bij inloggen, en via de snelkoppeling "Pommies TV starten" op het bureaublad. Uitzetten: `Unregister-ScheduledTask "Pommies TV"`.
- Edge-achtergrondstart en opstartboost staan uit via beleid (HKLM\SOFTWARE\Policies\Microsoft\Edge). Oude opstartregel: `C:\PommiesTV\edge-autolaunch-backup.txt`.
- Gemeten met 3 vensters op één scherm: Edge 867 MB, 1,27 GB vrij.
- SSH (OpenSSH-server) staat aan met de sleutel van Ismails Mac. Uitzetten na oplevering: `Stop-Service sshd; Set-Service sshd -StartupType Disabled`.
- Nog te testen op locatie: volgorde van de drie schermen; automatisch inloggen na stroomuitval (AutoAdminLogon staat op 0).

Per tv in Studio: weergave (lijst, foto's, carrousel), blokken (onesix-categorie met optioneel "alleen deze producten" plus omschrijving, of een eigen blok met regels en 1-3 prijzen), achtergrondfoto of -video, donkere laag in %.
Eigen blokken Koffie, Thee, IJs en Frisdrank zijn overgenomen van een foto van het oude bord: prijzen laten controleren door de eigenaar.
