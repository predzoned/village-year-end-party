import { beforeAll, describe, expect, it } from "vitest";
import {
  createDatabaseSession,
  type DatabaseSession,
} from "@/kernel/server/db/database";
import { createTestDatabase } from "@/kernel/server/db/test-database";
import { AttendanceService } from "../../../application/AttendanceService";
import { CryptoCheckInPassGenerator } from "../../crypto/CryptoCheckInPassGenerator";
import { DrizzleAttendanceRegisterRepository } from "../DrizzleAttendanceRegisterRepository";
import { DrizzleFamilyPhotoStore } from "../DrizzleFamilyPhotoStore";
import { DrizzleFamilyRepository } from "../DrizzleFamilyRepository";

const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x7f]);

describe("attendance stored in Postgres", () => {
  let session: DatabaseSession;
  let service: AttendanceService;

  beforeAll(async () => {
    session = createDatabaseSession(await createTestDatabase());
    service = new AttendanceService({
      families: new DrizzleFamilyRepository(session.current),
      photos: new DrizzleFamilyPhotoStore(session.current),
      registers: new DrizzleAttendanceRegisterRepository(session.current),
      passes: new CryptoCheckInPassGenerator(),
      now: () => new Date(),
    });
  });

  it("gives every family its own number when many check in at once, and reads everything back", async () => {
    const lots = Array.from({ length: 20 }, (_, index) => String(index + 1));
    await Promise.all(
      lots.map((lot) =>
        session.runExclusively(() =>
          service.checkIn({
            name: "Santos Family",
            block: "1",
            lot,
            isSharedAddressConfirmed: false,
          }),
        ),
      ),
    );

    const numbers = (await service.listFamilies()).map(({ number }) => number);
    expect(numbers).toEqual(lots.map(Number));
  });

  it("stores and deletes a photo's exact bytes", async () => {
    await service.recordPhotoDecision(1, "agreed", { kind: "staff" });
    await service.savePhoto(1, JPEG, { kind: "staff" });
    const stored = await service.findPhoto(1);
    expect(stored && [...stored]).toEqual([...JPEG]);
    expect((await service.findFamily(1))?.photoStatus).toBe("taken");

    await service.recordPhotoDecision(1, "declined", { kind: "staff" });
    expect(await service.findPhoto(1)).toBeNull();
  });

  it("clears families, photos and the number count", async () => {
    await service.clear();
    expect(await service.listFamilies()).toEqual([]);
    expect((await service.loadRegister()).lastNumber).toBe(0);
  });
});
