import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import NotFoundBlock from "@/components/blocks/NotFoundBlock";
import type { NotFoundBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<NotFoundBlockProps>("not-found", "not-found");

describe("NotFoundBlock", () => {
  it("shows its content", () => {
    render(<NotFoundBlock block={block} />);
    expect(screen.getByText(block.lead)).toBeInTheDocument();
    expect(screen.getByText(block.restoreLabel)).toBeInTheDocument();
  });
});
