import type { Schema, Struct } from '@strapi/strapi';

export interface BlocksCampaign extends Struct.ComponentSchema {
  collectionName: 'components_blocks_campaign';
  info: {
    displayName: 'Campaign';
  };
  attributes: {
    body: Schema.Attribute.Text;
    items: Schema.Attribute.Component<'parts.campaign-items', true>;
    railLabel: Schema.Attribute.String;
    tag: Schema.Attribute.String;
    title: Schema.Attribute.Text;
  };
}

export interface BlocksContactForm extends Struct.ComponentSchema {
  collectionName: 'components_blocks_contact_form';
  info: {
    displayName: 'Contact Form';
  };
  attributes: {
    errors: Schema.Attribute.Component<'parts.contact-form-errors', false>;
    fields: Schema.Attribute.Component<'parts.contact-form-fields', false>;
    legend: Schema.Attribute.String;
    preview: Schema.Attribute.Component<'parts.contact-form-preview', false>;
    requiredNote: Schema.Attribute.String;
    services: Schema.Attribute.Relation<'oneToMany', 'api::service.service'>;
    submitLabel: Schema.Attribute.String;
  };
}

export interface BlocksContactWays extends Struct.ComponentSchema {
  collectionName: 'components_blocks_contact_ways';
  info: {
    displayName: 'Contact Ways';
  };
  attributes: {
    icon: Schema.Attribute.Media<'images'>;
    iconAlt: Schema.Attribute.String;
    label: Schema.Attribute.String;
    mapLat: Schema.Attribute.Float;
    mapLng: Schema.Attribute.Float;
    ways: Schema.Attribute.Component<'parts.contact-ways-ways', true>;
  };
}

export interface BlocksCta extends Struct.ComponentSchema {
  collectionName: 'components_blocks_cta';
  info: {
    displayName: 'Cta';
  };
  attributes: {
    buttonLabel: Schema.Attribute.String;
    inputLabel: Schema.Attribute.String;
    inputPlaceholder: Schema.Attribute.String;
    lines: Schema.Attribute.Text;
    noteEmpty: Schema.Attribute.String;
    noteFilled: Schema.Attribute.String;
  };
}

export interface BlocksFeaturedWork extends Struct.ComponentSchema {
  collectionName: 'components_blocks_featured_work';
  info: {
    displayName: 'Featured Work';
  };
  attributes: {
    linkHref: Schema.Attribute.String;
    linkLabel: Schema.Attribute.String;
    title: Schema.Attribute.Text;
    works: Schema.Attribute.Relation<'oneToMany', 'api::work.work'>;
  };
}

export interface BlocksFigures extends Struct.ComponentSchema {
  collectionName: 'components_blocks_figures';
  info: {
    displayName: 'Figures';
  };
  attributes: {
    figures: Schema.Attribute.Relation<'oneToMany', 'api::figure.figure'>;
    title: Schema.Attribute.Text;
  };
}

export interface BlocksHero extends Struct.ComponentSchema {
  collectionName: 'components_blocks_hero';
  info: {
    displayName: 'Hero';
  };
  attributes: {
    accentFrom: Schema.Attribute.Integer;
    cardLabelSuffix: Schema.Attribute.String;
    image: Schema.Attribute.Media<'images'>;
    imageAlt: Schema.Attribute.String;
    lead: Schema.Attribute.String;
    nextCaseLabel: Schema.Attribute.String;
    nextLabel: Schema.Attribute.String;
    previousCaseLabel: Schema.Attribute.String;
    previousLabel: Schema.Attribute.String;
    titleLines: Schema.Attribute.Text;
    video: Schema.Attribute.Media<'videos'>;
    videoAlt: Schema.Attribute.String;
    works: Schema.Attribute.Relation<'oneToMany', 'api::work.work'>;
  };
}

export interface BlocksLegal extends Struct.ComponentSchema {
  collectionName: 'components_blocks_legal';
  info: {
    displayName: 'Legal';
  };
  attributes: {
    homeLabel: Schema.Attribute.String;
    note: Schema.Attribute.String;
    sections: Schema.Attribute.Component<'parts.legal-sections', true>;
    title: Schema.Attribute.String;
  };
}

