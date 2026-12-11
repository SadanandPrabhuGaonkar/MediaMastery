import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import SimilarWorkBlock from "@/components/blocks/SimilarWorkBlock";
import type { SimilarWorkBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<SimilarWorkBlockProps>("transforming-goa", "similar-work");

describe("SimilarWorkBlock", () => {
  it("shows its content", () => {
    render(<SimilarWorkBlock block={block} />);
    expect(document.querySelectorAll("img")).toHaveLength(block.logos.length * 2);
  });
});
