// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Roulette } from "../roulette";

function stubReducedMotion(matches: boolean) {
  vi.stubGlobal("matchMedia", () => ({ matches }));
}

describe("Roulette", () => {
  beforeEach(() => stubReducedMotion(true));
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it.each([
    [[7], 7],
    [[1, 8], 8],
    [[1, 3, 5, 8], 5],
    [Array.from({ length: 300 }, (_, index) => index + 1), 257],
  ])("stops on the given result and then says so", async (entries, result) => {
    const onSettled = vi.fn();
    render(
      <Roulette entries={entries} result={result} onSettled={onSettled} />,
    );

    await vi.waitFor(() => expect(onSettled).toHaveBeenCalledOnce());
    const hub = screen.getByRole("img").querySelector(":scope > text");
    await vi.waitFor(() => expect(hub).toHaveTextContent(String(result)));
  });

  it("waits without a number until there is a result", () => {
    render(<Roulette entries={[1, 2]} result={null} onSettled={vi.fn()} />);
    const hub = screen.getByRole("img").querySelector(":scope > text");
    expect(hub).toHaveTextContent("?");
  });
});
