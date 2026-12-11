import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import ServiceMenuBlock from "@/components/blocks/ServiceMenuBlock";
import type { ServiceMenuBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<ServiceMenuBlockProps>("services", "service-menu");

describe("ServiceMenuBlock", () => {
  it("shows its content", () => {
    render(<ServiceMenuBlock block={block} />);
    expect(screen.getAllByRole("checkbox")).toHaveLength(block.services.length);
  });
});
