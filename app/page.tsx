"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "./lib/api";
import { useLanguage } from "./lib/LanguageContext";
import { useTheme } from "./lib/ThemeContext";

export default function LoginPage() {
  const router = useRouter();
  const { t, lang, setLang } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  // Common Form States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // Registration Form States
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [age, setAge] = useState("");
  const [phone, setPhone] = useState("");

  // Flow Control States
  const [isRegister, setIsRegister] = useState(false);
  const [isOtpStep, setIsOtpStep] = useState(false);
  const [otpCodeInput, setOtpCodeInput] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    // If already logged in, redirect to dashboard
    const user = api.getCurrentUser();
    if (user) {
      router.push("/dashboard");
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (isOtpStep) {
        // Verify OTP code and automatically log in
        await api.verifyRegister(otpCodeInput);
        router.push("/dashboard");
      } else if (isRegister) {
        // Register action - triggers generation of SMS verification code
        if (!firstName || !lastName || !phone) {
          throw new Error(
            lang === "en"
              ? "Please fill all details!"
              : lang === "ru"
              ? "Пожалуйста, заполните все поля!"
              : "Лутфан тамоми майдонҳоро пур кунед!"
          );
        }

        const digitsOnly = phone.replace(/\D/g, "");
        if (digitsOnly.length < 9) {
          throw new Error(
            lang === "en"
              ? "Phone number must contain at least 9 digits!"
              : lang === "ru"
              ? "Номер телефона должен содержать минимум 9 цифр!"
              : "Рақами телефон бояд ҳадди аққал аз 9 рақам иборат бошад!"
          );
        }

        await api.register({
          email,
          password,
          firstName,
          lastName,
          age: parseInt(age) || 0,
          phoneNumber: phone,
        });
        
        setIsOtpStep(true);
        setSuccess(
          lang === "en"
            ? "Verification code sent to your phone!"
            : lang === "ru"
            ? "Код подтверждения отправлен на ваш телефон!"
            : "Коди тасдиқ ба рақами телефони шумо фиристода шуд!"
        );
      } else {
        // Standard Login
        await api.login(email, password);
        router.push("/dashboard");
      }
    } catch (err: any) {
      setError(err.message || t("login_error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)] relative px-4 overflow-hidden py-10">
      {/* Floating Header Controls (Language & Theme) */}
      <div className="absolute top-4 right-4 flex items-center gap-3 z-20">
        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2.5 rounded-2xl bg-zinc-900/10 dark:bg-zinc-900/80 border border-zinc-300 dark:border-zinc-800 text-zinc-650 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white cursor-pointer transition-all"
          title="Toggle Theme"
        >
          {theme === "dark" ? (
            <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
            </svg>
          ) : (
            <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          )}
        </button>

        {/* Language Selector */}
        <div className="flex gap-1 bg-zinc-900/10 dark:bg-zinc-900/80 border border-zinc-300 dark:border-zinc-800 p-1 rounded-2xl">
          {(["tj", "ru", "en"] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase cursor-pointer transition-all ${
                lang === l ? "bg-lime-400 text-black shadow-md" : "text-zinc-650 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Decorative Blur Backgrounds */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-lime-400/10 blur-[120px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-emerald-500/5 blur-[150px] pointer-events-none animate-pulse"></div>

      <div className="w-full max-w-md z-10">
        {/* Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex h-14 w-14 rounded-2xl bg-lime-400 items-center justify-center text-black font-extrabold text-2xl shadow-xl shadow-lime-400/20 mb-4 animate-bounce">
            G
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--foreground)] glow-text">
            GYM
          </h1>
        </div>

        {/* Login/Register Box */}
        <div className="glass-container rounded-3xl border border-zinc-300/40 dark:border-zinc-800/80 p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-lime-400/30 to-transparent"></div>

          <h2 className="text-xl font-bold text-[var(--foreground)] mb-6">
            {isOtpStep
              ? lang === "en"
                ? "Verify Phone Number"
                : lang === "ru"
                ? "Подтверждение телефона"
                : "Тасдиқи рақами телефон"
              : isRegister
              ? t("signup_title")
              : t("login_title")}
          </h2>

          {error && (
            <div className="mb-5 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium flex items-center gap-2 animate-shake">
              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium flex items-center gap-2">
              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isOtpStep ? (
              // OTP Code Entry Step
              <div>
                <p className="text-xs text-zinc-500 mb-3">
                  {lang === "en"
                    ? "Enter the 4-digit verification code sent to your mobile phone number:"
                    : lang === "ru"
                    ? "Введите 4-значный проверочный код, отправленный на ваш номер телефона:"
                    : "Коди тасдиқи 4-рақамаро, ки ба рақами телефони шумо фиристода шуд, ворид кунед:"}
                </p>
                <input
                  type="text"
                  required
                  value={otpCodeInput}
                  onChange={(e) => setOtpCodeInput(e.target.value)}
                  className="w-full glass-input px-4 py-3.5 rounded-2xl text-center font-bold tracking-widest text-lg"
                  placeholder="••••"
                  maxLength={6}
                />
              </div>
            ) : isRegister ? (
              // Full Registration Fields
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      {lang === "en" ? "First Name" : lang === "ru" ? "Имя" : "Ном"}
                    </label>
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full glass-input px-3.5 py-2.5 rounded-xl text-xs"
                      placeholder="Alisher"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      {lang === "en" ? "Last Name" : lang === "ru" ? "Фамилия" : "Насаб"}
                    </label>
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full glass-input px-3.5 py-2.5 rounded-xl text-xs"
                      placeholder="Sobirov"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-1">
                    <label className="block text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      {lang === "en" ? "Age" : lang === "ru" ? "Возраст" : "Син"}
                    </label>
                    <input
                      type="number"
                      required
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      className="w-full glass-input px-3.5 py-2.5 rounded-xl text-xs"
                      placeholder="25"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      {lang === "en" ? "Phone" : lang === "ru" ? "Телефон" : "Телефон"}
                    </label>
                    <input
                      type="text"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full glass-input px-3.5 py-2.5 rounded-xl text-xs font-mono"
                      placeholder="+992XXXXXXXXX"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                    {t("email")}
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full glass-input px-3.5 py-2.5 rounded-xl text-xs"
                    placeholder="email@example.com"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                    {t("password")}
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full glass-input px-3.5 py-2.5 rounded-xl text-xs"
                    placeholder="••••••••"
                  />
                </div>
              </>
            ) : (
              // Simple Login Fields
              <>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-2 uppercase tracking-wider">
                    {t("email")}
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full glass-input px-4 py-3.5 rounded-2xl text-sm"
                    placeholder="email@example.com"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                      {t("password")}
                    </label>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="w-full glass-input pl-4 pr-12 py-3.5 rounded-2xl text-sm"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-4 flex items-center text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                    >
                      {showPassword ? (
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.5 3.5M17 17l3.5 3.5" />
                        </svg>
                      ) : (
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-6 py-3.5 bg-lime-400 hover:bg-lime-500 text-black font-bold text-sm rounded-2xl transition-all duration-300 shadow-lg shadow-lime-400/20 hover:shadow-lime-400/30 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55"
            >
              {loading ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent"></div>
                  {t("login_loading")}
                </>
              ) : isOtpStep ? (
                lang === "en"
                  ? "Verify & Continue"
                  : lang === "ru"
                  ? "Подтвердить и войти"
                  : "Тасдиқ ва ворид шудан"
              ) : isRegister ? (
                t("signup_btn")
              ) : (
                t("login_btn")
              )}
            </button>
          </form>

          {/* Toggle Login/Signup links */}
          <div className="mt-6 pt-6 border-t border-zinc-200 dark:border-zinc-800/80 text-center text-xs text-zinc-500">
            {isOtpStep ? (
              <button
                type="button"
                onClick={() => {
                  setIsOtpStep(false);
                  setError("");
                  setSuccess("");
                }}
                className="text-lime-650 dark:text-lime-400 font-bold hover:underline cursor-pointer"
              >
                {lang === "en" ? "Go Back" : lang === "ru" ? "Назад" : "Ба қафо"}
              </button>
            ) : isRegister ? (
              <>
                {t("have_account")}{" "}
                <button
                  type="button"
                  onClick={() => {
                    setIsRegister(false);
                    setError("");
                    setSuccess("");
                  }}
                  className="text-lime-650 dark:text-lime-400 font-bold hover:underline cursor-pointer"
                >
                  {t("link_login")}
                </button>
              </>
            ) : (
              <>
                {t("no_account")}{" "}
                <button
                  type="button"
                  onClick={() => {
                    setIsRegister(true);
                    setError("");
                    setSuccess("");
                  }}
                  className="text-lime-650 dark:text-lime-400 font-bold hover:underline cursor-pointer"
                >
                  {t("link_signup")}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
