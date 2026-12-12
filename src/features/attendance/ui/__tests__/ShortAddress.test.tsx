// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ShortAddress } from "../ShortAddress";

const FAMILY = { block: "99", lot: "100", isShownByNameOnly: false };

afterEach(cleanup);

describe("ShortAddress", () => {
  it("shortens Block 99 Lot 100 to B99 L100 (BR-GEN-4)", () => {
    const { container } = render(<ShortAddress family={FAMILY} />);
    expect(container).toHaveTextContent("(B99 L100)");
  });

  it("shows nothing for a family that declined the photo (BR-ATT-8)", () => {
    const { container } = render(
      <ShortAddress family={{ ...FAMILY, isShownByNameOnly: true }} />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
