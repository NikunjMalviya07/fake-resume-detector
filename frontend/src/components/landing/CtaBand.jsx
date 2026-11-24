import { Link } from "react-router-dom";
import Button from "../ui/Button";
import SpotCard from "../ui/SpotCard";
import { useAuth } from "../../context/AuthContext";
import { landing } from "../../content/copy";

export default function CtaBand() {
  const { authed } = useAuth();
  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 md:pb-24">
      <SpotCard className="flex flex-col gap-6 p-6 sm:p-10 md:flex-row md:items-center md:justify-between">
        <h2 className="text-4xl leading-tight">{landing.cta.heading}</h2>
        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
          <Button to={authed ? "/home" : "/signup"} full>{landing.startTesting}</Button>
          {!authed && (
            <Link to="/login" className="inline-flex min-h-11 items-center justify-center px-2 text-sm text-muted underline-offset-4 hover:text-ink hover:underline">
              {landing.cta.haveAccount}
            </Link>
          )}
        </div>
      </SpotCard>
    </section>
  );
}