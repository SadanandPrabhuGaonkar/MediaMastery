import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import FiguresBlock from "@/components/blocks/FiguresBlock";
import type { FiguresBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<FiguresBlockProps>("home", "figures");

describe("FiguresBlock", () => {
  it("shows its content", () => {
    render(<FiguresBlock block={block} />);
    for (const f of block.figures) expect(screen.getByText(`${f.value}+`)).toBeInTheDocument();
  });
});
