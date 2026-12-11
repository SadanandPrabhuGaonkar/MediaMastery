import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import TeamBlock from "@/components/blocks/TeamBlock";
import type { TeamBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<TeamBlockProps>("why", "team");

describe("TeamBlock", () => {
  it("shows its content", () => {
    render(<TeamBlock block={block} />);
    expect(screen.getAllByRole("img")).toHaveLength(block.people.length);
    for (const p of block.people) expect(screen.getAllByText(p.name).length).toBeGreaterThan(0);
  });
});
