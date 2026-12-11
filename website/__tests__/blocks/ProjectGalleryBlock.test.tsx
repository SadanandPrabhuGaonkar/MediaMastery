import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import ProjectGalleryBlock from "@/components/blocks/ProjectGalleryBlock";
import type { ProjectGalleryBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<ProjectGalleryBlockProps>("transforming-goa", "project-gallery");

describe("ProjectGalleryBlock", () => {
  it("shows its content", () => {
    render(<ProjectGalleryBlock block={block} />);
    expect(screen.getByText(block.lead)).toBeInTheDocument();
  });
});
