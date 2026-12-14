import type { AttendanceDto } from "../contracts/family-dto";

export function AttendanceSummary({
  attendance,
}: {
  attendance: AttendanceDto;
}) {
  return (
    <p className="text-lg text-muted-foreground">
      {attendance.checkedInCount} checked in, {attendance.giftCount} with a
      gift.
      {attendance.unrecordedGiftCount > 0
        ? ` ${attendance.unrecordedGiftCount} still need their gift recorded.`
        : null}
      {attendance.missingPhotoCount > 0
        ? ` ${attendance.missingPhotoCount} still need a photo.`
        : null}
    </p>
  );
}
