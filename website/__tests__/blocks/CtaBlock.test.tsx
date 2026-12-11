import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import CtaBlock from "@/components/blocks/CtaBlock";
import type { CtaBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<CtaBlockProps>("home", "cta");

describe("CtaBlock", () => {
  it("shows its content", () => {
    render(<CtaBlock block={block} />);
    expect(screen.getByLabelText(block.inputLabel)).toBeInTheDocument();
    expect(screen.getByText(block.noteEmpty)).toBeInTheDocument();
  });
});
