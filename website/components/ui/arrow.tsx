// Interface icons are small SVGs, so they stay plain <img>.
export default function Arrow({ name = "arrow-right", size = 12 }: { name?: string; size?: number }) {
  return <img src={`/img/${name}.svg`} alt="" style={{ width: `${size / 16}rem`, height: `${size / 16}rem` }} />;
}