export interface BlocksManifesto extends Struct.ComponentSchema {
  collectionName: 'components_blocks_manifesto';
  info: {
    displayName: 'Manifesto';
  };
  attributes: {
    text: Schema.Attribute.Text;
  };
}

export interface BlocksNextProject extends Struct.ComponentSchema {
  collectionName: 'components_blocks_next_project';
  info: {
    displayName: 'Next Project';
  };
  attributes: {
    eyebrow: Schema.Attribute.String;
    href: Schema.Attribute.String;
    image: Schema.Attribute.Media<'images'>;
    imageAlt: Schema.Attribute.String;
    parallax: Schema.Attribute.String;
    title: Schema.Attribute.String;
  };
}

export interface BlocksNotFound extends Struct.ComponentSchema {
  collectionName: 'components_blocks_not_found';
  info: {
    displayName: 'Not Found';
  };
  attributes: {
    bareTitle: Schema.Attribute.String;
    exits: Schema.Attribute.Component<'parts.not-found-exits', true>;
    icon: Schema.Attribute.Media<'images'>;
    iconAlt: Schema.Attribute.String;
    lead: Schema.Attribute.String;
    links: Schema.Attribute.Component<'parts.not-found-links', true>;
    posters: Schema.Attribute.Component<'parts.not-found-posters', true>;
    pullLabel: Schema.Attribute.String;
    restoreLabel: Schema.Attribute.String;
    title: Schema.Attribute.Text;
  };
}

export interface BlocksPageHead extends Struct.ComponentSchema {
  collectionName: 'components_blocks_page_head';
  info: {
    displayName: 'Page Head';
  };
  attributes: {
    lead: Schema.Attribute.String;
    title: Schema.Attribute.String;
  };
}

export interface BlocksPartners extends Struct.ComponentSchema {
  collectionName: 'components_blocks_partners';
  info: {
    displayName: 'Partners';
  };
  attributes: {
    logos: Schema.Attribute.Relation<'oneToMany', 'api::logo.logo'>;
    title: Schema.Attribute.Text;
  };
}

export interface BlocksPosterPull extends Struct.ComponentSchema {
  collectionName: 'components_blocks_poster_pulls';
  info: {
    displayName: 'Pull-off posters';
  };
  attributes: {
    lead: Schema.Attribute.String;
    links: Schema.Attribute.Component<'parts.not-found-links', true>;
    posters: Schema.Attribute.Component<'parts.not-found-posters', true>;
    pullLabel: Schema.Attribute.String;
    restoreLabel: Schema.Attribute.String;
    revealTitle: Schema.Attribute.String;
    title: Schema.Attribute.Text;
  };
}

export interface BlocksProcess extends Struct.ComponentSchema {
  collectionName: 'components_blocks_process';
  info: {
    displayName: 'Process';
  };
  attributes: {
    steps: Schema.Attribute.Component<'parts.process-steps', true>;
    title: Schema.Attribute.Text;
  };
}

export interface BlocksProjectBody extends Struct.ComponentSchema {
  collectionName: 'components_blocks_project_body';
  info: {
    displayName: 'Project Body';
  };
  attributes: {
    ctaHref: Schema.Attribute.String;
    ctaLabel: Schema.Attribute.String;
    logo: Schema.Attribute.Media<'images'>;
    logoAlt: Schema.Attribute.String;
    name: Schema.Attribute.String;
    navLabel: Schema.Attribute.String;
    sections: Schema.Attribute.Component<'parts.project-body-sections', true>;
    sector: Schema.Attribute.String;
  };
}

export interface BlocksProjectGallery extends Struct.ComponentSchema {
  collectionName: 'components_blocks_project_gallery';
  info: {
    displayName: 'Project Gallery';
  };
  attributes: {
    anchor: Schema.Attribute.String;
    body: Schema.Attribute.Text;
    bodyLang: Schema.Attribute.String;
    items: Schema.Attribute.Component<'parts.project-gallery-items', true>;
    label: Schema.Attribute.String;
    layout: Schema.Attribute.String;
    lead: Schema.Attribute.String;
    shape: Schema.Attribute.String;
    title: Schema.Attribute.String;
  };
}

