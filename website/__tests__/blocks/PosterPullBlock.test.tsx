import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import PosterPullBlock from "@/components/blocks/PosterPullBlock";
import type { PosterPullBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<PosterPullBlockProps>("home", "poster-pull");

describe("PosterPullBlock", () => {
  it("shows its content", () => {
    render(<PosterPullBlock block={block} />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Tear off the ordinary");
    expect(screen.getByText(block.revealTitle)).toBeInTheDocument();
  });
});
