import { beforeEach, describe, expect, it, vi } from "vitest";
import { showFamilyPhotoRoute } from "../routes";

const { getFamilyPhoto, isStaffAreaUnlocked } = vi.hoisted(() => ({
  getFamilyPhoto: vi.fn(),
  isStaffAreaUnlocked: vi.fn(),
}));

vi.mock("../server", () => ({ getFamilyPhoto }));
vi.mock("@/features/staff-access", () => ({ isStaffAreaUnlocked }));

function requestPhoto(number: string): Promise<Response> {
  return showFamilyPhotoRoute(new Request("http://localhost/api/photos/1"), {
    params: Promise.resolve({ number }),
  });
}

describe("showFamilyPhotoRoute", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    isStaffAreaUnlocked.mockResolvedValue(true);
  });

  it("shows no photo while the staff area is locked", async () => {
    isStaffAreaUnlocked.mockResolvedValue(false);
    expect((await requestPhoto("1")).status).toBe(401);
    expect(getFamilyPhoto).not.toHaveBeenCalled();
  });

  it("answers 404 for a missing photo or a number that makes no sense", async () => {
    getFamilyPhoto.mockResolvedValue(null);
    expect((await requestPhoto("1")).status).toBe(404);
    expect((await requestPhoto("abc")).status).toBe(404);
  });

  it("sends the photo and forbids keeping a copy", async () => {
    getFamilyPhoto.mockResolvedValue(new Uint8Array([0xff, 0xd8]));
    const response = await requestPhoto("1");
    expect(response.headers.get("content-type")).toBe("image/jpeg");
    expect(response.headers.get("cache-control")).toContain("no-store");
  });
});
