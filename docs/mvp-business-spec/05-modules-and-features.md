[Index](README.md) · Previous: [4. Key workflows](04-key-workflows.md) · Next: [6. Cross-cutting business rules](06-cross-cutting-business-rules.md)

# 5. Modules and features

## 5.1 Attendance (ATT)

**Purpose.** Record who came, with one number per family.
**Roles involved.** Family, Booth Staff.

### F-ATT-1 Check in a family

**Description.** The family enters its name, block and lot at the booth computer. The product gives the family its number and shows it large, for example "#1. Dela Cruz - Bonifacio Family, Block 10 Lot 12". Booth Staff can search the list, correct a mistake, or check in a family on its behalf.

**Roles.** Family, Booth Staff

**Business rules.**

- BR-ATT-1 Numbers start at 1 and go up by 1 in order of check-in.
- BR-ATT-2 A number never changes and is never given to another family, even when a check-in is removed.
- BR-ATT-3 Family name, block and lot are required.
- BR-ATT-4 When the block and lot are already checked in, the product warns and shows the existing family's number and name. The family may continue, because two families can share one address ([D-2](09-defaults-open-questions-and-decisions.md)).
- BR-ATT-5 After a check-in is finished, the screen returns to an empty form for the next family. The check-in screen does not show the attendance list or the draws ([D-3](09-defaults-open-questions-and-decisions.md)).
- BR-ATT-12 A check-in can be removed only before the first draw. After that it can be corrected, not removed ([D-12](09-defaults-open-questions-and-decisions.md)).
- BR-ATT-13 Before a family enters anything, the check-in screen says in a few plain lines what is recorded (name, block and lot, photo), that it is used only for attendance and the draws at this party, that it stays on the organizers' computer, and who to ask to correct it or delete the photo.

**Acceptance criteria.**

- **Scenario: First family checks in**
  Given no family has checked in
  When the family enters "Dela Cruz - Bonifacio Family", Block 10, Lot 12
  Then the product records it as #1 and shows "#1. Dela Cruz - Bonifacio Family, Block 10 Lot 12"
- **Scenario: Same address again**
  Given #1 is at Block 10 Lot 12
  When another family enters Block 10 Lot 12
  Then the product warns and shows #1 before anything is saved

### F-ATT-2 Take the family photo

**Description.** Booth Staff takes the photo inside the app with the computer's webcam. The photo shows the family or at least one representative. It appears on the screen when the family is drawn.

**Roles.** Booth Staff

**Business rules.**

- BR-ATT-6 Every check-in should have a photo. A family without one stays on the list, clearly marked, until the photo is taken.
- BR-ATT-7 A photo can be retaken; the new one replaces the old one.
- BR-ATT-8 Before the photo is taken, an adult of the family agrees on the screen to the photo being taken and shown during the draws, also for any children in it. The choice is not filled in beforehand, and the product records it with the time ([D-13](09-defaults-open-questions-and-decisions.md)). A family that declines is shown by number and name only, and loses no chance in any draw ([D-4](09-defaults-open-questions-and-decisions.md)).
- BR-ATT-14 Booth Staff can delete a family's photo at any time when the family asks.

**Acceptance criteria.**

- **Scenario: Photo taken**
  Given #1 has checked in
  When Booth Staff takes and accepts the photo
  Then the photo is saved with #1
- **Scenario: Camera not available**
  Given the camera is blocked or missing
  When Booth Staff opens the camera
  Then the product says why in plain words, and the check-in is kept without a photo
- **Scenario: Family declines the photo**
  Given #2 has checked in
  When the adult of the family declines the photo
  Then no photo is taken, #2 is marked as "no photo by choice", and #2 stays in every draw it qualifies for

### F-ATT-3 Record the gift

**Description.** A family may or may not bring a gift. Booth Staff records it, and the product shows the number to write on the gift.

**Roles.** Booth Staff

**Business rules.**

- BR-ATT-9 A family brings one gift or none.
- BR-ATT-10 The gift carries the family's number.
- BR-ATT-11 Whether a family brought a gift cannot change after the gift exchange has started ([D-5](09-defaults-open-questions-and-decisions.md)).

**Acceptance criteria.**

- **Scenario: Family brought a gift**
  Given #7 has checked in
  When Booth Staff records that it brought a gift
  Then the product shows that the gift must be marked "7"
- **Scenario: Late gift**
  Given the gift exchange has started
  When Booth Staff tries to record a gift for #9
  Then the product refuses and says the exchange has started