export interface BlocksProjectHead extends Struct.ComponentSchema {
  collectionName: 'components_blocks_project_head';
  info: {
    displayName: 'Project Head';
  };
  attributes: {
    breadcrumb: Schema.Attribute.Component<
      'parts.project-head-breadcrumb',
      true
    >;
    logo: Schema.Attribute.Media<'images'>;
    logoAlt: Schema.Attribute.String;
    title: Schema.Attribute.String;
  };
}

export interface BlocksProjectHero extends Struct.ComponentSchema {
  collectionName: 'components_blocks_project_hero';
  info: {
    displayName: 'Project Hero';
  };
  attributes: {
    image: Schema.Attribute.Media<'images'>;
    imageAlt: Schema.Attribute.String;
    parallax: Schema.Attribute.String;
  };
}

export interface BlocksProjectOverview extends Struct.ComponentSchema {
  collectionName: 'components_blocks_project_overview';
  info: {
    displayName: 'Project Overview';
  };
  attributes: {
    anchor: Schema.Attribute.String;
    scope: Schema.Attribute.Text;
    title: Schema.Attribute.String;
  };
}

export interface BlocksProjectResults extends Struct.ComponentSchema {
  collectionName: 'components_blocks_project_results';
  info: {
    displayName: 'Project Results';
  };
  attributes: {
    anchor: Schema.Attribute.String;
    figures: Schema.Attribute.Relation<'oneToMany', 'api::figure.figure'>;
    lead: Schema.Attribute.String;
    title: Schema.Attribute.String;
  };
}

export interface BlocksServiceMenu extends Struct.ComponentSchema {
  collectionName: 'components_blocks_service_menu';
  info: {
    displayName: 'Service Menu';
  };
  attributes: {
    emptyText: Schema.Attribute.String;
    sendLabel: Schema.Attribute.String;
    services: Schema.Attribute.Relation<'oneToMany', 'api::service.service'>;
    title: Schema.Attribute.Text;
  };
}

export interface BlocksServices extends Struct.ComponentSchema {
  collectionName: 'components_blocks_services';
  info: {
    displayName: 'Services';
  };
  attributes: {
    anchor: Schema.Attribute.String;
    linkHref: Schema.Attribute.String;
    linkLabel: Schema.Attribute.String;
    services: Schema.Attribute.Relation<'oneToMany', 'api::service.service'>;
    title: Schema.Attribute.Text;
  };
}

export interface BlocksShowreel extends Struct.ComponentSchema {
  collectionName: 'components_blocks_showreels';
  info: {
    displayName: 'Full screen video or image';
  };
  attributes: {
    image: Schema.Attribute.Media<'images'>;
    imageAlt: Schema.Attribute.String;
    video: Schema.Attribute.Media<'videos'>;
    videoAlt: Schema.Attribute.String;
  };
}

export interface BlocksSimilarWork extends Struct.ComponentSchema {
  collectionName: 'components_blocks_similar_work';
  info: {
    displayName: 'Similar Work';
  };
  attributes: {
    logos: Schema.Attribute.Relation<'oneToMany', 'api::logo.logo'>;
    title: Schema.Attribute.Text;
  };
}

export interface BlocksTeam extends Struct.ComponentSchema {
  collectionName: 'components_blocks_team';
  info: {
    displayName: 'Team';
  };
  attributes: {
    people: Schema.Attribute.Component<'parts.team-people', true>;
    title: Schema.Attribute.Text;
  };
}

export interface BlocksTestimonials extends Struct.ComponentSchema {
  collectionName: 'components_blocks_testimonials';
  info: {
    displayName: 'Testimonials';
  };
  attributes: {
    quotes: Schema.Attribute.Component<'parts.testimonials-quotes', true>;
    title: Schema.Attribute.Text;
  };
}

export interface BlocksThankYou extends Struct.ComponentSchema {
  collectionName: 'components_blocks_thank_you';
  info: {
    displayName: 'Thank You';
  };
  attributes: {
    fallbackBrand: Schema.Attribute.String;
    lead: Schema.Attribute.String;
    links: Schema.Attribute.Component<'parts.thank-you-links', true>;
    onWall: Schema.Attribute.String;
    stamp: Schema.Attribute.String;
    title: Schema.Attribute.Text;
  };
}

export interface BlocksWhyFrames extends Struct.ComponentSchema {
  collectionName: 'components_blocks_why_frames';
  info: {
    displayName: 'Why Frames';
  };
  attributes: {
    frames: Schema.Attribute.Component<'parts.why-frames-frames', true>;
    label: Schema.Attribute.String;
  };
}

