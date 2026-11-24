import { Link } from "react-router-dom";
import Brand from "../../components/ui/Brand";
import Backdrop from "../../components/ui/Backdrop";
import Button from "../../components/ui/Button";
import usePageTitle from "../../hooks/usePageTitle";
import { BRAND_NAME, publicPagesCopy } from "../../content/copy";

export default function NotFoundPage() {
  usePageTitle(`Page Not Found | ${BRAND_NAME}`);

  return (
    <div className="relative min-h-dvh flex flex-col bg-bg text-ink overflow-x-clip">
      <Backdrop />

      <header className="relative z-20 border-b border-line bg-surface/80 p-4">
        <div className="mx-auto max-w-6xl">
          <Brand to="/" />
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 text-center">
        <span className="font-mono text-6xl font-bold text-accent mb-4">404</span>
        <h1 className="font-serif text-3xl sm:text-4xl text-ink">
          {publicPagesCopy.notFound.heading}
        </h1>
        <p className="mt-2 text-sm text-muted max-w-sm">
          The requested path does not exist or may have been relocated.
        </p>
        <div className="mt-8">
          <Button to="/">
            {publicPagesCopy.notFound.button}
          </Button>
        </div>
      </main>
    </div>
  );
}
