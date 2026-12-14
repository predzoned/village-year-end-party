[Index](README.md) · Previous: [5. Modules and features](05-modules-and-features.md) · Next: [7. Non-functional needs](07-non-functional-needs.md)

# 6. Cross-cutting business rules

- BR-GEN-1 Every number that is in a spin has exactly the same chance. The product uses a secure random source and does not favour any number through rounding, order of arrival or wheel position.
- BR-GEN-2 The product decides and records the result before the wheel starts. The animation only shows it, and cannot change it.
- BR-GEN-3 One press of the spin control makes one draw, even when pressed twice quickly.
- BR-GEN-4 Every draw is recorded with its time, kind and result. Records survive closing the app or restarting the computer. The record of draws shows each family's block and lot in short form, for example "B99 L100" for Block 99 Lot 100, except for a family shown by number and name only ([BR-ATT-8](05-modules-and-features.md)).
- BR-GEN-5 Nobody can choose or edit a result in the app.
- BR-GEN-6 Nothing is deleted automatically. The product owner can clear all data by hand, such as after a practice run, after a clear confirmation ([D-10](09-defaults-open-questions-and-decisions.md)).
- BR-GEN-7 The attendance list, the prizes, the draws and clearing data open only with a staff PIN that the product owner sets. The check-in screen needs no PIN ([D-14](09-defaults-open-questions-and-decisions.md)).