export interface BlocksWorkList extends Struct.ComponentSchema {
  collectionName: 'components_blocks_work_list';
  info: {
    displayName: 'Work List';
  };
  attributes: {
    allLabel: Schema.Attribute.String;
    emptyText: Schema.Attribute.String;
    resetLabel: Schema.Attribute.String;
    searchLabel: Schema.Attribute.String;
    searchPlaceholder: Schema.Attribute.String;
    sectorLabel: Schema.Attribute.String;
    works: Schema.Attribute.Relation<'oneToMany', 'api::work.work'>;
  };
}

export interface PartsCampaignItems extends Struct.ComponentSchema {
  collectionName: 'components_parts_campaign_items';
  info: {
    displayName: 'Campaign Items';
  };
  attributes: {
    image: Schema.Attribute.Media<'images'>;
    imageAlt: Schema.Attribute.String;
    title: Schema.Attribute.String;
  };
}

export interface PartsContactFormErrors extends Struct.ComponentSchema {
  collectionName: 'components_parts_contact_form_errors';
  info: {
    displayName: 'Contact Form Errors';
  };
  attributes: {
    brand: Schema.Attribute.String;
    email: Schema.Attribute.String;
    name: Schema.Attribute.String;
    phone: Schema.Attribute.String;
    send: Schema.Attribute.String;
  };
}

export interface PartsContactFormFields extends Struct.ComponentSchema {
  collectionName: 'components_parts_contact_form_fields';
  info: {
    displayName: 'Contact Form Fields';
  };
  attributes: {
    brand: Schema.Attribute.String;
    email: Schema.Attribute.String;
    message: Schema.Attribute.String;
    name: Schema.Attribute.String;
  };
}

export interface PartsContactFormPreview extends Struct.ComponentSchema {
  collectionName: 'components_parts_contact_form_preview';
  info: {
    displayName: 'Contact Form Preview';
  };
  attributes: {
    closing: Schema.Attribute.String;
    emptyServices: Schema.Attribute.String;
    fallbackBrand: Schema.Attribute.String;
    opening: Schema.Attribute.String;
  };
}

export interface PartsContactWaysWays extends Struct.ComponentSchema {
  collectionName: 'components_parts_contact_ways_ways';
  info: {
    displayName: 'Contact Ways Ways';
  };
  attributes: {
    href: Schema.Attribute.Text;
    label: Schema.Attribute.String;
    note: Schema.Attribute.String;
    value: Schema.Attribute.String;
  };
}

export interface PartsLegalSections extends Struct.ComponentSchema {
  collectionName: 'components_parts_legal_sections';
  info: {
    displayName: 'Legal Sections';
  };
  attributes: {
    body: Schema.Attribute.Component<'parts.legal-sections-body', true>;
    heading: Schema.Attribute.String;
  };
}

export interface PartsLegalSectionsBody extends Struct.ComponentSchema {
  collectionName: 'components_parts_legal_sections_body';
  info: {
    displayName: 'Legal Sections Body';
  };
  attributes: {
    list: Schema.Attribute.Text;
    text: Schema.Attribute.Text;
  };
}

export interface PartsNotFoundExits extends Struct.ComponentSchema {
  collectionName: 'components_parts_not_found_exits';
  info: {
    displayName: 'Not Found Exits';
  };
  attributes: {
    href: Schema.Attribute.String;
    label: Schema.Attribute.String;
  };
}

export interface PartsNotFoundLinks extends Struct.ComponentSchema {
  collectionName: 'components_parts_not_found_links';
  info: {
    displayName: 'Not Found Links';
  };
  attributes: {
    href: Schema.Attribute.String;
    label: Schema.Attribute.String;
  };
}

export interface PartsNotFoundPosters extends Struct.ComponentSchema {
  collectionName: 'components_parts_not_found_posters';
  info: {
    displayName: 'Not Found Posters';
  };
  attributes: {
    foot: Schema.Attribute.String;
    lines: Schema.Attribute.Text;
    paper: Schema.Attribute.String;
  };
}

