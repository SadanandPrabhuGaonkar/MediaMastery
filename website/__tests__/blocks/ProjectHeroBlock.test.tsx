import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import ProjectHeroBlock from "@/components/blocks/ProjectHeroBlock";
import type { ProjectHeroBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<ProjectHeroBlockProps>("transforming-goa", "project-hero");

describe("ProjectHeroBlock", () => {
  it("shows its content", () => {
    render(<ProjectHeroBlock block={block} />);
    expect(document.querySelector("img")).toBeInTheDocument();
  });
});
