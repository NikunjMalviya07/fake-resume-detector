import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Mail, FileText, Loader2 } from "lucide-react";
import Brand from "../ui/Brand";
import Backdrop from "../ui/Backdrop";
import { useParallax } from "../../hooks/useParallax";
import { BRAND_TAGLINE, auth } from "../../content/copy";

const ICON_MAP = {
  check: Check,
  mail: Mail,
  file: FileText,
  loader: Loader2,
};

export default function AuthLayout({
  imageSrc,
  imageAlt,
  chips = [],
  children,
}) {
  const panelRef = useRef(null);
  const [imgFailed, setImgFailed] = useState(false);
  useParallax(panelRef);

  return (
    <div className="relative min-h-dvh flex flex-col bg-bg text-ink overflow-x-clip">
      <Backdrop />

      {/* Top Navbar */}
      <header
        className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-sm"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6">
          <Brand to="/" />
          <Link
            to="/"
            className="text-sm font-medium text-muted hover:text-ink underline-offset-4 hover:underline transition-colors"
          >
            {auth.backToHome}
          </Link>
        </div>
      </header>

      {/* Grid: 50% / 50% desktop, stacked mobile */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 flex-1 min-h-[calc(100dvh-64px)]">
        {/* Left Column: Interactive Image Panel */}
        <div className="p-4 md:p-6">
          <div
            ref={panelRef}
            className="relative h-40 md:h-[calc(100dvh-88px)] md:sticky md:top-[72px] w-full overflow-hidden rounded-2xl border border-line bg-surface select-none"
          >
            {/* Background Image / Placeholder */}
            {!imgFailed ? (
              <img
                src={imageSrc}
                alt={imageAlt}
                onError={() => setImgFailed(true)}
                className="auth-img absolute inset-0 h-full w-full object-cover"
                loading="eager"
              />
            ) : (
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(45,212,239,0.18),transparent_70%),linear-gradient(135deg,#0F1626,#070B14)]"
              />
            )}

            {/* Cyan Glow Follower */}
            <div className="auth-glow hidden md:block" aria-hidden="true" />

            {/* Bottom Gradient Overlay */}
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#070B14]/90 via-[#070B14]/40 to-transparent pointer-events-none"
              aria-hidden="true"
            />

            {/* Desktop Floating Chips */}
            <div className="hidden md:block pointer-events-none">
              {chips[0] && (
                <div
                  className="auth-chip-1 auth-chip-float absolute flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 font-mono text-xs text-ink shadow-lg"
                  style={{ top: "10%", left: "8%" }}
                >
                  {chips[0].icon === "loader" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
                  ) : (
                    (() => {
                      const Icon = ICON_MAP[chips[0].icon] || Check;
                      return <Icon className="h-3.5 w-3.5 text-accent" />;
                    })()
                  )}
                  <span>{chips[0].text}</span>
                </div>
              )}

              {chips[1] && (
                <div
                  className="auth-chip-2 auth-chip-float absolute flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 font-mono text-xs text-ink shadow-lg"
                  style={{ top: "42%", right: "8%" }}
                >
                  {chips[1].icon === "loader" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
                  ) : (
                    (() => {
                      const Icon = ICON_MAP[chips[1].icon] || Check;
                      return <Icon className="h-3.5 w-3.5 text-accent" />;
                    })()
                  )}
                  <span>{chips[1].text}</span>
                </div>
              )}

              {chips[2] && (
                <div
                  className="auth-chip-1 auth-chip-float absolute flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 font-mono text-xs text-ink shadow-lg"
                  style={{ top: "68%", left: "10%" }}
                >
                  {chips[2].icon === "loader" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
                  ) : (
                    (() => {
                      const Icon = ICON_MAP[chips[2].icon] || Check;
                      return <Icon className="h-3.5 w-3.5 text-accent" />;
                    })()
                  )}
                  <span>{chips[2].text}</span>
                </div>
              )}
            </div>

            {/* Desktop Bottom Caption */}
            <div className="absolute bottom-6 left-6 right-6 hidden md:block">
              <p className="font-serif text-[28px] leading-tight text-ink">
                {BRAND_TAGLINE}
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Centered Form SpotCard */}
        <div className="flex flex-col items-center justify-center p-4 sm:p-6 md:p-8">
          <div className="w-full max-w-[440px] space-y-4">
            {children}

            <p className="text-center font-sans text-xs text-muted">
              By continuing you agree to our{" "}
              <Link
                to="/privacy"
                className="text-muted hover:text-ink underline underline-offset-4"
              >
                Privacy page
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
