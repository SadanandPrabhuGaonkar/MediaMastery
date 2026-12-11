import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import HeroBlock from "@/components/blocks/HeroBlock";
import type { HeroBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<HeroBlockProps>("home", "hero");

describe("HeroBlock", () => {
  it("shows its content", () => {
    render(<HeroBlock block={block} />);
    expect(screen.getByText(block.lead)).toBeInTheDocument();
    for (const w of block.works) expect(screen.getByText(w.title)).toBeInTheDocument();
  });
});
