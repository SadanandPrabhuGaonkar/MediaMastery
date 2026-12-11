import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import ProcessBlock from "@/components/blocks/ProcessBlock";
import type { ProcessBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<ProcessBlockProps>("why", "process");

describe("ProcessBlock", () => {
  it("shows its content", () => {
    render(<ProcessBlock block={block} />);
    for (const s of block.steps) expect(screen.getByRole("heading", { name: s.name })).toBeInTheDocument();
  });
});
