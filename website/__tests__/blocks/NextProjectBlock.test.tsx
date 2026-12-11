import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import NextProjectBlock from "@/components/blocks/NextProjectBlock";
import type { NextProjectBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<NextProjectBlockProps>("transforming-goa", "next-project");

describe("NextProjectBlock", () => {
  it("shows its content", () => {
    render(<NextProjectBlock block={block} />);
    expect(screen.getByText(block.title)).toBeInTheDocument();
  });
});
