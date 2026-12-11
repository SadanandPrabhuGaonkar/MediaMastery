import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import ProjectOverviewBlock from "@/components/blocks/ProjectOverviewBlock";
import type { ProjectOverviewBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<ProjectOverviewBlockProps>("transforming-goa", "project-overview");

describe("ProjectOverviewBlock", () => {
  it("shows its content", () => {
    render(<ProjectOverviewBlock block={block} />);
    for (const x of block.scope) expect(screen.getByText(x)).toBeInTheDocument();
  });
});
