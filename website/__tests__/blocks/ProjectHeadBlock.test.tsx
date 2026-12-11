import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import ProjectHeadBlock from "@/components/blocks/ProjectHeadBlock";
import type { ProjectHeadBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<ProjectHeadBlockProps>("transforming-goa", "project-head");

describe("ProjectHeadBlock", () => {
  it("shows its content", () => {
    render(<ProjectHeadBlock block={block} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(block.title);
    // this project has no logo, so no empty picture is drawn
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
