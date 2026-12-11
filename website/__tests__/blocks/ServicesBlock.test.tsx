import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import ServicesBlock from "@/components/blocks/ServicesBlock";
import type { ServicesBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<ServicesBlockProps>("home", "services");

describe("ServicesBlock", () => {
  it("shows its content", () => {
    render(<ServicesBlock block={block} />);
    expect(screen.getAllByRole("button")).toHaveLength(block.services.length);
  });
});
