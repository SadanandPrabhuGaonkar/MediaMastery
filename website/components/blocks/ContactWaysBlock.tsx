import BrandMap from "@/components/BrandMap";
import type { ContactWaysBlockProps } from "@/typings/blocks";

export default function ContactWaysBlock({ block }: { block: ContactWaysBlockProps }) {
  // the way with a note is the address: it also places the map
  const place = block.ways.find((w) => w.note);
  const mapped = !!(place && block.mapLat);
  return (
    <section className={`ways${mapped ? " has-map" : ""}`} aria-label={block.label}>
      {mapped && <BrandMap lat={block.mapLat!} lng={block.mapLng!} href={place!.href} title={`${place!.label}: ${place!.note}`} />}
      <div>
      {block.ways.map((w, i) => (
        <a key={w.label} href={w.href} data-in="" style={{ ["--i" as string]: i }} {...(w.note ? { target: "_blank", rel: "noreferrer" } : {})}>
          <span className="ways-label">{w.label}</span>
          <span className="ways-value">
            <strong>{w.value}</strong>
            {w.note && <small>{w.note}</small>}
          </span>
          <i className="round" aria-hidden="true"><img src={block.icon.url} alt="" /><img src={block.icon.url} alt="" /></i>
        </a>
      ))}
      </div>
    </section>
  );
}
