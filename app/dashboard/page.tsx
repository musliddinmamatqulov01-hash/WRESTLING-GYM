"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ScheduleSlotDto } from "../lib/api";
import { useLanguage } from "../lib/LanguageContext";

type ZoneKey = "Cardio" | "Strength" | "Yoga" | "Reception";

export default function DashboardPage() {
  const { t, lang } = useLanguage();
  const [stats, setStats] = useState({
    activeClients: 0,
    attendanceToday: 0,
    monthlyRevenue: 0,
    activeTrainers: 0,
  });
  const [selectedZone, setSelectedZone] = useState<ZoneKey>("Reception");
  const [loading, setLoading] = useState(true);
  const [slots, setSlots] = useState<ScheduleSlotDto[]>([]);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const today = new Date().toISOString().split("T")[0];
        const currentMonth = today.substring(0, 7);

        const [clients, trainers, revenue, allSlots] = await Promise.all([
          api.getClients(),
          api.getTrainers(),
          api.getRevenueSummary(currentMonth),
          api.getScheduleSlots(),
        ]);

        const absents = await api.getAbsentToday();
        const activeCount = clients.filter(c => c.status === 0).length;
        const presentToday = Math.max(0, activeCount - absents.length);

        setStats({
          activeClients: activeCount,
          attendanceToday: presentToday,
          monthlyRevenue: revenue ? revenue.totalCollected : 0,
          activeTrainers: trainers.length,
        });

        setSlots(allSlots);
      } catch (e) {
        console.error("Error loading stats:", e);
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, []);

  const getZoneName = (zone: ZoneKey) => {
    switch (zone) {
      case "Cardio":
        return lang === "en" ? "Cardio Blast Zone" : lang === "ru" ? "Кардио зона (Cardio Blast)" : "Минтақаи Кардио (Cardio Blast)";
      case "Strength":
        return lang === "en" ? "Strength Zone" : lang === "ru" ? "Силовая зона (Strength)" : "Минтақаи Қудратӣ (Strength Zone)";
      case "Yoga":
        return lang === "en" ? "Yoga & Mind Studio" : lang === "ru" ? "Студия Йоги и Растяжки" : "Студияи Йога ва Оромӣ (Mind & Body)";
      case "Reception":
        return lang === "en" ? "Reception Welcome Desk" : lang === "ru" ? "Ресепшн (Welcome Desk)" : "Қабулгоҳ & Бақайдгирӣ (Welcome Desk)";
    }
  };

  const getZoneDesc = (zone: ZoneKey) => {
    switch (zone) {
      case "Cardio":
        return lang === "en"
          ? "Cardiovascular zone equipped with modern treadmills and exercise bikes."
          : lang === "ru"
          ? "Зона кардио-тренировок с современными беговыми дорожками и велотренажерами."
          : "Минтақаи машқҳои дилу рагҳо бо тредмилҳо ва дучархаҳои муосир.";
      case "Strength":
        return lang === "en"
          ? "Area for heavy strength training, free weights, barbells, and machines."
          : lang === "ru"
          ? "Место для тренировок со свободными весами, штангами и силовыми тренажерами."
          : "Минтақаи машқ бо вазнҳои вазнин, штангаҳо ва мошинҳои симуляторӣ.";
      case "Yoga":
        return lang === "en"
          ? "Calm environment for group yoga, stretching, and pilates sessions."
          : lang === "ru"
          ? "Тихое пространство для групповых занятий йогой, растяжкой и пилатесом."
          : "Муҳити ором барои дарсҳои гурӯҳии йога, дароз кардани мушакҳо ва пилатес.";
      case "Reception":
        return lang === "en"
          ? "Main reception desk for checking in and registering new memberships."
          : lang === "ru"
          ? "Главная стойка регистрации для отметки визитов и покупки абонементов."
          : "Пештахтаи асосӣ барои сабти ташрифҳо ва хариди кортҳои аъзогӣ.";
    }
  };

  const getZoneEquipment = (zone: ZoneKey) => {
    if (lang === "en") {
      switch (zone) {
        case "Cardio":
          return ["Treadmills", "Exercise Bikes", "Ellipticals", "HIIT Platform"];
        case "Strength":
          return ["Barbells & Dumbbells", "Strength Machines", "Benches", "Crossfit Cage"];
        case "Yoga":
          return ["Yoga Mats", "Wood Blocks", "Fitness Balls", "Wall Mirrors"];
        case "Reception":
          return ["Admin Terminal", "RFID Scanner", "Turnstile", "Protein Bar"];
      }
    } else if (lang === "ru") {
      switch (zone) {
        case "Cardio":
          return ["Беговые дорожки", "Велотренажеры", "Эллипсы", "Платформа HIIT"];
        case "Strength":
          return ["Штанги и Гантели", "Силовые тренажеры", "Скамьи", "Кроссфит рама"];
        case "Yoga":
          return ["Коврики для йоги", "Деревянные блоки", "Фитболы", "Большие зеркала"];
        case "Reception":
          return ["Компьютер ресепшна", "RFID Сканер карт", "Турникет", "Протеиновый бар"];
      }
    } else {
      switch (zone) {
        case "Cardio":
          return ["Давандаҳо (Treadmills)", "Дучархаҳо (Bikes)", "Эллиптикҳо", "Сатҳи HIIT"];
        case "Strength":
          return ["Штангаҳо ва Гантелҳо", "Симуляторҳои қудратӣ", "Скамьяҳо", "Кроссфит-рама"];
        case "Yoga":
          return ["Колинҳои йога (Mats)", "Блокҳои ҳезумӣ", "Тӯбҳои фитнес", "Оинаҳои калон"];
        case "Reception":
          return ["Компютери бақайдгирӣ", "Сканнери RFID кортҳо", "Турникет", "Магазини сафедаҳо"];
      }
    }
  };

  const getZoneTrainer = (zone: ZoneKey) => {
    switch (zone) {
      case "Cardio":
        return lang === "en" ? "Alexander Mercer" : lang === "ru" ? "Александр Мерсер" : "Александр Мерсер";
      case "Strength":
        return lang === "en" ? "Elena Rostova" : lang === "ru" ? "Елена Ростова" : "Елена Ростова";
      case "Yoga":
        return lang === "en" ? "Marcus Vance" : lang === "ru" ? "Маркус Ванс" : "Маркус Ванс";
      case "Reception":
        return lang === "en" ? "Duty Manager" : lang === "ru" ? "Дежурный менеджер" : "Мудири навбатдор";
    }
  };

  const getRoleLabel = () => {
    return lang === "en" ? "Specialist" : lang === "ru" ? "Специалист" : "Мутахассис";
  };

  const zoneClasses = slots.filter(s => s.zone === selectedZone);

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[var(--foreground)] tracking-tight glow-text">
            {t("welcome_admin")} 👋
          </h1>
          <p className="text-zinc-400 text-xs md:text-sm mt-1">
            {t("welcome_desc")}
          </p>
        </div>
        <div className="text-zinc-500 text-xs font-mono bg-zinc-900/60 border border-zinc-800 px-4 py-2.5 rounded-2xl">
          {t("today_date")}: <span className="text-zinc-200">{new Date().toLocaleDateString(lang === "en" ? "en-US" : lang === "ru" ? "ru-RU" : "tg-TJ")}</span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stat 1 */}
        <div className="glass-card rounded-3xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-lime-400/5 rounded-full blur-2xl"></div>
          <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider mb-2">{t("stat_clients")}</p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl md:text-4xl font-extrabold text-[var(--foreground)] glow-text">
              {loading ? "..." : stats.activeClients}
            </span>
            <span className="text-xs text-lime-400 font-semibold">+4 {t("stat_clients_sub")}</span>
          </div>
        </div>

        {/* Stat 2 */}
        <div className="glass-card rounded-3xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-400/5 rounded-full blur-2xl"></div>
          <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider mb-2">{t("stat_attendance")}</p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl md:text-4xl font-extrabold text-[var(--foreground)] glow-text">
              {loading ? "..." : stats.attendanceToday}
            </span>
            <span className="text-xs text-emerald-400 font-semibold">
              {!loading && stats.activeClients > 0
                ? `${Math.round((stats.attendanceToday / stats.activeClients) * 100)}% ${t("stat_attendance_sub")}`
                : `0% ${t("stat_attendance_sub")}`}
            </span>
          </div>
        </div>

        {/* Stat 3 */}
        <div className="glass-card rounded-3xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-400/5 rounded-full blur-2xl"></div>
          <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider mb-2">{t("stat_revenue")}</p>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl md:text-4xl font-extrabold text-[var(--foreground)] glow-text">
              ${loading ? "..." : stats.monthlyRevenue}
            </span>
            <span className="text-zinc-400 text-xs">USD</span>
          </div>
        </div>

        {/* Stat 4 */}
        <div className="glass-card rounded-3xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-400/5 rounded-full blur-2xl"></div>
          <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider mb-2">{t("stat_trainers")}</p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl md:text-4xl font-extrabold text-[var(--foreground)] glow-text">
              {loading ? "..." : stats.activeTrainers}
            </span>
            <span className="text-xs text-purple-400 font-semibold">{stats.activeTrainers} {t("stat_trainers_sub")}</span>
          </div>
        </div>
      </div>

      {/* Main Grid: 3D Interactive Map & Zone Details */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Column 1 & 2: 3D Gym Map Viewport */}
        <div className="xl:col-span-2 glass-container rounded-3xl p-5 flex flex-col relative">
          <div className="flex items-center justify-between mb-4 z-10">
            <div>
              <h2 className="text-lg font-bold text-[var(--foreground)]">{t("map_title")}</h2>
              <p className="text-zinc-500 text-xs mt-0.5">{t("map_desc")}</p>
            </div>
            {/* Legend indicators */}
            <div className="hidden sm:flex items-center gap-4 text-[10px] font-semibold">
              <span className="flex items-center gap-1.5 text-lime-400"><span className="h-2 w-2 rounded-full bg-lime-400 shadow-sm"></span>Cardio</span>
              <span className="flex items-center gap-1.5 text-blue-400"><span className="h-2 w-2 rounded-full bg-blue-400 shadow-sm"></span>Strength</span>
              <span className="flex items-center gap-1.5 text-purple-400"><span className="h-2 w-2 rounded-full bg-purple-400 shadow-sm"></span>Yoga</span>
              <span className="flex items-center gap-1.5 text-pink-400"><span className="h-2 w-2 rounded-full bg-pink-400 shadow-sm"></span>Reception</span>
            </div>
          </div>

          {/* 3D Map Viewport */}
          <div className="isometric-viewport relative flex-1 min-h-[380px]">
            <div className="isometric-scene scale-[0.85] sm:scale-100">
              {/* Floor base */}
              <div className="gym-floor">
                {/* 3D Grid mesh overlay */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:25px_25px] w-full h-full rounded-lg"></div>
              </div>

              {/* CARDIO ZONE */}
              <div
                onClick={() => setSelectedZone("Cardio")}
                className={`gym-zone ${selectedZone === "Cardio" ? "bg-lime-400/25 border-lime-400 glow-effect" : ""}`}
                style={{ top: "10%", left: "10%", width: "38%", height: "38%" }}
              >
                <div className="gym-zone-label">
                  <div className="font-extrabold text-[9px] uppercase tracking-widest text-lime-400">Cardio</div>
                  <div className="text-[7px] text-zinc-400 mt-0.5">Treadmills</div>
                </div>

                {/* 3D Cubes representing treadmills */}
                <div className="prop-3d" style={{ top: "15%", left: "20%", width: "24px", height: "35px", transform: "translateZ(10px)" }}>
                  <div className="cube-3d" style={{ "--cube-depth": "12px", "--cube-width": "12px", "--cube-height": "16px" } as any}>
                    <div className="cube-face cube-face-front"></div>
                    <div className="cube-face cube-face-back"></div>
                    <div className="cube-face cube-face-left"></div>
                    <div className="cube-face cube-face-right"></div>
                    <div className="cube-face cube-face-top" style={{ background: "#a3e635" }}></div>
                  </div>
                </div>
                <div className="prop-3d" style={{ top: "15%", left: "60%", width: "24px", height: "35px", transform: "translateZ(10px)" }}>
                  <div className="cube-3d" style={{ "--cube-depth": "12px", "--cube-width": "12px", "--cube-height": "16px" } as any}>
                    <div className="cube-face cube-face-front"></div>
                    <div className="cube-face cube-face-back"></div>
                    <div className="cube-face cube-face-left"></div>
                    <div className="cube-face cube-face-right"></div>
                    <div className="cube-face cube-face-top" style={{ background: "#a3e635" }}></div>
                  </div>
                </div>
              </div>

              {/* STRENGTH ZONE */}
              <div
                onClick={() => setSelectedZone("Strength")}
                className={`gym-zone ${selectedZone === "Strength" ? "bg-blue-400/25 border-blue-400 glow-effect" : ""}`}
                style={{ top: "10%", left: "52%", width: "38%", height: "38%" }}
              >
                <div className="gym-zone-label">
                  <div className="font-extrabold text-[9px] uppercase tracking-widest text-blue-400">Strength</div>
                  <div className="text-[7px] text-zinc-400 mt-0.5">Weights</div>
                </div>

                {/* 3D Cubes representing power racks */}
                <div className="prop-3d" style={{ top: "40%", left: "40%", width: "40px", height: "40px", transform: "translateZ(15px)" }}>
                  <div className="cube-3d" style={{ "--cube-depth": "20px", "--cube-width": "20px", "--cube-height": "25px" } as any}>
                    <div className="cube-face cube-face-front" style={{ background: "#4b5563" }}></div>
                    <div className="cube-face cube-face-back" style={{ background: "#374151" }}></div>
                    <div className="cube-face cube-face-left" style={{ background: "#1f2937" }}></div>
                    <div className="cube-face cube-face-right" style={{ background: "#111827" }}></div>
                    <div className="cube-face cube-face-top" style={{ background: "#60a5fa" }}></div>
                  </div>
                </div>
              </div>

              {/* YOGA STUDIO */}
              <div
                onClick={() => setSelectedZone("Yoga")}
                className={`gym-zone ${selectedZone === "Yoga" ? "bg-purple-400/25 border-purple-400 glow-effect" : ""}`}
                style={{ top: "52%", left: "10%", width: "38%", height: "38%" }}
              >
                <div className="gym-zone-label">
                  <div className="font-extrabold text-[9px] uppercase tracking-widest text-purple-400">Yoga Studio</div>
                  <div className="text-[7px] text-zinc-400 mt-0.5">Classes</div>
                </div>

                {/* Flat blocks representing yoga mats */}
                <div className="prop-3d" style={{ top: "30%", left: "20%", width: "35px", height: "15px", transform: "translateZ(1px)" }}>
                  <div className="w-full h-full bg-purple-500/60 rounded-sm transform rotateZ(15deg)"></div>
                </div>
                <div className="prop-3d" style={{ top: "60%", left: "50%", width: "35px", height: "15px", transform: "translateZ(1px)" }}>
                  <div className="w-full h-full bg-purple-500/60 rounded-sm transform rotateZ(15deg)"></div>
                </div>
              </div>

              {/* RECEPTION */}
              <div
                onClick={() => setSelectedZone("Reception")}
                className={`gym-zone ${selectedZone === "Reception" ? "bg-pink-400/25 border-pink-400 glow-effect" : ""}`}
                style={{ top: "52%", left: "52%", width: "38%", height: "38%" }}
              >
                <div className="gym-zone-label">
                  <div className="font-extrabold text-[9px] uppercase tracking-widest text-pink-400">Reception</div>
                  <div className="text-[7px] text-zinc-400 mt-0.5">Entrance</div>
                </div>

                {/* Cube representing front desk */}
                <div className="prop-3d" style={{ top: "20%", left: "20%", width: "50px", height: "15px", transform: "translateZ(12px)" }}>
                  <div className="cube-3d" style={{ "--cube-depth": "7px", "--cube-width": "25px", "--cube-height": "12px" } as any}>
                    <div className="cube-face cube-face-front" style={{ background: "#ec4899" }}></div>
                    <div className="cube-face cube-face-back"></div>
                    <div className="cube-face cube-face-left"></div>
                    <div className="cube-face cube-face-right"></div>
                    <div className="cube-face cube-face-top" style={{ background: "#f472b6" }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Column 3: Zone Details Panel */}
        <div className="glass-container rounded-3xl p-6 flex flex-col justify-between">
          <div>
            {/* Header info */}
            <div className="flex items-center gap-3 mb-6">
              <div className={`h-10 w-10 rounded-xl flex items-center justify-center text-lg font-bold bg-zinc-900 border border-zinc-800 text-lime-400`}>
                {selectedZone[0]}
              </div>
              <div>
                <h3 className="font-bold text-[var(--foreground)] text-base leading-tight">
                  {getZoneName(selectedZone)}
                </h3>
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">{t("zone_details")}</span>
              </div>
            </div>

            <p className="text-zinc-400 text-xs leading-relaxed mb-6">
              {getZoneDesc(selectedZone)}
            </p>

            {/* Equipment list */}
            <div className="mb-6">
              <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider mb-3">{t("equipment")}</h4>
              <ul className="grid grid-cols-2 gap-2">
                {getZoneEquipment(selectedZone).map((eq, i) => (
                  <li key={i} className="flex items-center gap-2 bg-zinc-900/50 border border-zinc-800/60 rounded-xl px-3 py-2 text-[10px] text-zinc-300 font-medium">
                    <span className="h-1.5 w-1.5 rounded-full bg-lime-400"></span>
                    {eq}
                  </li>
                ))}
              </ul>
            </div>

            {/* Active Trainer */}
            <div className="mb-6">
              <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2.5">{t("active_trainer")}</h4>
              <div className="flex items-center gap-3 bg-zinc-900/40 border border-zinc-800 px-4 py-3 rounded-2xl">
                <div className="h-8 w-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-xs font-bold text-zinc-300">
                  {getZoneTrainer(selectedZone)[0] || "M"}
                </div>
                <div>
                  <p className="text-xs text-[var(--foreground)] font-semibold">{getZoneTrainer(selectedZone)}</p>
                  <p className="text-[9px] text-zinc-500">{getRoleLabel()}</p>
                </div>
              </div>
            </div>

            {/* Upcoming Classes in Zone */}
            <div>
              <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2.5">{t("zone_classes")}</h4>
              {zoneClasses.length === 0 ? (
                <p className="text-zinc-650 text-xs italic">{t("no_classes")}</p>
              ) : (
                <div className="space-y-2">
                  {zoneClasses.slice(0, 2).map((c) => (
                    <div key={c.id} className="flex items-center justify-between bg-zinc-950 border border-zinc-900 px-3 py-2 rounded-xl text-[10px]">
                      <div>
                        <p className="font-bold text-zinc-300">{c.className}</p>
                        <p className="text-[9px] text-zinc-500">Staff: {c.trainerName}</p>
                      </div>
                      <span className="text-lime-400 font-semibold bg-lime-500/10 px-2 py-0.5 rounded-md">
                        {c.startTime} - {c.endTime}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-zinc-800/80">
            {selectedZone === "Reception" ? (
              <Link
                href="/dashboard/clients"
                className="w-full flex items-center justify-center gap-2 py-3 bg-lime-400 hover:bg-lime-500 text-black font-bold text-xs rounded-2xl transition-all duration-300 shadow-md shadow-lime-400/10 cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
                {t("btn_new_client")}
              </Link>
            ) : (
              <Link
                href="/dashboard/schedule"
                className="w-full flex items-center justify-center gap-2 py-3 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white font-bold text-xs rounded-2xl transition-all duration-300 cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.246.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                {t("btn_view_schedule")}
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
