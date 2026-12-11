import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import WorkListBlock from "@/components/blocks/WorkListBlock";
import type { WorkListBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<WorkListBlockProps>("work", "work-list");

describe("WorkListBlock", () => {
  it("shows its content", () => {
    render(<WorkListBlock block={block} />);
    expect(screen.getByRole("button", { name: block.allLabel })).toBeInTheDocument();
    expect(screen.getByText(block.works[0].text)).toBeInTheDocument();
  });
});
