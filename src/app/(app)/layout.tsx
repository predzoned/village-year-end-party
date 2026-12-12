import { StaffNav } from "../_components/StaffNav";

// Families' details change at runtime, so staff pages are never prerendered.
export const dynamic = "force-dynamic";

// No guard here: every page checks the staff PIN itself, because a layout does not run again on every navigation.
export default function StaffLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <StaffNav />
      {children}
    </>
  );
}
