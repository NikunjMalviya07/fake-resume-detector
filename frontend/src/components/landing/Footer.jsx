import { Link } from "react-router-dom";
import Button from "../ui/Button";
import SpotCard from "../ui/SpotCard";
import { useAuth } from "../../context/AuthContext";
import { landing, labels, BRAND_TAGLINE, copyright } from "../../content/copy";

export default function Footer() {
  const { authed, checking } = useAuth();
  const { line1, line2, built } = landing.footer;

  return (
    <footer className="mx-auto max-w-6xl px-4 pb-[calc(2rem+env(safe-area-inset-bottom))] sm:px-6">
      <SpotCard className="p-6 sm:p-10">
        <p className="font-serif text-3xl leading-tight sm:text-4xl">{line1}</p>
        <p className="mt-2 text-muted">{line2}</p>
        <p className="mt-6 font-mono text-xs text-muted">{built}</p>
      </SpotCard>
      <p className="mt-4 text-center text-muted">{BRAND_TAGLINE}</p>
      <div className="mt-3 flex items-center justify-center gap-6 text-xs text-muted">
        <Link to="/how-it-works" className="hover:text-ink underline-offset-4 hover:underline">
          How scoring works
        </Link>
        <Link to="/privacy" className="hover:text-ink underline-offset-4 hover:underline">
          Privacy
        </Link>
      </div>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
        {!checking &&
          (authed ? (
            <Button to="/home" full>{labels.goHome}</Button>
          ) : (
            <>
              <Button to="/login" variant="secondary" full>{labels.login}</Button>
              <Button to="/signup" full>{labels.createAccount}</Button>
            </>
          ))}
      </div>
      <p className="mt-6 text-center text-[13px] text-muted">{copyright()}</p>
    </footer>
  );
}