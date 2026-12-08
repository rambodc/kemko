/* Static photographic hero background (replaces the former 3D well scene). */
export default function HomeWellScene() {
  return (
    <div className="home-well-scene home-hero-photo" aria-hidden="true">
      <picture>
        <source media="(max-width: 760px)" srcSet="/images/kemko/hero-wellsite-chemistry-mobile.webp" />
        <img src="/images/kemko/hero-wellsite-chemistry.webp" alt="" width={1920} height={1080} fetchPriority="high" decoding="async" />
      </picture>
    </div>
  );
}
