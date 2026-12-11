import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import PageHeadBlock from "@/components/blocks/PageHeadBlock";
import type { PageHeadBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<PageHeadBlockProps>("work", "page-head");

describe("PageHeadBlock", () => {
  it("shows its content", () => {
    render(<PageHeadBlock block={block} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(block.title);
    expect(screen.getByText(block.lead)).toBeInTheDocument();
  });
});
