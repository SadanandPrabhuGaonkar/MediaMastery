import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import WhyFramesBlock from "@/components/blocks/WhyFramesBlock";
import type { WhyFramesBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<WhyFramesBlockProps>("why", "why-frames");

describe("WhyFramesBlock", () => {
  it("shows its content", () => {
    render(<WhyFramesBlock block={block} />);
    for (const f of block.frames) expect(screen.getByRole("img", { name: f.image.alternativeText! })).toBeInTheDocument();
  });
});
