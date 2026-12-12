import { beforeEach, describe, expect, it } from "vitest";
import {
  AddressAlreadyCheckedInError,
  type AttendanceRefusedError,
} from "../../domain/errors";
import type { Family } from "../../domain/Family";
import type { FamilyEditor } from "../../domain/FamilyEditor";
import { InMemoryAttendanceRegisterRepository } from "../../infra/in-memory/InMemoryAttendanceRegisterRepository";
import { InMemoryFamilyPhotoStore } from "../../infra/in-memory/InMemoryFamilyPhotoStore";
import { InMemoryFamilyRepository } from "../../infra/in-memory/InMemoryFamilyRepository";
import { AttendanceService } from "../AttendanceService";

const STAFF: FamilyEditor = { kind: "staff" };
const NOW = new Date("2026-12-31T18:00:00Z");
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);

function refusal(error: AttendanceRefusedError["refusal"]) {
  return expect.objectContaining({ refusal: error });
}

describe("AttendanceService", () => {
  let service: AttendanceService;

  beforeEach(() => {
    let passCount = 0;
    service = new AttendanceService({
      families: new InMemoryFamilyRepository(),
      photos: new InMemoryFamilyPhotoStore(),
      registers: new InMemoryAttendanceRegisterRepository(),
      passes: {
        next: () => {
          passCount += 1;
          return `pass-${passCount}`;
        },
      },
      now: () => NOW,
    });
  });

  async function checkIn(
    lot: string,
    isSharedAddressConfirmed = false,
  ): Promise<Family> {
    const { family } = await service.checkIn({
      name: "Dela Cruz - Bonifacio Family",
      block: "10",
      lot,
      isSharedAddressConfirmed,
    });
    return family;
  }

  it("numbers families from 1 in order of check-in (BR-ATT-1)", async () => {
    expect((await checkIn("1")).number).toBe(1);
    expect((await checkIn("2")).number).toBe(2);
  });

  it("never gives a removed family's number to another (BR-ATT-2)", async () => {
    await checkIn("1");
    await checkIn("2");
    await service.removeFamily(2);

    expect((await checkIn("3")).number).toBe(3);
  });

  it("warns about a shared address before saving anything (BR-ATT-4)", async () => {
    await checkIn("12");

    const secondCheckIn = checkIn("Lot 012");

    await expect(secondCheckIn).rejects.toBeInstanceOf(
      AddressAlreadyCheckedInError,
    );
    await expect(secondCheckIn).rejects.toMatchObject({
      families: [{ number: 1 }],
    });
    expect(await service.listFamilies()).toHaveLength(1);
  });

  it("lets a second family at the address continue after the warning (BR-ATT-4)", async () => {
    await checkIn("12");
    expect((await checkIn("12", true)).number).toBe(2);
  });

  it("removes a check-in only before the first draw, but still corrects it after (BR-ATT-12)", async () => {
    await checkIn("1");
    await service.closeRemovals();

    await expect(service.removeFamily(1)).rejects.toEqual(
      refusal("removals-closed"),
    );
    const corrected = await service.correctDetails({
      number: 1,
      name: "Reyes Family",
      block: "3",
      lot: "4",
    });
    expect(corrected.name).toBe("Reyes Family");
  });

  it("takes a photo only after an adult agreed, and records when (BR-ATT-8)", async () => {
    await checkIn("1");
    await expect(service.savePhoto(1, JPEG, STAFF)).rejects.toEqual(
      refusal("photo-not-agreed"),
    );

    const agreed = await service.recordPhotoDecision(1, "agreed", STAFF);
    expect(agreed.toProps().photoDecidedAt).toEqual(NOW);
    expect(agreed.photoStatus).toBe("missing");

    const photographed = await service.savePhoto(1, JPEG, STAFF);
    expect(photographed.photoStatus).toBe("taken");
  });

  it("replaces the old photo when it is retaken (BR-ATT-7)", async () => {
    await checkIn("1");
    await service.recordPhotoDecision(1, "agreed", STAFF);
    await service.savePhoto(1, JPEG, STAFF);
    const retaken = new Uint8Array([0xff, 0xd8, 0xff, 0x01]);
    await service.savePhoto(1, retaken, STAFF);

    expect(await service.findPhoto(1)).toEqual(retaken);
  });

  it("deletes the photo when the family declines or asks for it (BR-ATT-8, BR-ATT-14)", async () => {
    await checkIn("1");
    await service.recordPhotoDecision(1, "agreed", STAFF);
    await service.savePhoto(1, JPEG, STAFF);

    const declined = await service.recordPhotoDecision(1, "declined", STAFF);

    expect(declined.photoStatus).toBe("declined");
    expect(await service.findPhoto(1)).toBeNull();
  });

  it("refuses a file that is not a JPEG", async () => {
    await checkIn("1");
    await service.recordPhotoDecision(1, "agreed", STAFF);
    await expect(
      service.savePhoto(1, new Uint8Array([1, 2, 3]), STAFF),
    ).rejects.toEqual(refusal("not-a-jpeg"));
  });

  it("refuses a late gift once the exchange has started (BR-ATT-11)", async () => {
    await checkIn("1");
    await service.closeGifts();
    await expect(service.recordGift(1, "brought", STAFF)).rejects.toEqual(
      refusal("gifts-closed"),
    );
  });

  it("lets a check-in pass edit only its own family, and only until it is finished", async () => {
    await checkIn("1");
    await checkIn("2");
    const firstPass: FamilyEditor = { kind: "check-in", pass: "pass-1" };

    const family = await service.recordGift(1, "brought", firstPass);
    expect(family.gift).toBe("brought");
    await expect(service.recordGift(2, "brought", firstPass)).rejects.toEqual(
      refusal("not-allowed"),
    );

    await service.finishCheckIn(1, "pass-1");
    await expect(service.recordGift(1, "none", firstPass)).rejects.toEqual(
      refusal("not-allowed"),
    );
  });

  it("starts again from 1 with everything open after clearing (BR-GEN-6)", async () => {
    await checkIn("1");
    await service.closeGifts();
    await service.closeRemovals();

    await service.clear();

    expect((await checkIn("1")).number).toBe(1);
    await expect(
      service.recordGift(1, "brought", STAFF),
    ).resolves.toBeDefined();
  });

  it("finds a family by number, name or address", async () => {
    const family = await checkIn("12");
    for (const searchText of ["#1", "bonifacio", "block 10", "lot 12", ""]) {
      expect(family.matches(searchText)).toBe(true);
    }
    expect(family.matches("santos")).toBe(false);
  });
});
