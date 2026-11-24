import { useState } from "react";

// Looks for /public/images/<name>-640.webp and <name>-1200.webp.
// Until the files exist, a quiet gradient placeholder is shown instead.
export default function HeroImage({ name, alt, eager = false, width = 1200, height = 900 }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        aria-hidden="true"
        className="img-fade absolute inset-0 bg-[radial-gradient(circle_at_70%_40%,rgba(45,212,239,0.18),transparent_60%),linear-gradient(135deg,#0f1626,#0b2230)]"
      />
    );
  }

  return (
    <img
      src={`/images/${name}-1200.webp`}
      srcSet={`/images/${name}-640.webp 640w, /images/${name}-1200.webp 1200w`}
      sizes="(min-width: 768px) 50vw, 100vw"
      width={width}
      height={height}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      decoding="async"
      onError={() => setFailed(true)}
      className="img-fade absolute inset-0 h-full w-full object-cover object-right"
    />
  );
}