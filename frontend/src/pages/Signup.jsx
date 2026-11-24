import { useState, useId } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Loader2, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/auth/AuthLayout";
import SpotCard from "../components/ui/SpotCard";
import Button from "../components/ui/Button";
import usePageTitle from "../hooks/usePageTitle";
import { auth, BRAND_NAME } from "../content/copy";

export default function Signup() {
  usePageTitle(`Create account | ${BRAND_NAME}`);
  const { authed, signUp } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    orgName: "",
    password: "",
    confirmPassword: "",
    consent: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  const consentId = useId();

  if (authed) return <Navigate to="/home" replace />;

  const handleChange = (field) => (e) => {
    const value = field === "consent" ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError("");
  };

  // Rule: password strength requires at least 10 characters with letters and numbers
  const hasMinLength = form.password.length >= 10;
  const hasLetter = /[a-zA-Z]/.test(form.password);
  const hasNumber = /[0-9]/.test(form.password);
  const isPasswordStrong = hasMinLength && hasLetter && hasNumber;

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.consent) {
      setError("You must confirm you have permission to check resumes.");
      return;
    }
    if (!isPasswordStrong) {
      setError("Password must be at least 10 characters and contain both letters and numbers.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await signUp({
        name: form.name,
        email: form.email,
        password: form.password,
        orgName: form.orgName,
      });
      // Successful registration
      setRegisteredEmail(form.email);
    } catch (err) {
      setError(err.message || "Failed to create account. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleResendLink() {
    if (resendCooldown > 0) return;
    setResendCooldown(30);
    const interval = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }

  return (
    <AuthLayout
      imageSrc="/images/signup-hero.webp"
      imageAlt={auth.signup.imageAlt}
      chips={auth.signup.chips}
    >
      <SpotCard className="p-6 sm:p-8">
        {registeredEmail ? (
          /* Check your email state */
          <div className="space-y-6 text-center py-4">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-pass/10 border border-pass/30 text-pass">
              <CheckCircle2 className="h-6 w-6" />
            </span>
            <div>
              <h1 className="font-serif text-3xl font-normal text-ink">
                {auth.signup.checkEmailHeading}
              </h1>
              <p className="mt-2 text-sm text-muted">
                {auth.signup.checkEmailBody(registeredEmail)}
              </p>
            </div>
            <div className="flex flex-col gap-3 pt-2">
              <button
                type="button"
                onClick={handleResendLink}
                disabled={resendCooldown > 0}
                className="text-xs font-mono text-accent hover:underline disabled:text-muted disabled:no-underline"
              >
                {auth.signup.resendLink}
                {resendCooldown > 0 && ` (${resendCooldown}s)`}
              </button>
              <Button to="/home" full>
                Go to Home
              </Button>
            </div>
          </div>
        ) : (
          /* Signup Form */
          <>
            <h1 className="font-serif text-3xl font-normal text-ink">
              {auth.signup.heading}
            </h1>
            <p className="mt-2 text-sm text-muted">
              {auth.signup.support}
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
                  Full name
                </label>
                <input
                  type="text"
                  required
                  autoComplete="name"
                  value={form.name}
                  onChange={handleChange("name")}
                  placeholder="Jane Doe"
                  className="h-11 w-full rounded-xl border border-line bg-surface-2 px-3.5 text-base text-ink placeholder:text-muted/50 focus:border-accent focus:outline-none transition-colors"
                />
              </div>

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
                  placeholder="jane@company.com"
                  className="h-11 w-full rounded-xl border border-line bg-surface-2 px-3.5 text-base text-ink placeholder:text-muted/50 focus:border-accent focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">
                  Company
                </label>
                <input
                  type="text"
                  required
                  autoComplete="organization"
                  value={form.orgName}
                  onChange={handleChange("orgName")}
                  placeholder="Acme Corp"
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
                    autoComplete="new-password"
                    value={form.password}
                    onChange={handleChange("password")}
                    placeholder="At least 10 characters with numbers"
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
                {/* Strength Indicator */}
                {form.password && (
                  <div className="mt-2 space-y-1">
                    <div className="flex gap-1.5 h-1">
                      <div
                        className={`flex-1 rounded-full ${hasMinLength ? "bg-pass" : "bg-line"
                          }`}
                      />
                      <div
                        className={`flex-1 rounded-full ${hasLetter ? "bg-pass" : "bg-line"
                          }`}
                      />
                      <div
                        className={`flex-1 rounded-full ${hasNumber ? "bg-pass" : "bg-line"
                          }`}
                      />
                    </div>
                    <p className="font-mono text-[11px] text-muted">
                      {isPasswordStrong
                        ? "Strong password"
                        : "Requires at least 10 chars, letters, and numbers"}
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">
                  Confirm password
                </label>
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  value={form.confirmPassword}
                  onChange={handleChange("confirmPassword")}
                  placeholder="Repeat your password"
                  className="h-11 w-full rounded-xl border border-line bg-surface-2 px-3.5 text-base text-ink placeholder:text-muted/50 focus:border-accent focus:outline-none transition-colors"
                />
              </div>

              <div className="flex items-start gap-3 pt-2">
                <input
                  id={consentId}
                  type="checkbox"
                  required
                  checked={form.consent}
                  onChange={handleChange("consent")}
                  className="mt-1 h-4 w-4 rounded border-line bg-surface-2 text-accent focus:ring-accent"
                />
                <label htmlFor={consentId} className="text-xs text-muted leading-relaxed cursor-pointer">
                  {auth.signup.consentCheckbox}
                </label>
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
                      <span>Creating account…</span>
                    </>
                  ) : (
                    auth.signup.submit
                  )}
                </button>
              </div>
            </form>

            <p className="mt-6 text-center text-xs text-muted">
              {auth.signup.hasAccountPrompt}{" "}
              <Link
                to="/login"
                className="text-accent underline underline-offset-4 hover:brightness-110"
              >
                {auth.signup.loginLink}
              </Link>
            </p>
          </>
        )}
      </SpotCard>
    </AuthLayout>
  );
}
