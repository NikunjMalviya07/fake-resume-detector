import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/auth/AuthLayout";
import SpotCard from "../components/ui/SpotCard";
import usePageTitle from "../hooks/usePageTitle";
import { auth, BRAND_NAME } from "../content/copy";

export default function Login() {
  usePageTitle(`Login | ${BRAND_NAME}`);
  const { authed, signIn } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (authed) return <Navigate to="/home" replace />;

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (error) setError("");
  };

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.email || !form.password) {
      setError(auth.login.errorBanner);
      return;
    }

    setLoading(true);
    setError("");
    try {
      await signIn(form);
      navigate("/home");
    } catch {
      // PDF Rule: Always show exact banner, never reveal whether email or password was wrong
      setError(auth.login.errorBanner);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      imageSrc="/images/login-hero.webp"
      imageAlt={auth.login.imageAlt}
      chips={auth.login.chips}
    >
      <SpotCard className="p-6 sm:p-8">
        <h1 className="font-serif text-3xl font-normal text-ink">
          {auth.login.heading}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {auth.login.support}
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-fail/40 bg-fail/10 p-3.5 text-xs font-mono text-fail"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">
              Work email
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={handleChange("email")}
              placeholder="you@company.com"
              className="h-11 w-full rounded-xl border border-line bg-surface-2 px-3.5 text-base text-ink placeholder:text-muted/50 focus:border-accent focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={form.password}
                onChange={handleChange("password")}
                placeholder="••••••••••••"
                className="h-11 w-full rounded-xl border border-line bg-surface-2 pl-3.5 pr-11 text-base text-ink placeholder:text-muted/50 focus:border-accent focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink transition-colors p-1"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-[#04141A] transition hover:shadow-[0_0_24px_rgba(45,212,239,0.35)] disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Logging in…</span>
                </>
              ) : (
                auth.login.submit
              )}
            </button>
          </div>
        </form>

        <p className="mt-6 text-center text-xs text-muted">
          {auth.login.noAccountPrompt}{" "}
          <Link
            to="/signup"
            className="text-accent underline underline-offset-4 hover:brightness-110"
          >
            {auth.login.createAccountLink}
          </Link>
        </p>
      </SpotCard>
    </AuthLayout>
  );
}
