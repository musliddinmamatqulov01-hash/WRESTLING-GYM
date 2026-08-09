"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { api, checkBackendHealth } from "../lib/api";
import { useLanguage } from "../lib/LanguageContext";
import { useTheme } from "../lib/ThemeContext";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter();
  const pathname = usePathname();
  const { t, lang, setLang } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ email: string; role: string } | null>(null);
  const [isOnline, setIsOnline] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    // Authenticate check
    const currentUser = api.getCurrentUser();
    if (!currentUser) {
      router.push("/");
    } else {
      setUser(currentUser);
      setLoading(false);
    }

    // Health check
    checkBackendHealth().then((health) => {
      setIsOnline(health);
    });

    // Periodical health check
    const interval = setInterval(() => {
      checkBackendHealth().then((health) => {
        setIsOnline(health);
      });
    }, 10000);

    return () => clearInterval(interval);
  }, [router]);

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogoutClick = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    api.logout();
    router.push("/");
  };

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[var(--background)]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-t-lime-400 border-zinc-800"></div>
          <p className="text-zinc-400 text-sm animate-pulse">Loading...</p>
        </div>
      </div>
    );
  }

  const menuItems = [
    {
      name: t("menu_dashboard"),
      path: "/dashboard",
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z" />
        </svg>
      ),
    },
    {
      name: t("menu_clients"),
      path: "/dashboard/clients",
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 01-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
    },
    {
      name: t("menu_schedule"),
      path: "/dashboard/schedule",
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      name: t("menu_payments"),
      path: "/dashboard/payments",
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      name: t("menu_trainers"),
      path: "/dashboard/trainers",
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
    },
    {
      name: t("menu_plans"),
      path: "/dashboard/plans",
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
    },
  ];

  const allowedMenuItems = menuItems.filter((item) => {
    if (user?.role === "Client") {
      return item.path === "/dashboard" || item.path === "/dashboard/schedule";
    }
    return true;
  });

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--background)]">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 glass-container border-r border-zinc-300/40 dark:border-zinc-800/80 p-5 shrink-0 z-30">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-6 px-2">
          <div className="h-9 w-9 rounded-xl bg-lime-400 flex items-center justify-center text-black font-extrabold text-lg shadow-lg shadow-lime-400/20">
            G
          </div>
          <div>
            <h1 className="font-bold text-[var(--foreground)] text-md tracking-tight glow-text">{t("gym_admin")}</h1>
            <p className="text-[10px] text-zinc-500 font-medium">{t("system_control")}</p>
          </div>
        </div>

        {/* Theme & Language selector */}
        <div className="flex items-center gap-2 mb-4">
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-2xl bg-zinc-900/5 dark:bg-zinc-900/50 border border-zinc-300 dark:border-zinc-850 text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-all cursor-pointer"
            title="Toggle Theme"
          >
            {theme === "dark" ? (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            )}
          </button>

          <div className="flex-1 flex gap-1 bg-zinc-900/5 dark:bg-zinc-900/50 border border-zinc-300 dark:border-zinc-850 p-1 rounded-2xl">
            {(["tj", "ru", "en"] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`flex-1 py-1.5 rounded-xl text-[10px] font-bold uppercase transition-all cursor-pointer ${
                  lang === l ? "bg-lime-400 text-black shadow-sm" : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Status Indicator */}
        <div className="mb-6 px-3 py-2.5 rounded-xl bg-zinc-900/5 dark:bg-zinc-900/50 border border-zinc-300 dark:border-zinc-850 flex items-center gap-3">
          <div className={`h-2.5 w-2.5 rounded-full ${isOnline ? "bg-emerald-400 animate-pulse shadow-[0_0_10px_rgba(52,211,153,0.5)]" : "bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.5)]"}`}></div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">{t("db_status")}</p>
            <p className="text-xs text-[var(--foreground)] font-medium truncate">
              {isOnline ? t("db_online") : t("db_offline")}
            </p>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 space-y-1">
          {allowedMenuItems.map((item) => {
            const active = pathname === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  active
                    ? "bg-lime-400 text-black shadow-lg shadow-lime-400/10 font-bold"
                    : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-900/5 dark:hover:bg-zinc-900/60"
                }`}
              >
                {item.icon}
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* User profile & Logout */}
        <div className="border-t border-zinc-300/40 dark:border-zinc-800/80 pt-4 mt-auto">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="h-8 w-8 rounded-full bg-zinc-200 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 flex items-center justify-center text-xs font-bold text-zinc-600 dark:text-zinc-300">
              AD
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-[var(--foreground)] font-medium truncate">{user?.email}</p>
              <p className="text-[10px] text-lime-650 dark:text-lime-400 font-semibold">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogoutClick}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/5 hover:border-rose-500/20 text-xs font-semibold transition-all duration-200"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            {t("logout")}
          </button>
        </div>
      </aside>

      {/* Mobile navigation header */}
      <div className="flex flex-col flex-1 overflow-hidden">
        <header className="md:hidden h-16 glass-container border-b border-zinc-300/40 dark:border-zinc-800/85 px-4 flex items-center justify-between z-20">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-lime-400 flex items-center justify-center text-black font-extrabold">
              G
            </div>
            <span className="font-bold text-[var(--foreground)] text-sm">GYM</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 bg-zinc-900 px-2 py-1 rounded-full border border-zinc-850">
              <div className={`h-1.5 w-1.5 rounded-full ${isOnline ? "bg-emerald-400" : "bg-amber-400"}`}></div>
              <span className="text-[9px] text-zinc-400 font-medium">
                {isOnline ? "Online" : "Mock"}
              </span>
            </div>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-zinc-550 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={mobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
              </svg>
            </button>
          </div>
        </header>

        {/* Mobile menu dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden glass-container border-b border-zinc-300 dark:border-zinc-800 p-4 absolute top-16 left-0 w-full z-40 space-y-2 animate-in slide-in-from-top duration-200">
            {/* Mobile Controls */}
            <div className="flex items-center gap-2 mb-2">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-xl bg-zinc-900/5 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-850 text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white cursor-pointer transition-all"
              >
                {theme === "dark" ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                  </svg>
                )}
              </button>
              <div className="flex-1 flex gap-1 bg-zinc-900/5 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-850 p-1 rounded-xl">
                {(["tj", "ru", "en"] as const).map((l) => (
                  <button
                    key={l}
                    onClick={() => setLang(l)}
                    className={`flex-1 py-1 rounded-lg text-[9px] font-bold uppercase transition-all cursor-pointer ${
                      lang === l ? "bg-lime-400 text-black shadow-sm" : "text-zinc-550 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              {allowedMenuItems.map((item) => {
                const active = pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold ${
                      active ? "bg-lime-400 text-black font-bold" : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white bg-zinc-900/5 dark:bg-zinc-900/50"
                    }`}
                  >
                    {item.icon}
                    {item.name}
                  </Link>
                );
              })}
            </div>
            <div className="border-t border-zinc-300/40 dark:border-zinc-800/80 pt-3 flex items-center justify-between">
              <div className="text-[10px] text-zinc-500">
                User: <span className="text-zinc-650 dark:text-zinc-300">{user?.email}</span>
              </div>
              <button
                onClick={handleLogoutClick}
                className="text-[10px] text-rose-500 dark:text-rose-400 hover:text-rose-600 dark:hover:text-rose-350 font-bold"
              >
                {t("logout")}
              </button>
            </div>
          </div>
        )}

        {/* Custom Logout Confirmation Modal */}
        {showLogoutConfirm && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="glass-container w-full max-w-sm rounded-3xl border border-zinc-300/40 dark:border-zinc-800/80 p-6 shadow-2xl relative text-center">
              <h3 className="text-base font-extrabold text-[var(--foreground)] mb-3 uppercase tracking-wide">
                {lang === "en" ? "Sign Out" : lang === "ru" ? "Выход из системы" : "Хуруҷ аз система"}
              </h3>
              <p className="text-xs text-zinc-400 mb-6">
                {lang === "en"
                  ? "Do you really want to sign out?"
                  : lang === "ru"
                  ? "Вы действительно хотите выйти из системы?"
                  : "Оё шумо воқеан мехоҳед аз барнома хориҷ шавед?"}
              </p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  className="px-4 py-2 border border-zinc-350 dark:border-zinc-800 text-zinc-500 dark:text-zinc-300 hover:text-[var(--foreground)] rounded-xl text-xs font-semibold cursor-pointer"
                >
                  {lang === "en" ? "Cancel" : lang === "ru" ? "Отмена" : "Инкор"}
                </button>
                <button
                  onClick={() => {
                    confirmLogout();
                    setShowLogoutConfirm(false);
                  }}
                  className="px-5 py-2 bg-lime-400 hover:bg-lime-500 text-black font-extrabold rounded-xl text-xs cursor-pointer shadow-md shadow-lime-400/10"
                >
                  {lang === "en" ? "Confirm" : lang === "ru" ? "ОК" : "Тасдиқ"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-[var(--background)]">
          {children}
        </main>
      </div>
    </div>
  );
}
