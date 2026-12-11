import Image from "next/image";
import type { StrapiMedia } from "@/typings/strapi";

type Props = Omit<React.ComponentProps<typeof Image>, "src" | "alt" | "width" | "height"> & {
  media: StrapiMedia;
  alt?: string;
  sizes: string;
};

/**
 * Every content picture. `fill` is for a sized, positioned frame. Without it the file's own dimensions
 * (from the CMS) only reserve space; the stylesheet decides the drawn size and ratio.
 */
export default function MediaImage({ media, alt, fill, loading = "eager", quality = 90, ...rest }: Props) {
  const size = fill ? { fill: true } : { width: media.width, height: media.height };
  return <Image src={media.url} alt={alt ?? media.alternativeText ?? ""} loading={loading} quality={quality} {...size} {...rest} />;
}
