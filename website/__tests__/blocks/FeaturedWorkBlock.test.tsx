import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import FeaturedWorkBlock from "@/components/blocks/FeaturedWorkBlock";
import type { FeaturedWorkBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<FeaturedWorkBlockProps>("home", "featured-work");

describe("FeaturedWorkBlock", () => {
  it("shows its content", () => {
    render(<FeaturedWorkBlock block={block} />);
    expect(screen.getByText(block.linkLabel)).toBeInTheDocument();
    for (const w of block.works) expect(screen.getByText(w.title)).toBeInTheDocument();
  });
});
