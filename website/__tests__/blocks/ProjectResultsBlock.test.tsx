import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import ProjectResultsBlock from "@/components/blocks/ProjectResultsBlock";
import type { ProjectResultsBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<ProjectResultsBlockProps>("transforming-goa", "project-results");

describe("ProjectResultsBlock", () => {
  it("shows its content", () => {
    render(<ProjectResultsBlock block={block} />);
    expect(screen.getByText(block.lead)).toBeInTheDocument();
  });
});
