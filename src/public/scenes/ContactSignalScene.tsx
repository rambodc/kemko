/* Static globe-mark image (replaces the former 3D contact scene). */
export default function ContactSignalScene() {
  return (
    <div className="contact-scene-canvas" aria-hidden="true">
      <img className="contact-globe-image" src="/images/kemko/contact-globe.webp" alt="" width={1920} height={1080} decoding="async" />
    </div>
  );
}
