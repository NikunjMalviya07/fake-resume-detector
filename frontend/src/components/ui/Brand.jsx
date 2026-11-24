import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { BRAND_NAME } from "../../content/copy";

export default function Brand({ to = "/" }) {
  return (
    <Link to={to} className="flex min-h-11 items-center gap-2 text-ink">
      <ShieldCheck className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
      <span className="font-serif text-lg tracking-tight sm:text-xl">{BRAND_NAME}</span>
    </Link>
  );
}