export interface PartsProcessSteps extends Struct.ComponentSchema {
  collectionName: 'components_parts_process_steps';
  info: {
    displayName: 'Process Steps';
  };
  attributes: {
    image: Schema.Attribute.Media<'images'>;
    imageAlt: Schema.Attribute.String;
    line: Schema.Attribute.String;
    name: Schema.Attribute.String;
  };
}

export interface PartsProjectBodySections extends Struct.ComponentSchema {
  collectionName: 'components_parts_project_body_sections';
  info: {
    displayName: 'Project Body Sections';
  };
  attributes: {
    anchor: Schema.Attribute.String;
    label: Schema.Attribute.String;
  };
}

export interface PartsProjectGalleryItems extends Struct.ComponentSchema {
  collectionName: 'components_parts_project_gallery_items';
  info: {
    displayName: 'Project Gallery Items';
  };
  attributes: {
    href: Schema.Attribute.String;
    image: Schema.Attribute.Media<'images'>;
    imageAlt: Schema.Attribute.String;
    title: Schema.Attribute.String;
    video: Schema.Attribute.Media<'videos'>;
    videoAlt: Schema.Attribute.String;
  };
}

export interface PartsProjectHeadBreadcrumb extends Struct.ComponentSchema {
  collectionName: 'components_parts_project_head_breadcrumb';
  info: {
    displayName: 'Project Head Breadcrumb';
  };
  attributes: {
    href: Schema.Attribute.String;
    label: Schema.Attribute.String;
  };
}

export interface PartsTeamPeople extends Struct.ComponentSchema {
  collectionName: 'components_parts_team_people';
  info: {
    displayName: 'Team People';
  };
  attributes: {
    image: Schema.Attribute.Media<'images'>;
    imageAlt: Schema.Attribute.String;
    name: Schema.Attribute.String;
    role: Schema.Attribute.String;
  };
}

export interface PartsTestimonialsQuotes extends Struct.ComponentSchema {
  collectionName: 'components_parts_testimonials_quotes';
  info: {
    displayName: 'Testimonials Quotes';
  };
  attributes: {
    brand: Schema.Attribute.String;
    name: Schema.Attribute.String;
    quote: Schema.Attribute.Text;
  };
}

export interface PartsThankYouLinks extends Struct.ComponentSchema {
  collectionName: 'components_parts_thank_you_links';
  info: {
    displayName: 'Thank You Links';
  };
  attributes: {
    href: Schema.Attribute.String;
    label: Schema.Attribute.String;
  };
}

export interface PartsWhyFramesFrames extends Struct.ComponentSchema {
  collectionName: 'components_parts_why_frames_frames';
  info: {
    displayName: 'Why Frames Frames';
  };
  attributes: {
    drift: Schema.Attribute.Integer;
    image: Schema.Attribute.Media<'images'>;
    imageAlt: Schema.Attribute.String;
    order: Schema.Attribute.Integer;
    parallax: Schema.Attribute.String;
  };
}

export interface SiteBrand extends Struct.ComponentSchema {
  collectionName: 'components_site_brand';
  info: {
    displayName: 'Brand';
  };
  attributes: {
    wordmark: Schema.Attribute.String;
  };
}

export interface SiteDefaultSeo extends Struct.ComponentSchema {
  collectionName: 'components_site_default_seo';
  info: {
    displayName: 'Default Seo';
  };
  attributes: {
    description: Schema.Attribute.String;
    template: Schema.Attribute.String;
    title: Schema.Attribute.String;
  };
}

export interface SiteFooter extends Struct.ComponentSchema {
  collectionName: 'components_site_footer';
  info: {
    displayName: 'Footer';
  };
  attributes: {
    columns: Schema.Attribute.Component<'site.footer-columns', true>;
    copyright: Schema.Attribute.String;
    followTitle: Schema.Attribute.String;
    homeLabel: Schema.Attribute.String;
    legal: Schema.Attribute.Component<'site.footer-legal', true>;
    social: Schema.Attribute.Component<'site.footer-social', true>;
  };
}

export interface SiteFooterColumns extends Struct.ComponentSchema {
  collectionName: 'components_site_footer_columns';
  info: {
    displayName: 'Footer Columns';
  };
  attributes: {
    links: Schema.Attribute.Component<'site.footer-columns-links', true>;
    title: Schema.Attribute.String;
  };
}