## 5.2 Gift exchange (GEX)

**Purpose.** Give out the gifts at random.
**Roles involved.** Host.

### F-GEX-1 Draw the gift exchange

**Description.** The first spin picks, at random, the family that goes first. From then on, each spin lands on a number, which is the gift to be handed out to the family being called. The screen shows the gift's number and the family that gave it: name, address and photo. That giving family is called next.

**Roles.** Host

**Business rules.**

- BR-GEX-1 The number drawn is the gift to hand out, never the family that receives it. The only exception is the first spin, which picks the family that goes first.
- BR-GEX-2 Only families that brought a gift receive one, and each receives exactly one.
- BR-GEX-3 The first family is picked at random among the families with a gift, and that pick is recorded like any draw. After that, the family whose gift was just drawn is called next, one spin each. The exchange has started once the first family is picked. Before each spin the screen shows the family being called: its number, name and photo.
- BR-GEX-4 A family does not receive its own gift ([D-7](09-defaults-open-questions-and-decisions.md)).
- BR-GEX-5 A gift that was handed out cannot be drawn again.
- BR-GEX-6 The first family's gift is not in any spin until it is the only one left, so the last family called receives it. Drawn earlier, it would call a family that already has its gift while others still wait.
- BR-GEX-7 The exchange needs at least two gifts to start.

**Acceptance criteria.**

- **Scenario: The first family is picked**
  Given only #1, #3, #5 and #8 brought gifts and the exchange has not started
  When the Host spins
  Then #1, #3, #5 or #8 is called first, each with the same chance
- **Scenario: A gift is drawn**
  Given only #1, #3, #5 and #8 brought gifts, and #5 is called first
  When the Host spins
  Then the result is gift 1, 3 or 8, each with the same chance, the giving family's photo is shown, and that gift is marked as received by #5
- **Scenario: The picked family is next**
  Given #5 was called and gift 8 was drawn
  When the Host continues
  Then #8 is called
- **Scenario: The last family receives the first family's gift**
  Given only #1, #5 and #8 brought gifts, #5 went first and received gift 8, and #8 received gift 1
  When #1 is called and the Host spins
  Then the result is gift 5, and the exchange is finished
- **Scenario: Only one gift**
  Given only #4 brought a gift
  When the Host tries to start the exchange
  Then the product refuses and says at least two gifts are needed

## 5.3 Raffle (RAF)

**Purpose.** Give out the raffle prizes at random to families that brought a gift.
**Roles involved.** Host.

### F-RAF-1 Raffle prizes

**Description.** The Host lists the prizes before the raffle: a name and how many there are.

**Roles.** Host

**Business rules.**

- BR-RAF-1 A prize has a name and a quantity of 1 or more.
- BR-RAF-2 A prize that already has a winner cannot be removed.

**Acceptance criteria.**

- **Scenario: Prize with several winners**
  Given the prize "Rice cooker" with quantity 2
  When one winner was drawn
  Then one "Rice cooker" is left to draw
- **Scenario: Prize already won**
  Given "Rice cooker" has a winner
  When the Host tries to remove it
  Then the product refuses and keeps the prize and its winner

### F-RAF-2 Draw a raffle winner

**Description.** The Host picks a prize and spins the roulette. It lands on the winning family, and the screen celebrates with its number, name, address and photo.

**Roles.** Host

**Business rules.**

- BR-RAF-3 Only families that brought a gift are in the raffle.
- BR-RAF-4 Each of them has exactly one entry.
- BR-RAF-5 A family that won a prize leaves the raffle ([D-8](09-defaults-open-questions-and-decisions.md)).
- BR-RAF-6 When the winner has already left the venue, the Host can spin again for the same prize, as often as needed. The family that left is out of the raffle for every later spin, and the roulette no longer shows its number. The raffle screen does not announce this. The first result stays in the record of draws, marked "spun again".
- BR-RAF-7 Only the latest result can be spun again. When no other family is left to draw, the result stays.

**Acceptance criteria.**

- **Scenario: Only families with gifts**
  Given #1 and #3 each brought a gift and #2 brought none
  When the Host spins for a prize
  Then the winner is #1 or #3, each with the same chance
- **Scenario: Nobody left**
  Given every family with a gift has already won
  When the Host tries to spin
  Then the product refuses and says no entries are left
- **Scenario: The winner has already left**
  Given #5 won the "Rice cooker" but has left the venue
  When the Host spins again for this prize
  Then another family wins the "Rice cooker", #5 is in no later spin, and the record of draws shows both results
