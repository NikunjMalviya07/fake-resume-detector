import Button from "../ui/Button";
import Brand from "../ui/Brand";
import { useAuth } from "../../context/AuthContext";
import { labels } from "../../content/copy";

export default function LandingNavbar() {
  const { authed, checking } = useAuth();
  const compact = "max-sm:px-3 max-sm:text-[13px]";

  return (
    <header
      className="sticky top-0 z-30 border-b border-line bg-bg/80 backdrop-blur-sm"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <nav aria-label="Main navigation" className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Brand />
        <div className="flex items-center gap-2">
          {!checking &&
            (authed ? (
              <Button to="/home" className={compact}>{labels.goHome}</Button>
            ) : (
              <>
                <Button to="/login" variant="secondary" className={`${compact} max-sm:border-transparent max-sm:text-muted`}>
                  {labels.login}
                </Button>
                <Button to="/signup" className={compact}>{labels.createAccount}</Button>
              </>
            ))}
        </div>
      </nav>
    </header>
  );
}