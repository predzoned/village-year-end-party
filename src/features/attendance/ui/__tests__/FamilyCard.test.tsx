// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { FamilyCard } from "../FamilyCard";

const FAMILY = {
  number: 2,
  name: "Reyes Family",
  block: "10",
  lot: "12",
  photoUrl: null,
  isShownByNameOnly: false,
};

afterEach(cleanup);

describe("FamilyCard", () => {
  it("shows the number, name and address", () => {
    render(<FamilyCard family={FAMILY} />);
    expect(screen.getByText("#2 Reyes Family")).toBeInTheDocument();
    expect(screen.getByText("Block 10 Lot 12")).toBeInTheDocument();
  });

  it("shows a family that declined the photo by number and name only (BR-ATT-8)", () => {
    render(<FamilyCard family={{ ...FAMILY, isShownByNameOnly: true }} />);
    expect(screen.getByText("#2 Reyes Family")).toBeInTheDocument();
    expect(screen.queryByText("Block 10 Lot 12")).not.toBeInTheDocument();
  });
});
