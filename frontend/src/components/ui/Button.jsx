import { Link } from "react-router-dom";

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition";

const variants = {
  primary:
    "bg-accent text-bg hover:shadow-[0_0_24px_rgba(45,212,239,0.35)] active:brightness-90",
  secondary:
    "border border-line text-ink hover:border-accent/40 active:border-accent/40",
  ghost: "text-muted hover:text-ink active:text-ink",
};

// Pass `to` to render a router link, otherwise it renders a <button>.
export default function Button({ to, variant = "primary", full = false, className = "", children, ...props }) {
  const cls = `${base} ${variants[variant]} ${full ? "w-full sm:w-auto" : ""} ${className}`;
  if (to) return <Link to={to} className={cls} {...props}>{children}</Link>;
  return <button className={cls} {...props}>{children}</button>;
}