export interface SiteFooterColumnsLinks extends Struct.ComponentSchema {
  collectionName: 'components_site_footer_columns_links';
  info: {
    displayName: 'Footer Columns Links';
  };
  attributes: {
    href: Schema.Attribute.String;
    label: Schema.Attribute.String;
  };
}

export interface SiteFooterLegal extends Struct.ComponentSchema {
  collectionName: 'components_site_footer_legal';
  info: {
    displayName: 'Footer Legal';
  };
  attributes: {
    href: Schema.Attribute.String;
    label: Schema.Attribute.String;
  };
}

export interface SiteFooterSocial extends Struct.ComponentSchema {
  collectionName: 'components_site_footer_social';
  info: {
    displayName: 'Footer Social';
  };
  attributes: {
    href: Schema.Attribute.String;
    icon: Schema.Attribute.String;
    name: Schema.Attribute.String;
  };
}

export interface SiteGallery extends Struct.ComponentSchema {
  collectionName: 'components_site_gallery';
  info: {
    displayName: 'Gallery';
  };
  attributes: {
    andMore: Schema.Attribute.String;
    close: Schema.Attribute.String;
    lightboxPrevious: Schema.Attribute.String;
    more: Schema.Attribute.String;
    next: Schema.Attribute.String;
    open: Schema.Attribute.String;
    play: Schema.Attribute.String;
    previous: Schema.Attribute.String;
  };
}

export interface SiteIntro extends Struct.ComponentSchema {
  collectionName: 'components_site_intro';
  info: {
    displayName: 'Intro';
  };
  attributes: {
    posterNote: Schema.Attribute.Text;
    posters: Schema.Attribute.Component<'site.intro-posters', true>;
    skip: Schema.Attribute.String;
    soundHint: Schema.Attribute.String;
    soundOff: Schema.Attribute.String;
    soundOn: Schema.Attribute.String;
  };
}

export interface SiteIntroPosters extends Struct.ComponentSchema {
  collectionName: 'components_site_intro_posters';
  info: {
    displayName: 'Intro Posters';
  };
  attributes: {
    lines: Schema.Attribute.Text;
    set: Schema.Attribute.String;
    theme: Schema.Attribute.String;
  };
}

export interface SiteNav extends Struct.ComponentSchema {
  collectionName: 'components_site_nav';
  info: {
    displayName: 'Nav';
  };
  attributes: {
    closeLabel: Schema.Attribute.String;
    homeLabel: Schema.Attribute.String;
    links: Schema.Attribute.Component<'site.nav-links', true>;
    mainLabel: Schema.Attribute.String;
    openLabel: Schema.Attribute.String;
  };
}

export interface SiteNavLinks extends Struct.ComponentSchema {
  collectionName: 'components_site_nav_links';
  info: {
    displayName: 'Nav Links';
  };
  attributes: {
    href: Schema.Attribute.String;
    label: Schema.Attribute.String;
  };
}

export interface SitePageChange extends Struct.ComponentSchema {
  collectionName: 'components_site_page_change';
  info: {
    displayName: 'Page Change';
  };
  attributes: {
    lines: Schema.Attribute.Text;
    path: Schema.Attribute.String;
  };
}

export interface SitePhoneField extends Struct.ComponentSchema {
  collectionName: 'components_site_phone_field';
  info: {
    displayName: 'Phone Field';
  };
  attributes: {
    codeLabel: Schema.Attribute.String;
    empty: Schema.Attribute.String;
    label: Schema.Attribute.String;
    listLabel: Schema.Attribute.String;
    search: Schema.Attribute.String;
    searchLabel: Schema.Attribute.String;
  };
}

export interface SiteWatcher extends Struct.ComponentSchema {
  collectionName: 'components_site_watcher';
  info: {
    displayName: 'Watcher';
  };
  attributes: {
    greetBrand: Schema.Attribute.String;
    greetName: Schema.Attribute.String;
    hover: Schema.Attribute.String;
    hoverReady: Schema.Attribute.String;
    lines: Schema.Attribute.Component<'site.watcher-lines', false>;
    nextLabel: Schema.Attribute.String;
    sendLabel: Schema.Attribute.String;
  };
}

