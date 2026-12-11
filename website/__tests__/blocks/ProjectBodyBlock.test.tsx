import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import ProjectBodyBlock from "@/components/blocks/ProjectBodyBlock";
import type { ProjectBodyBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<ProjectBodyBlockProps>("transforming-goa", "project-body");

describe("ProjectBodyBlock", () => {
  it("shows its content", () => {
    render(<ProjectBodyBlock block={block} page="transforming-goa" />);
    for (const s of block.sections) expect(screen.getByRole("button", { name: s.label })).toBeInTheDocument();
  });
});
