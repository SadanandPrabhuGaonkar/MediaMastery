import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import ShowreelBlock from "@/components/blocks/ShowreelBlock";
import type { ShowreelBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

const block = blockFrom<ShowreelBlockProps>("home", "showreel");

describe("ShowreelBlock", () => {
  it("shows its content", () => {
    const { container } = render(<ShowreelBlock block={block} />);
    expect(container.querySelector("video")).toHaveProperty("muted", true);
  });
});
