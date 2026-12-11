import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import ThankYouBlock from "@/components/blocks/ThankYouBlock";
import type { ThankYouBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<ThankYouBlockProps>("thank-you", "thank-you");

describe("ThankYouBlock", () => {
  it("shows its content", () => {
    render(<ThankYouBlock block={block} />);
    expect(screen.getByText(block.lead)).toBeInTheDocument();
    expect(screen.getByText(block.fallbackBrand)).toBeInTheDocument();
  });
});
