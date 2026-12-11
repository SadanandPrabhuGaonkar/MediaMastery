import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import LegalBlock from "@/components/blocks/LegalBlock";
import type { LegalBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<LegalBlockProps>("privacy", "legal");

describe("LegalBlock", () => {
  it("shows its content", () => {
    render(<LegalBlock block={block} />);
    for (const s of block.sections) expect(screen.getByRole("heading", { name: s.heading })).toBeInTheDocument();
    expect(screen.getByText(block.note)).toBeInTheDocument();
  });
});
