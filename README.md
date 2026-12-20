# Airmanship Cards

Personal offline briefing cards for the A320: Dispatch, Cabin crew, Jumpseat, Departure and Arrival briefings, plus a GACAR 117 FDP / rest calculator.

Installable web app (PWA). Open the GitHub Pages link once while online, then Add to Home Screen. After that it works offline. In version 0.6.0, optional Google sync and live weather require internet; otherwise data stays on the device.

Unofficial personal aid. Does not replace the FCOM, FCTM, OM-A or any company procedure.

## Versions

- **0.5.0** Dispatch: Legality, Technical Conditions, Sectors (including route and alternates), Weather, NOTAMs, Load Planning, Fuel Planning and Company Ops use consistent expandable headings; Release is unchanged. NOTAMs: local Mission Plus PDF import per sector, per-airport/FIR priority list with collapsible Other NOTAMs (original source numbering, no recognized items removed), compact expandable original text, runway/taxiway closure and FIR fuel/routing priority, UTC applicability with ±1 h proximity and conservative manual-review state. Original PDF and official briefing remain authoritative. The current parser is intended for text-based PDFs; scanned or unrecognized formats require manual review. No data is sent to a server.

- **0.4.2** Dispatch: Legality documents list is collapsible (closed by default).

- **0.4.1** FDP / REST tab: rest rules (117.25) rewritten from the OM (minimum 10 h and when it is longer), sign-off 30 minutes after blocks on (also shown in the limits), plus consecutive nights (117.27) and cancelled, on hold or delayed flights.

- **0.4.0** OEB section: drop-down with the three OEBs in force (62, 63, 64) to tick, each with its summary; free-text field kept for any other OEB.

- **0.3.3** Legality documents: added Jeppesen FD Pro updated and Orlando manuals updated.

- **0.3.2** Theatre definition explained in time zones (60° longitude is about 4 hours).

- **0.3.1** FDP / REST tab: GACAR 117 Tables A, B and C in a collapsed section at the bottom (current case highlighted), plus a collapsed list of abbreviations and definitions.

- **0.3.0** New FDP / REST tab (GACAR 117, unaugmented): type the report time to see max FDP (Table B), FDP end, PIC +2 h extension, max flight time (Table A) and a WOCL warning; segments, acclimated toggle and release time (earliest next report after 10 h rest). Extension, cumulative and minimum rest rules as notes.

- **0.2.7** Cabin briefing shows Cabin technical status, copied from the MEL/CDL items in Dispatch.

- **0.2.6** Registration has a fixed HZ- prefix (type only the last 3 letters); all example text removed from fields.

- **0.2.5** Dispatch order follows the card: Route planning, Alternates, Weather, NOTAMs, Load, Fuel, Company OPS.

- **0.2.4** Weather (tropopause and maximum shear) is now per sector; Cabin shows max shear for each sector.

- **0.2.3** Time fields take numbers only and add the colon automatically (0134 becomes 01:34); minutes above 59 show in red.

- **0.2.2** Underload now subtracts a 500 kg margin (RTOM − TOM − 500 kg), with a note above it.

- **0.2.1** All typed text is in capitals; the keyboard opens with caps on and autocorrect off.

- **0.2.0** First release. Dispatch tab with 4 sector tabs, MEL/CDL, OEB, underload calculation, shared total fuel. Cabin tab filled from Dispatch, taxi times per sector. Short Jumpseat brief. Departure, Emergency and Arrival briefings copied from the paper cards. Airmanship visual style, works offline.

## 0.6.0 — Cards workflow

- The app version is visible in the sticky top header. Import Flight Plans & NOTAMs is the first Dispatch card, above Legality, and starts collapsed.
- Four sector buttons remain visible; the Dispatch cards open on demand. NOTAM and Weather legends, explanatory notes and OEB details are collapsible; Release is unchanged.
- Import the Mission Plus Paper Flight Plan PDF into the **selected sector**. The Computer Flight Plan parser and PDF line reconstruction are reused from Airmanship Briefings, with a review step mapping only existing Cards fields. No inferred RTOM, special airports, MSA, tropopause, second alternate, crew-decided fuel or OEB applicability. For an imported route change, confirm before clearing the previous sector and its NOTAM document. Technical Conditions are shared by the duty; applying a different aircraft or MEL list requires review. MEL categories A–D are supported.
- CheckWX: key stored under a separate device-local key, case preserved; reports are downloaded for departure, destination and both alternates, and the original METAR/TAF can be edited or expanded. The Briefings marginal-weather thresholds are reused (visibility ≤ 5,000 m or ceiling below 1,500 ft). Relevant TAF groups are a conservative aid, not a complete TAF interpretation; always read the original, check dates and verify applicability. External requests are excluded from offline caching.
- Google sign-in / Firestore sync is an **unconfigured preview** until Firebase rules and sign-in are verified. The existing Briefings project configuration is reused, but Cards uses its own document collection `cardsUsers/{uid}`, never Briefings' `users/{uid}`. Only turn it on for data authorized for cloud storage. The CheckWX key is not part of the synced state. No data is transmitted unless sign-in is explicitly enabled; conflicts require selecting which copy to retain. A document-size guard preserves local data if the payload is too large.
- Before enabling sync, in the owner-controlled Firebase project verify Google sign-in, authorized hosting domain, and add a rule alongside (not replacing) the existing rules:
  ```
  match /cardsUsers/{uid} {
    allow read, write: if request.auth != null && request.auth.uid == uid;
  }
  ```
  Confirm that no broader permissive rules bypass this restriction, and test with two distinct accounts before operational use. Keep Briefings' own rules and documents unchanged.

Tests: `node --test tests/*.test.js` uses synthetic OFP, NOTAM and weather fixtures. Real Mission Plus PDFs, CheckWX credentials, iPad/browser rendering and authenticated cross-device sync must be validated before any live use.

### Future: iPadOS share workflow

Offer instructions for a Shortcuts share-sheet action that saves PDF files to a local Cards/Inbox folder and opens the Cards PWA. iPadOS does not expose the same direct PWA file-receiving share target as a native app; the user still chooses the PDF in the import picker. Consider a native wrapper with a Share Extension for direct receipt later. Do not send flight-plan PDFs to a server just to bypass the share-sheet limitation.
