[Index](README.md) · Previous: [2. Users and roles](02-users-and-roles.md) · Next: [4. Key workflows](04-key-workflows.md)

# 3. Scope

## 3.1 Modules in the MVP

- **Attendance (ATT)**: check in families with a number, address, photo and whether they brought a gift.
- **Gift exchange (GEX)**: draw gifts by number with the roulette.
- **Raffle (RAF)**: list the prizes and draw their winners with the roulette.

## 3.2 Outside the MVP

- Personal accounts and sign-in: the app runs on one computer looked after by the organizers, so one shared staff PIN is enough ([BR-GEN-7](06-cross-cutting-business-rules.md)).
- Hosting on the internet: the app is only needed at the party.
- Printed gift labels: staff write the number on the gift with a marker pen.
- Online registration before the party: families check in at the booth.

## 3.3 Assumptions and dependencies

- The app and everything it stores stay on the product owner's computer. The product owner chose Supabase, run locally, to store the data.
- Attendance, photos and draws all happen on that one computer, with its built-in webcam. There is no big screen.
- The app must work at the venue without internet ([D-1](09-defaults-open-questions-and-decisions.md)). Setting it up the first time needs internet.

## 3.4 Build order and dependencies

These are business dependencies. The builder may reorder for technical reasons, and features sharing a step can be built at the same time.

| Step | Feature | Needs first | Why | Needs from outside |
|---|---|---|---|---|
| 1 | [F-ATT-1](05-modules-and-features.md#f-att-1-check-in-a-family) Check in a family | Nothing | | |
| 1 | [F-RAF-1](05-modules-and-features.md#f-raf-1-raffle-prizes) Raffle prizes | Nothing | | The list of prizes |
| 2 | [F-ATT-2](05-modules-and-features.md#f-att-2-take-the-family-photo) Take the family photo | [F-ATT-1](05-modules-and-features.md#f-att-1-check-in-a-family) | The photo belongs to a checked-in family | A working camera |
| 2 | [F-ATT-3](05-modules-and-features.md#f-att-3-record-the-gift) Record the gift | [F-ATT-1](05-modules-and-features.md#f-att-1-check-in-a-family) | The gift carries the family's number | |
| 3 | [F-GEX-1](05-modules-and-features.md#f-gex-1-draw-the-gift-exchange) Draw the gift exchange | [F-ATT-2](05-modules-and-features.md#f-att-2-take-the-family-photo), [F-ATT-3](05-modules-and-features.md#f-att-3-record-the-gift) | Draws recorded gifts and shows photos | |
| 3 | [F-RAF-2](05-modules-and-features.md#f-raf-2-draw-a-raffle-winner) Draw a raffle winner | [F-ATT-2](05-modules-and-features.md#f-att-2-take-the-family-photo), [F-ATT-3](05-modules-and-features.md#f-att-3-record-the-gift), [F-RAF-1](05-modules-and-features.md#f-raf-1-raffle-prizes) | Draws among families with gifts and shows photos | |
