import { Rail } from "@/components/Gallery";
import Title from "@/components/ui/title";
import type { CampaignBlockProps } from "@/typings/blocks";

export default function CampaignBlock({ block }: { block: CampaignBlockProps }) {
  return (
    <section className="campaign">
      <p className="campaign-tag">{block.tag}</p>
      <div>
        <Title lines={block.title} />
        <p data-in="">{block.body}</p>
      </div>
      <div className="campaign-rail"><Rail label={block.railLabel} shape="stagger" items={block.items} /></div>
    </section>
  );
}
