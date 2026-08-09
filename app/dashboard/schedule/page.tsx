"use client";

import { useEffect, useState } from "react";
import { api, ScheduleSlotDto, TrainerShortDto, AttendanceRowDto } from "../../lib/api";
import { useLanguage } from "../../lib/LanguageContext";

export default function SchedulePage() {
  const { t, lang } = useLanguage();
  const [slots, setSlots] = useState<ScheduleSlotDto[]>([]);
  const [trainers, setTrainers] = useState<TrainerShortDto[]>([]);
  const [loading, setLoading] = useState(true);

  // Selected slot & attendance states
  const [selectedSlot, setSelectedSlot] = useState<ScheduleSlotDto | null>(null);
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split("T")[0]);
  const [attendanceRows, setAttendanceRows] = useState<AttendanceRowDto[]>([]);
  const [attLoading, setAttLoading] = useState(false);

  // Form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [newClassName, setNewClassName] = useState("");
  const [newDayOfWeek, setNewDayOfWeek] = useState(1);
  const [newStartTime, setNewStartTime] = useState("08:00");
  const [newEndTime, setNewEndTime] = useState("09:30");
  const [newTrainerId, setNewTrainerId] = useState("");
  const [newZone, setNewZone] = useState("Cardio");
  const [formError, setFormError] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  // Custom Confirm Modal State
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    isAlert: boolean;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: "",
    message: "",
    isAlert: false,
    onConfirm: () => {},
  });

  const daysOfWeek = [
    { value: 1, name: lang === "en" ? "Mon" : lang === "ru" ? "Пн" : "Душанбе" },
    { value: 2, name: lang === "en" ? "Tue" : lang === "ru" ? "Вт" : "Сешанбе" },
    { value: 3, name: lang === "en" ? "Wed" : lang === "ru" ? "Ср" : "Чоршанбе" },
    { value: 4, name: lang === "en" ? "Thu" : lang === "ru" ? "Чт" : "Панҷшанбе" },
    { value: 5, name: lang === "en" ? "Fri" : lang === "ru" ? "Пт" : "Ҷумъа" },
    { value: 6, name: lang === "en" ? "Sat" : lang === "ru" ? "Сб" : "Шанбе" },
    { value: 7, name: lang === "en" ? "Sun" : lang === "ru" ? "Вс" : "Якшанбе" },
  ];

  const fullDaysOfWeek = [
    { value: 1, name: lang === "en" ? "Monday" : lang === "ru" ? "Понедельник" : "Душанбе" },
    { value: 2, name: lang === "en" ? "Tuesday" : lang === "ru" ? "Вторник" : "Сешанбе" },
    { value: 3, name: lang === "en" ? "Wednesday" : lang === "ru" ? "Среда" : "Чоршанбе" },
    { value: 4, name: lang === "en" ? "Thursday" : lang === "ru" ? "Четверг" : "Панҷшанбе" },
    { value: 5, name: lang === "en" ? "Friday" : lang === "ru" ? "Пятница" : "Ҷумъа" },
    { value: 6, name: lang === "en" ? "Saturday" : lang === "ru" ? "Суббота" : "Шанбе" },
    { value: 7, name: lang === "en" ? "Sunday" : lang === "ru" ? "Воскресенье" : "Якшанбе" },
  ];

  useEffect(() => {
    loadSlotsAndTrainers();
  }, []);

  useEffect(() => {
    if (selectedSlot) {
      loadAttendance(selectedSlot.id, attendanceDate);
    }
  }, [selectedSlot, attendanceDate]);

  async function loadSlotsAndTrainers() {
    setLoading(true);
    try {
      const [slotList, trainerList] = await Promise.all([
        api.getScheduleSlots(),
        api.getTrainers(),
      ]);
      setSlots(slotList);
      setTrainers(trainerList);
      if (slotList.length > 0 && !selectedSlot) {
        setSelectedSlot(slotList[0]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function loadAttendance(slotId: string, date: string) {
    setAttLoading(true);
    try {
      const rows = await api.getAttendanceForSlot(slotId, date);
      setAttendanceRows(rows);
    } catch (e) {
      console.error(e);
    } finally {
      setAttLoading(false);
    }
  }

  const handleToggleAttendance = async (row: AttendanceRowDto) => {
    if (!selectedSlot) return;
    try {
      if (row.isPresent) {
        setConfirmModal({
          isOpen: true,
          title: lang === "en" ? "Info" : lang === "ru" ? "Информация" : "Маълумот",
          message: lang === "en" ? "Attendance already checked!" : lang === "ru" ? "Визит уже отмечен!" : "Ташрифи ин корбар аллакай сабт шудааст!",
          isAlert: true,
          onConfirm: () => {}
        });
      } else {
        await api.markAttendance({
          clientId: row.clientId,
          scheduleSlotId: selectedSlot.id,
          date: attendanceDate,
        });
        loadAttendance(selectedSlot.id, attendanceDate);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormLoading(true);

    try {
      if (!newTrainerId) {
        throw new Error(lang === "en" ? "Please select a trainer!" : lang === "ru" ? "Пожалуйста, выберите тренера!" : "Лутфан мураббиро интихоб кунед!");
      }
      await api.createScheduleSlot({
        className: newClassName,
        dayOfWeek: newDayOfWeek,
        startTime: newStartTime,
        endTime: newEndTime,
        trainerId: newTrainerId,
        zone: newZone,
      });

      setNewClassName("");
      setNewTrainerId("");
      setShowAddModal(false);
      loadSlotsAndTrainers();
    } catch (err: any) {
      setFormError(err.message || "Error occurred.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteSlot = (id: string) => {
    const title = lang === "en" ? "Delete Schedule" : lang === "ru" ? "Удаление занятия" : "Нест кардани ҷадвал";
    const msg = lang === "en" ? "Are you sure you want to delete this schedule slot?" : lang === "ru" ? "Вы уверены, что хотите удалить это занятие?" : "Оё шумо мутмаин ҳастед, ки мехоҳед ин дарси ҷадвалро нест кунед?";
    setConfirmModal({
      isOpen: true,
      title,
      message: msg,
      isAlert: false,
      onConfirm: async () => {
        try {
          await api.deleteScheduleSlot(id);
          setSelectedSlot(null);
          loadSlotsAndTrainers();
        } catch (e) {
          console.error(e);
        }
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header and Add button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--foreground)] tracking-tight glow-text">
            {t("schedule_title")}
          </h1>
          <p className="text-zinc-400 text-xs mt-1">
            {t("schedule_desc")}
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-lime-400 hover:bg-lime-500 text-black font-bold text-xs rounded-2xl transition-all duration-300 shadow-md shadow-lime-400/10 cursor-pointer w-full sm:w-auto"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          {t("btn_add_schedule")}
        </button>
      </div>

      {/* Main Grid: Weekly Schedule Board & Attendance Check-In Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Column 1 & 2: Weekly Schedule Board */}
        <div className="xl:col-span-2 glass-container rounded-3xl p-5 overflow-hidden flex flex-col justify-between min-h-[480px]">
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-4">{t("schedule_board")}</h2>

            {loading ? (
              <div className="py-16 flex flex-col items-center justify-center gap-3">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-t-lime-400 border-zinc-800"></div>
                <p className="text-xs text-zinc-500">Loading...</p>
              </div>
            ) : slots.length === 0 ? (
              <div className="py-20 text-center">
                <p className="text-zinc-500 text-xs italic">{t("no_slots")}</p>
              </div>
            ) : (
              <div className="flex overflow-x-auto sm:grid sm:grid-cols-7 gap-3 pb-3 sm:pb-0 text-xs scrollbar-none snap-x snap-mandatory">
                {daysOfWeek.map((day) => {
                  const daySlots = slots.filter((s) => s.dayOfWeek === day.value);
                  return (
                    <div key={day.value} className="bg-zinc-900/20 border border-zinc-850 p-2.5 rounded-2xl flex flex-col gap-2 min-h-[180px] sm:min-h-[300px] w-[180px] shrink-0 sm:w-auto snap-start">
                      <div className="font-bold text-[10px] text-zinc-400 border-b border-zinc-850 pb-1.5 mb-1.5 uppercase text-center tracking-wider">
                        {day.name}
                      </div>

                      {daySlots.length === 0 ? (
                        <div className="text-[9px] text-zinc-650 italic text-center py-6">
                          {lang === "en" ? "Empty" : lang === "ru" ? "Пусто" : "Холӣ"}
                        </div>
                      ) : (
                        daySlots.map((s) => (
                          <div
                            key={s.id}
                            onClick={() => setSelectedSlot(s)}
                            className={`p-2.5 rounded-xl border text-[9px] cursor-pointer transition-all duration-200 ${
                              selectedSlot?.id === s.id
                                ? "bg-lime-400 border-lime-400 text-black shadow-md shadow-lime-400/5 font-semibold"
                                : "bg-zinc-950 border-zinc-850 text-zinc-300 hover:border-zinc-700"
                            }`}
                          >
                            <div className="font-bold truncate">{s.className}</div>
                            <div className={`text-[8px] mt-1 ${selectedSlot?.id === s.id ? "text-black/80 font-medium" : "text-zinc-400"}`}>
                              {s.startTime} - {s.endTime}
                            </div>
                            <div className={`text-[8px] mt-0.5 truncate ${selectedSlot?.id === s.id ? "text-black/60" : "text-zinc-500"}`}>
                              {s.trainerName.split(" ").pop()}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-6 text-[10px] text-zinc-500 flex justify-between border-t border-zinc-800/80 pt-4">
            <span>
              {lang === "en"
                ? "* Click on any class to select it and manage attendance check-ins."
                : lang === "ru"
                ? "* Нажмите на любое занятие для его выбора и отметки визитов."
                : "* Барои интихоб ва қайди ташриф ба рӯи дарс клик кунед."}
            </span>
          </div>
        </div>

        {/* Column 3: Attendance Check-In Panel */}
        <div className="glass-container rounded-3xl p-6 flex flex-col justify-between min-h-[480px]">
          {selectedSlot ? (
            <div className="space-y-6 flex-1 flex flex-col justify-between">
              <div className="space-y-5">
                {/* Slot Info */}
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-extrabold text-[var(--foreground)] text-base leading-tight">
                      {selectedSlot.className}
                    </h3>
                    <p className="text-[10px] text-zinc-500 font-medium mt-1">
                      {lang === "en" ? "Zone" : lang === "ru" ? "Зона" : "Минтақа"}: <span className="text-zinc-300 font-semibold">{selectedSlot.zone}</span> | {lang === "en" ? "Staff" : lang === "ru" ? "Тренер" : "Мураббӣ"}: <span className="text-zinc-300 font-semibold">{selectedSlot.trainerName}</span>
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteSlot(selectedSlot.id)}
                    className="p-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 rounded-lg transition-colors cursor-pointer"
                    title="Delete Class"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>

                {/* Date Selection */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider">{t("attendance_date")}</label>
                  <input
                    type="date"
                    value={attendanceDate}
                    onChange={(e) => setAttendanceDate(e.target.value)}
                    className="w-full glass-input px-3.5 py-2.5 rounded-2xl text-xs font-mono text-white cursor-pointer"
                  />
                </div>

                {/* Attendance List */}
                <div className="space-y-3 flex-1">
                  <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                    <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                      {t("attendance_list")}
                    </h4>
                    <span className="text-[10px] text-lime-400 bg-lime-500/10 px-2 py-0.5 rounded-md font-semibold">
                      {attendanceRows.filter((r) => r.isPresent).length} / {attendanceRows.length} {t("attendance_present")}
                    </span>
                  </div>

                  {attLoading ? (
                    <div className="py-12 flex flex-col items-center justify-center gap-3">
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-t-lime-400 border-zinc-850"></div>
                      <p className="text-[10px] text-zinc-500">Loading...</p>
                    </div>
                  ) : attendanceRows.length === 0 ? (
                    <p className="text-zinc-650 text-xs italic text-center py-8">{t("no_active_clients")}</p>
                  ) : (
                    <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                      {attendanceRows.map((row) => (
                        <div
                          key={row.clientId}
                          onClick={() => handleToggleAttendance(row)}
                          className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl border transition-all duration-200 cursor-pointer ${
                            row.isPresent
                              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                              : "bg-zinc-900/30 border-zinc-850 hover:border-zinc-700 text-zinc-300"
                          }`}
                        >
                          <span className="text-[11px] font-semibold">{row.clientName}</span>
                          <span className={`h-4.5 w-4.5 rounded-full flex items-center justify-center border text-[9px] font-bold ${
                            row.isPresent
                              ? "bg-emerald-500 border-emerald-500 text-black"
                              : "border-zinc-700 text-transparent"
                          }`}>
                            ✓
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <svg className="w-12 h-12 text-zinc-700 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
              <h3 className="font-bold text-zinc-500 text-sm">{lang === "en" ? "Select a Class" : lang === "ru" ? "Выберите занятие" : "Дарсро интихоб кунед"}</h3>
              <p className="text-zinc-600 text-[10px] mt-1 max-w-[180px]">
                {t("select_slot_placeholder")}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Add Slot Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-container w-full max-w-md rounded-3xl border border-zinc-800 p-6 shadow-2xl relative">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-300 cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <h3 className="text-base font-extrabold text-[var(--foreground)] mb-5 uppercase tracking-wide glow-text">
              {t("modal_add_slot")}
            </h3>

            {formError && (
              <div className="mb-4 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleAddSlot} className="space-y-4">
              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("form_classname")}</label>
                <input
                  type="text"
                  required
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs"
                  placeholder="Morning HIIT"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("form_day")}</label>
                  <select
                    value={newDayOfWeek}
                    onChange={(e) => setNewDayOfWeek(Number(e.target.value))}
                    className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs cursor-pointer text-zinc-300 focus:text-white"
                  >
                    {fullDaysOfWeek.map((day) => (
                      <option key={day.value} value={day.value} className="bg-[#09090b]">
                        {day.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("form_zone")}</label>
                  <select
                    value={newZone}
                    onChange={(e) => setNewZone(e.target.value)}
                    className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs cursor-pointer text-zinc-300 focus:text-white"
                  >
                    <option value="Cardio" className="bg-[#09090b]">Cardio Zone</option>
                    <option value="Strength" className="bg-[#09090b]">Strength Zone</option>
                    <option value="Yoga" className="bg-[#09090b]">Yoga Studio</option>
                    <option value="Reception" className="bg-[#09090b]">Reception</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("form_start")}</label>
                  <input
                    type="time"
                    required
                    value={newStartTime}
                    onChange={(e) => setNewStartTime(e.target.value)}
                    className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("form_end")}</label>
                  <input
                    type="time"
                    required
                    value={newEndTime}
                    onChange={(e) => setNewEndTime(e.target.value)}
                    className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{lang === "en" ? "Trainer" : lang === "ru" ? "Тренер" : "Мураббӣ"}</label>
                <select
                  required
                  value={newTrainerId}
                  onChange={(e) => setNewTrainerId(e.target.value)}
                  className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs cursor-pointer text-zinc-300 focus:text-white"
                >
                  <option value="" className="bg-[#09090b]">{t("form_select_trainer")}</option>
                  {trainers.map((t) => (
                    <option key={t.id} value={t.id} className="bg-[#09090b]">
                      {t.firstName} {t.lastName} ({t.specialization})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full py-3.5 bg-lime-400 hover:bg-lime-500 text-black font-extrabold text-xs rounded-2xl shadow-lg shadow-lime-400/10 hover:shadow-lime-400/25 transition-all duration-300 cursor-pointer disabled:opacity-50"
                >
                  {formLoading ? "Loading..." : t("btn_submit_slot")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-container w-full max-w-sm rounded-3xl border border-zinc-300/40 dark:border-zinc-800/80 p-6 shadow-2xl relative text-center">
            <h3 className="text-base font-extrabold text-[var(--foreground)] mb-3 uppercase tracking-wide">
              {confirmModal.title}
            </h3>
            <p className="text-xs text-zinc-400 mb-6 leading-relaxed">
              {confirmModal.message}
            </p>
            <div className="flex gap-3 justify-center">
              {!confirmModal.isAlert && (
                <button
                  onClick={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                  className="px-4 py-2 border border-zinc-300 dark:border-zinc-800 text-zinc-500 dark:text-zinc-300 hover:text-[var(--foreground)] rounded-xl text-xs font-semibold cursor-pointer"
                >
                  {lang === "en" ? "Cancel" : lang === "ru" ? "Отмена" : "Инкор"}
                </button>
              )}
              <button
                onClick={() => {
                  confirmModal.onConfirm();
                  setConfirmModal({ ...confirmModal, isOpen: false });
                }}
                className="px-5 py-2 bg-lime-400 hover:bg-lime-500 text-black font-extrabold rounded-xl text-xs cursor-pointer shadow-md shadow-lime-400/10"
              >
                {lang === "en" ? "Confirm" : lang === "ru" ? "ОК" : "Тасдиқ"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
