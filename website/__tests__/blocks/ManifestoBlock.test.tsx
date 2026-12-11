import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import ManifestoBlock from "@/components/blocks/ManifestoBlock";
import type { ManifestoBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<ManifestoBlockProps>("why", "manifesto");

describe("ManifestoBlock", () => {
  it("shows its content", () => {
    render(<ManifestoBlock block={block} />);
    expect(document.querySelectorAll("p > span")).toHaveLength(block.text.split(" ").length);
    expect(document.body.textContent).not.toContain("*");
  });
});
