[Index](README.md) · Previous: [8. Glossary](08-glossary.md) · Next: [10. Change history](10-change-history.md)

# 9. Defaults, open questions and decisions

## 9.1 Defaults to confirm

| # | Where | Default used | Change it if |
|---|---|---|---|
| D-1 | 3.3, 7 | Works without internet | The venue always has internet and it does not matter |
| D-2 | [BR-ATT-4](05-modules-and-features.md) | Two families may share one address, after a warning | Only one family per address is allowed |
| D-3 | [BR-ATT-5](05-modules-and-features.md) | The check-in screen hides the attendance list and the draws | Families may see the whole list |
| D-4 | [BR-ATT-8](05-modules-and-features.md) | A family may decline the photo | A photo is a must for joining |
| D-5 | [BR-ATT-11](05-modules-and-features.md) | Gifts lock when the exchange starts | Late gifts must still be accepted |
| D-7 | [BR-GEX-4](05-modules-and-features.md) | A family does not get its own gift | Getting your own gift back is part of the fun |
| D-8 | [BR-RAF-5](05-modules-and-features.md) | A family wins at most one raffle prize | Families can win more than once |
| D-10 | [BR-GEN-6](06-cross-cutting-business-rules.md) | All data can be cleared by hand | No practice run is planned |
| D-11 | 7 | Up to 300 families | More are expected |
| D-12 | [BR-ATT-12](05-modules-and-features.md) | A check-in can be removed only before the first draw | A family must be removable later too |
| D-13 | [BR-ATT-8](05-modules-and-features.md) | Agreement to the photo is given on the screen and recorded | Saying it out loud is enough |
| D-14 | [BR-GEN-7](06-cross-cutting-business-rules.md) | Everything except check-in needs a staff PIN | Only organizers will ever touch the computer |

## 9.2 Open questions

None.

## 9.3 Decisions made during specification

- Only families that brought gifts can win raffle prizes.
- When a raffle winner has already left, the Host spins again for the same prize. The family that left is out of the raffle, and its result stays in the record (was D-9).
- The roulette number is the gift to be handed out.
- In the gift exchange, the first family is picked at random, and the family whose gift was drawn goes next. This replaces calling families in number order (was D-6).
- One gift per family. Only families that brought one receive one, for fairness.
- No big screen: the app is a quick alternative to drawing paper slips.
- Families enter their own attendance on the one computer, and its webcam takes the photos.
- Nothing is deleted automatically, because the app only runs locally.
- The app is a PWA, so the address bar is hidden.
- Gifts are marked by hand with the family's number; no printed labels.
- Photos are taken inside the app.
- The app and everything it stores stay on the product owner's computer, with Supabase run locally.
