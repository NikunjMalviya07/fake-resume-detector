import { useState, useEffect } from "react";
import { NavLink, useLocation, useNavigate, Outlet, matchPath } from "react-router-dom";
import {
  Home,
  FileCheck2,
  History,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  FileText,
  User,
  GraduationCap,
  GitBranch,
  Mail,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Brand from "./ui/Brand";
import Backdrop from "./ui/Backdrop";

export default function AppShell() {
  const { name, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Screen size tracking
  const [isMobile, setIsMobile] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Desktop sidebar collapsed state (persisted in localStorage)
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === "undefined") return false;
    const width = window.innerWidth;
    if (width < 768) return false;
    if (width >= 768 && width < 1024) return true;
    const saved = localStorage.getItem("resume_guard_sidebar_collapsed");
    return saved !== null ? JSON.parse(saved) : false;
  });

  useEffect(() => {
    function handleResize() {
      const width = window.innerWidth;
      setIsMobile(width < 768);
      if (width < 768) {
        setMobileDrawerOpen(false);
      }
    }
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Save collapsed state on desktop
  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("resume_guard_sidebar_collapsed", JSON.stringify(next));
      return next;
    });
  };

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileDrawerOpen(false);
  }, [location.pathname]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (mobileDrawerOpen && isMobile) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileDrawerOpen, isMobile]);

  // Escape key handler for drawer
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape" && mobileDrawerOpen) {
        setMobileDrawerOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileDrawerOpen]);

  async function handleSignOut() {
    await signOut();
    navigate("/");
  }

  // Derive user initials and first name
  const safeName = name?.trim() || "User";
  const firstName = safeName.split(" ")[0];
  const initial = safeName.charAt(0).toUpperCase();

  // Check if we are inside a /result/:id route
  const resultMatch =
    matchPath("/result/:id/*", location.pathname) ||
    matchPath("/resume/:id/*", location.pathname);
  const reportId = resultMatch?.params?.id;

  const navItems = [
    { label: "Home", to: "/home", icon: Home },
    { label: "Verify Resume", to: "/upload", icon: FileCheck2 },
    { label: "History", to: "/history", icon: History },
  ];

  const reportItems = reportId
    ? [
        { label: "Overview", to: `/result/${reportId}`, exact: true, icon: FileText, color: "var(--accent)" },
        { label: "Personal Details", to: `/result/${reportId}/personal`, icon: User, color: "var(--pass)" },
        { label: "Education", to: `/result/${reportId}/education`, icon: GraduationCap, color: "var(--pass)" },
        { label: "GitHub", to: `/result/${reportId}/github`, icon: GitBranch, color: "var(--pass)" },
        { label: "Email", to: `/result/${reportId}/email`, icon: Mail, color: "var(--partial)" },
      ]
    : [];

  const navLinkClass = ({ isActive }) =>
    `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? "border border-accent/40 bg-accent/10 text-accent font-semibold"
        : "border border-transparent text-muted hover:bg-surface-2 hover:text-ink"
    }`;

  const renderSidebarContent = (inDrawer = false) => (
    <div className="flex h-full flex-col justify-between p-3">
      <div className="space-y-6">
        {/* Toggle Collapse Button (Desktop Only) */}
        {!inDrawer && (
          <div className="flex items-center justify-between px-2 pt-1 pb-2">
            {!collapsed && (
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted/70">
                MENU
              </span>
            )}
            <button
              onClick={toggleCollapsed}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!collapsed}
              className={`grid h-8 w-8 place-items-center rounded-lg border border-line bg-surface-2 text-muted hover:border-line-hover hover:text-ink transition-colors ${
                collapsed ? "mx-auto" : ""
              }`}
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          </div>
        )}

        {inDrawer && (
          <div className="px-2 pt-1 pb-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted/70">
              MENU
            </span>
          </div>
        )}

        {/* Primary Navigation Links */}
        <nav aria-label="Sidebar" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={navLinkClass}
                title={collapsed && !inDrawer ? item.label : undefined}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                {(!collapsed || inDrawer) && <span>{item.label}</span>}
                {collapsed && !inDrawer && (
                  <span className="pointer-events-none absolute left-full ml-3 hidden rounded-md border border-line bg-surface-2 px-2.5 py-1 text-xs font-mono text-ink shadow-md group-hover:block z-50 whitespace-nowrap">
                    {item.label}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* THIS REPORT Navigation (when inside result) */}
        {reportItems.length > 0 && (
          <div className="pt-3 border-t border-line">
            {(!collapsed || inDrawer) && (
              <p className="px-2 pb-2 font-mono text-[11px] uppercase tracking-wider text-muted/70">
                THIS REPORT
              </p>
            )}
            <nav className="space-y-1">
              {reportItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.exact}
                    className={navLinkClass}
                    title={collapsed && !inDrawer ? item.label : undefined}
                  >
                    <div className="relative">
                      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <span
                        className="absolute -top-1 -right-1 h-2 w-2 rounded-full ring-2 ring-surface"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                    </div>
                    {(!collapsed || inDrawer) && (
                      <span className="truncate text-xs">{item.label}</span>
                    )}
                    {collapsed && !inDrawer && (
                      <span className="pointer-events-none absolute left-full ml-3 hidden rounded-md border border-line bg-surface-2 px-2.5 py-1 text-xs font-mono text-ink shadow-md group-hover:block z-50 whitespace-nowrap">
                        {item.label}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        )}
      </div>

      {/* Pinned Sign Out Button */}
      <div className="border-t border-line pt-3">
        <button
          onClick={handleSignOut}
          className="group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:bg-surface-2 hover:text-fail transition-colors"
          title={collapsed && !inDrawer ? "Sign out" : undefined}
        >
          <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
          {(!collapsed || inDrawer) && <span>Sign out</span>}
          {collapsed && !inDrawer && (
            <span className="pointer-events-none absolute left-full ml-3 hidden rounded-md border border-line bg-surface-2 px-2.5 py-1 text-xs font-mono text-ink shadow-md group-hover:block z-50 whitespace-nowrap">
              Sign out
            </span>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-dvh flex flex-col bg-bg text-ink overflow-x-clip">
      <Backdrop />

      {/* Connected Top Navbar */}
      <header
        className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur-md"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        <div className="flex h-14 w-full items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open menu"
              className="grid h-10 w-10 place-items-center rounded-xl border border-line text-muted md:hidden hover:border-line-hover hover:text-ink"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Brand to="/home" />
          </div>

          {/* User chip */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2.5 rounded-full border border-line bg-surface-2 px-3 py-1 text-xs text-ink">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-accent text-[11px] font-bold text-bg font-mono">
                {initial}
              </span>
              <span className="hidden font-sans font-medium sm:inline">
                {firstName}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout Area: Connected Sidebar + Main Content */}
      <div className="relative z-10 flex flex-1">
        {/* Desktop Collapsible Left Sidebar */}
        <aside
          aria-label="Sidebar"
          className={`sticky top-14 hidden md:flex flex-col border-r border-line bg-surface transition-[width] duration-200 ease-in-out shrink-0 overflow-y-auto ${
            collapsed ? "w-[72px]" : "w-[260px]"
          }`}
          style={{ height: "calc(100dvh - 56px)" }}
        >
          {renderSidebarContent(false)}
        </aside>

        {/* Mobile Drawer Backdrop & Drawer */}
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            {/* Dimmed backdrop */}
            <div
              className="fixed inset-0 bg-bg/80 backdrop-blur-sm transition-opacity"
              onClick={() => setMobileDrawerOpen(false)}
              aria-hidden="true"
            />
            {/* Drawer */}
            <div
              className="relative z-10 flex h-full w-[280px] max-w-[85vw] flex-col border-r border-line bg-surface shadow-2xl"
              style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
            >
              <div className="flex h-14 items-center justify-between border-b border-line px-4">
                <Brand to="/home" />
                <button
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close menu"
                  className="rounded-lg p-1.5 text-muted hover:text-ink"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                {renderSidebarContent(true)}
              </div>
            </div>
          </div>
        )}

        {/* Main Content Workspace */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
