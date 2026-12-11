import { ErrorBoundary } from "react-error-boundary";

import CampaignBlock from "@/components/blocks/CampaignBlock";
import ContactFormBlock from "@/components/blocks/ContactFormBlock";
import ContactWaysBlock from "@/components/blocks/ContactWaysBlock";
import CtaBlock from "@/components/blocks/CtaBlock";
import FeaturedWorkBlock from "@/components/blocks/FeaturedWorkBlock";
import FiguresBlock from "@/components/blocks/FiguresBlock";
import HeroBlock from "@/components/blocks/HeroBlock";
import LegalBlock from "@/components/blocks/LegalBlock";
import ManifestoBlock from "@/components/blocks/ManifestoBlock";
import NextProjectBlock from "@/components/blocks/NextProjectBlock";
import NotFoundBlock from "@/components/blocks/NotFoundBlock";
import PageHeadBlock from "@/components/blocks/PageHeadBlock";
import PartnersBlock from "@/components/blocks/PartnersBlock";
import PosterPullBlock from "@/components/blocks/PosterPullBlock";
import ProcessBlock from "@/components/blocks/ProcessBlock";
import ProjectBodyBlock from "@/components/blocks/ProjectBodyBlock";
import ProjectGalleryBlock from "@/components/blocks/ProjectGalleryBlock";
import ProjectHeadBlock from "@/components/blocks/ProjectHeadBlock";
import ProjectHeroBlock from "@/components/blocks/ProjectHeroBlock";
import ProjectOverviewBlock from "@/components/blocks/ProjectOverviewBlock";
import ProjectResultsBlock from "@/components/blocks/ProjectResultsBlock";
import ServiceMenuBlock from "@/components/blocks/ServiceMenuBlock";
import ServicesBlock from "@/components/blocks/ServicesBlock";
import ShowreelBlock from "@/components/blocks/ShowreelBlock";
import SimilarWorkBlock from "@/components/blocks/SimilarWorkBlock";
import TeamBlock from "@/components/blocks/TeamBlock";
import TestimonialsBlock from "@/components/blocks/TestimonialsBlock";
import ThankYouBlock from "@/components/blocks/ThankYouBlock";
import WhyFramesBlock from "@/components/blocks/WhyFramesBlock";
import WorkListBlock from "@/components/blocks/WorkListBlock";
import type * as T from "@/typings/blocks";
import type { DynamicZoneProps } from "@/typings/common";

interface Props { blocks?: DynamicZoneProps[]; page: T.PageBlock["page"] }

const FullBlockRendererPages = ({ blocks, page }: Props) => {
  if (!blocks?.length) return null;

  const getComponent = (block: DynamicZoneProps) => {
    switch (block.__component) {
      case "blocks.campaign":
        return <CampaignBlock block={block as unknown as T.CampaignBlockProps} />;
      case "blocks.contact-form":
        return <ContactFormBlock block={block as unknown as T.ContactFormBlockProps} />;
      case "blocks.contact-ways":
        return <ContactWaysBlock block={block as unknown as T.ContactWaysBlockProps} />;
      case "blocks.cta":
        return <CtaBlock block={block as unknown as T.CtaBlockProps} />;
      case "blocks.featured-work":
        return <FeaturedWorkBlock block={block as unknown as T.FeaturedWorkBlockProps} />;
      case "blocks.figures":
        return <FiguresBlock block={block as unknown as T.FiguresBlockProps} />;
      case "blocks.hero":
        return <HeroBlock block={block as unknown as T.HeroBlockProps} />;
      case "blocks.legal":
        return <LegalBlock block={block as unknown as T.LegalBlockProps} />;
      case "blocks.manifesto":
        return <ManifestoBlock block={block as unknown as T.ManifestoBlockProps} />;
      case "blocks.next-project":
        return <NextProjectBlock block={block as unknown as T.NextProjectBlockProps} />;
      case "blocks.not-found":
        return <NotFoundBlock block={block as unknown as T.NotFoundBlockProps} />;
      case "blocks.page-head":
        return <PageHeadBlock block={block as unknown as T.PageHeadBlockProps} />;
      case "blocks.partners":
        return <PartnersBlock block={block as unknown as T.PartnersBlockProps} />;
      case "blocks.poster-pull":
        return <PosterPullBlock block={block as unknown as T.PosterPullBlockProps} />;
      case "blocks.process":
        return <ProcessBlock block={block as unknown as T.ProcessBlockProps} />;
      case "blocks.project-body":
        return <ProjectBodyBlock block={block as unknown as T.ProjectBodyBlockProps} page={page} />;
      case "blocks.project-gallery":
        return <ProjectGalleryBlock block={block as unknown as T.ProjectGalleryBlockProps} />;
      case "blocks.project-head":
        return <ProjectHeadBlock block={block as unknown as T.ProjectHeadBlockProps} />;
      case "blocks.project-hero":
        return <ProjectHeroBlock block={block as unknown as T.ProjectHeroBlockProps} />;
      case "blocks.project-overview":
        return <ProjectOverviewBlock block={block as unknown as T.ProjectOverviewBlockProps} />;
      case "blocks.project-results":
        return <ProjectResultsBlock block={block as unknown as T.ProjectResultsBlockProps} />;
      case "blocks.service-menu":
        return <ServiceMenuBlock block={block as unknown as T.ServiceMenuBlockProps} />;
      case "blocks.services":
        return <ServicesBlock block={block as unknown as T.ServicesBlockProps} />;
      case "blocks.similar-work":
        return <SimilarWorkBlock block={block as unknown as T.SimilarWorkBlockProps} />;
      case "blocks.showreel":
        return <ShowreelBlock block={block as unknown as T.ShowreelBlockProps} />;
      case "blocks.testimonials":
        return <TestimonialsBlock block={block as unknown as T.TestimonialsBlockProps} />;
      case "blocks.team":
        return <TeamBlock block={block as unknown as T.TeamBlockProps} />;
      case "blocks.thank-you":
        return <ThankYouBlock block={block as unknown as T.ThankYouBlockProps} />;
      case "blocks.why-frames":
        return <WhyFramesBlock block={block as unknown as T.WhyFramesBlockProps} />;
      case "blocks.work-list":
        return <WorkListBlock block={block as unknown as T.WorkListBlockProps} />;
      case "blocks.global-area": {
        const nested = block.Stacks as undefined | { Blocks?: DynamicZoneProps[] };
        return <FullBlockRendererPages blocks={nested?.Blocks} page={page} />;
      }
      default:
        return null;
    }
  };

  return (
    <>
      {blocks.map((block, index) => (
        <ErrorBoundary key={`${block.__component}-${String(block.id)}-${index}`} fallback={null}>
          {getComponent(block)}
        </ErrorBoundary>
      ))}
    </>
  );
};

export default FullBlockRendererPages;
