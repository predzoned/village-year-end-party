export type FamilyEditor =
  | { kind: "staff" }
  | { kind: "check-in"; pass: string };
