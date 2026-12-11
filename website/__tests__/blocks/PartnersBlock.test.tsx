import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import PartnersBlock from "@/components/blocks/PartnersBlock";
import type { PartnersBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<PartnersBlockProps>("home", "partners");

describe("PartnersBlock", () => {
  it("shows its content", () => {
    render(<PartnersBlock block={block} />);
    expect(document.querySelectorAll("img")).toHaveLength(block.logos.length * 2);
  });
});