export interface SiteWatcherLines extends Struct.ComponentSchema {
  collectionName: 'components_site_watcher_lines';
  info: {
    displayName: 'Watcher Lines';
  };
  attributes: {
    brand: Schema.Attribute.Text;
    dozing: Schema.Attribute.Text;
    email: Schema.Attribute.Text;
    going: Schema.Attribute.Text;
    idle: Schema.Attribute.Text;
    message: Schema.Attribute.Text;
    name: Schema.Attribute.Text;
    oops: Schema.Attribute.Text;
    phone: Schema.Attribute.Text;
    ready: Schema.Attribute.Text;
  };
}

export interface SiteWhatsapp extends Struct.ComponentSchema {
  collectionName: 'components_site_whatsapp';
  info: {
    displayName: 'WhatsApp';
  };
  attributes: {
    label: Schema.Attribute.String;
    message: Schema.Attribute.String;
    number: Schema.Attribute.String;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'blocks.campaign': BlocksCampaign;
      'blocks.contact-form': BlocksContactForm;
      'blocks.contact-ways': BlocksContactWays;
      'blocks.cta': BlocksCta;
      'blocks.featured-work': BlocksFeaturedWork;
      'blocks.figures': BlocksFigures;
      'blocks.hero': BlocksHero;
      'blocks.legal': BlocksLegal;
      'blocks.manifesto': BlocksManifesto;
      'blocks.next-project': BlocksNextProject;
      'blocks.not-found': BlocksNotFound;
      'blocks.page-head': BlocksPageHead;
      'blocks.partners': BlocksPartners;
      'blocks.poster-pull': BlocksPosterPull;
      'blocks.process': BlocksProcess;
      'blocks.project-body': BlocksProjectBody;
      'blocks.project-gallery': BlocksProjectGallery;
      'blocks.project-head': BlocksProjectHead;
      'blocks.project-hero': BlocksProjectHero;
      'blocks.project-overview': BlocksProjectOverview;
      'blocks.project-results': BlocksProjectResults;
      'blocks.service-menu': BlocksServiceMenu;
      'blocks.services': BlocksServices;
      'blocks.showreel': BlocksShowreel;
      'blocks.similar-work': BlocksSimilarWork;
      'blocks.team': BlocksTeam;
      'blocks.testimonials': BlocksTestimonials;
      'blocks.thank-you': BlocksThankYou;
      'blocks.why-frames': BlocksWhyFrames;
      'blocks.work-list': BlocksWorkList;
      'parts.campaign-items': PartsCampaignItems;
      'parts.contact-form-errors': PartsContactFormErrors;
      'parts.contact-form-fields': PartsContactFormFields;
      'parts.contact-form-preview': PartsContactFormPreview;
      'parts.contact-ways-ways': PartsContactWaysWays;
      'parts.legal-sections': PartsLegalSections;
      'parts.legal-sections-body': PartsLegalSectionsBody;
      'parts.not-found-exits': PartsNotFoundExits;
      'parts.not-found-links': PartsNotFoundLinks;
      'parts.not-found-posters': PartsNotFoundPosters;
      'parts.process-steps': PartsProcessSteps;
      'parts.project-body-sections': PartsProjectBodySections;
      'parts.project-gallery-items': PartsProjectGalleryItems;
      'parts.project-head-breadcrumb': PartsProjectHeadBreadcrumb;
      'parts.team-people': PartsTeamPeople;
      'parts.testimonials-quotes': PartsTestimonialsQuotes;
      'parts.thank-you-links': PartsThankYouLinks;
      'parts.why-frames-frames': PartsWhyFramesFrames;
      'site.brand': SiteBrand;
      'site.default-seo': SiteDefaultSeo;
      'site.footer': SiteFooter;
      'site.footer-columns': SiteFooterColumns;
      'site.footer-columns-links': SiteFooterColumnsLinks;
      'site.footer-legal': SiteFooterLegal;
      'site.footer-social': SiteFooterSocial;
      'site.gallery': SiteGallery;
      'site.intro': SiteIntro;
      'site.intro-posters': SiteIntroPosters;
      'site.nav': SiteNav;
      'site.nav-links': SiteNavLinks;
      'site.page-change': SitePageChange;
      'site.phone-field': SitePhoneField;
      'site.watcher': SiteWatcher;
      'site.watcher-lines': SiteWatcherLines;
      'site.whatsapp': SiteWhatsapp;
    }
  }
}
