import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import CampaignBlock from "@/components/blocks/CampaignBlock";
import type { CampaignBlockProps } from "@/typings/blocks";
import { blockFrom } from "./helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const block = blockFrom<CampaignBlockProps>("transforming-goa", "campaign");

describe("CampaignBlock", () => {
  it("shows its content", () => {
    render(<CampaignBlock block={block} />);
    expect(screen.getByText(block.tag)).toBeInTheDocument();
    expect(screen.getByText(block.body)).toBeInTheDocument();
  });
});
