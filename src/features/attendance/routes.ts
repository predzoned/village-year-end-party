import "server-only";
import { isStaffAreaUnlocked } from "@/features/staff-access";
import { familyNumberSchema } from "./contracts/family-dto";
import { getFamilyPhoto } from "./server";

type PhotoRouteContext = { params: Promise<{ number: string }> };

export async function showFamilyPhotoRoute(
  _request: Request,
  { params }: PhotoRouteContext,
): Promise<Response> {
  if (!(await isStaffAreaUnlocked())) {
    return new Response("Enter the staff PIN first.", { status: 401 });
  }

  const number = familyNumberSchema.safeParse(Number((await params).number));
  const jpeg = number.success ? await getFamilyPhoto(number.data) : null;
  if (!jpeg) return new Response("No photo.", { status: 404 });

  return new Response(new Uint8Array(jpeg), {
    headers: {
      "content-type": "image/jpeg",
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
