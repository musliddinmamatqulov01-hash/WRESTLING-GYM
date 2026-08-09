"use client";

import { useEffect, useState } from "react";
import { api, TrainerShortDto, TrainerDetailsDto } from "../../lib/api";
import { useLanguage } from "../../lib/LanguageContext";

export default function TrainersPage() {
  const { t, lang } = useLanguage();
  const [trainers, setTrainers] = useState<TrainerShortDto[]>([]);
  const [selectedTrainer, setSelectedTrainer] = useState<TrainerDetailsDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);

  // Form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [newFirstName, setNewFirstName] = useState("");
  const [newLastName, setNewLastName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newSpecialization, setNewSpecialization] = useState("");
  const [newBio, setNewBio] = useState("");
  const [formError, setFormError] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    loadTrainers();
  }, []);

  async function loadTrainers() {
    setLoading(true);
    try {
      const list = await api.getTrainers();
      setTrainers(list);
      if (list.length > 0 && !selectedTrainer) {
        handleViewDetails(list[0].id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const handleViewDetails = async (id: string) => {
    setDetailsLoading(true);
    try {
      const details = await api.getTrainerById(id);
      setSelectedTrainer(details);
    } catch (e) {
      console.error(e);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleAddTrainer = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormLoading(true);

    try {
      await api.createTrainer({
        firstName: newFirstName,
        lastName: newLastName,
        email: newEmail,
        phoneNumber: newPhone,
        specialization: newSpecialization,
        bio: newBio,
      });

      setNewFirstName("");
      setNewLastName("");
      setNewEmail("");
      setNewPhone("");
      setNewSpecialization("");
      setNewBio("");
      setShowAddModal(false);
      loadTrainers();
    } catch (err: any) {
      setFormError(err.message || "Error occurred.");
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Add button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--foreground)] tracking-tight glow-text">
            {t("trainers_title")}
          </h1>
          <p className="text-zinc-400 text-xs mt-1">
            {t("trainers_desc")}
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-lime-400 hover:bg-lime-500 text-black font-bold text-xs rounded-2xl transition-all duration-300 shadow-md shadow-lime-400/10 cursor-pointer w-full sm:w-auto"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          {t("btn_add_trainer")}
        </button>
      </div>

      {/* Main Grid: List & Profile Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trainers List Panel */}
        <div className="lg:col-span-2 glass-container rounded-3xl p-5 overflow-hidden">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-4">{t("trainers_list")} ({trainers.length})</h2>

          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-t-lime-400 border-zinc-800"></div>
              <p className="text-xs text-zinc-500">Loading...</p>
            </div>
          ) : trainers.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-zinc-500 text-xs italic">{lang === "en" ? "No trainers found" : lang === "ru" ? "Тренеры не найдены" : "Ягон мураббӣ ёфт нашуд."}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {trainers.map((tItem) => (
                <div
                  key={tItem.id}
                  onClick={() => handleViewDetails(tItem.id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all duration-200 flex items-center gap-4 ${
                    selectedTrainer?.id === tItem.id
                      ? "bg-lime-400/5 border-lime-400/40 shadow-lg shadow-lime-400/5"
                      : "bg-zinc-900/30 border-zinc-850 hover:border-zinc-700"
                  }`}
                >
                  <div className="h-10 w-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-sm font-bold text-zinc-300">
                    {tItem.firstName[0]}
                  </div>
                  <div>
                    <h3 className="font-bold text-[var(--foreground)] text-xs">
                      {tItem.firstName} {tItem.lastName}
                    </h3>
                    <span className="inline-block mt-1 text-[9px] text-lime-400 font-semibold bg-lime-500/10 px-2 py-0.5 rounded-md">
                      {tItem.specialization}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Detailed Profile View Panel */}
        <div className="glass-container rounded-3xl p-6 flex flex-col justify-between min-h-[400px]">
          {detailsLoading ? (
            <div className="h-full flex flex-col items-center justify-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-t-lime-400 border-zinc-800"></div>
              <p className="text-xs text-zinc-500">Loading details...</p>
            </div>
          ) : selectedTrainer ? (
            <div className="space-y-6">
              {/* Profile Card Header */}
              <div className="flex items-center gap-4 border-b border-zinc-800 pb-4">
                <div className="h-12 w-12 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-lg font-bold text-zinc-300">
                  {selectedTrainer.firstName[0]}
                </div>
                <div>
                  <h3 className="font-extrabold text-[var(--foreground)] text-base leading-tight">
                    {selectedTrainer.firstName} {selectedTrainer.lastName}
                  </h3>
                  <span className="text-[10px] text-lime-400 font-semibold mt-1 block">
                    {lang === "en" ? "Specialty" : lang === "ru" ? "Специализация" : "Ихтисос"}: {selectedTrainer.specialization}
                  </span>
                </div>
              </div>

              {/* Bio & Details */}
              <div className="space-y-4">
                <div>
                  <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">{t("about_trainer")}</h4>
                  <p className="text-zinc-300 text-xs mt-1 leading-relaxed">{selectedTrainer.bio}</p>
                </div>

                <div className="border-t border-zinc-800/80 pt-4 grid grid-cols-2 gap-4 text-[11px]">
                  <div>
                    <span className="text-zinc-500 block mb-0.5">{t("email")}</span>
                    <span className="text-zinc-200 font-semibold truncate block">{selectedTrainer.email}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block mb-0.5">{t("table_phone")}</span>
                    <span className="text-zinc-200 font-semibold font-mono">{selectedTrainer.phoneNumber}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <svg className="w-12 h-12 text-zinc-700 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <h3 className="font-bold text-zinc-500 text-sm">{lang === "en" ? "Select a Trainer" : lang === "ru" ? "Выберите тренера" : "Мураббиро интихоб кунед"}</h3>
              <p className="text-zinc-650 text-[10px] mt-1 max-w-[180px]">
                {t("select_trainer_placeholder")}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Add Trainer Modal */}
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
              {t("modal_add_trainer")}
            </h3>

            {formError && (
              <div className="mb-4 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleAddTrainer} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("form_fname")}</label>
                  <input
                    type="text"
                    required
                    value={newFirstName}
                    onChange={(e) => setNewFirstName(e.target.value)}
                    className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs"
                    placeholder="Alexander"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("form_lname")}</label>
                  <input
                    type="text"
                    required
                    value={newLastName}
                    onChange={(e) => setNewLastName(e.target.value)}
                    className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs"
                    placeholder="Mercer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("form_specialization")}</label>
                <input
                  type="text"
                  required
                  value={newSpecialization}
                  onChange={(e) => setNewSpecialization(e.target.value)}
                  className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs"
                  placeholder="Cardio & HIIT, Powerlifter"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("email")}</label>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs"
                    placeholder="alex@gym.com"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("table_phone")}</label>
                  <input
                    type="text"
                    required
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs font-mono"
                    placeholder="+992XXXXXXXXX"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("form_bio")}</label>
                <textarea
                  value={newBio}
                  onChange={(e) => setNewBio(e.target.value)}
                  className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs min-h-[80px]"
                  placeholder="Brief history about qualifications..."
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full py-3.5 bg-lime-400 hover:bg-lime-500 text-black font-extrabold text-xs rounded-2xl shadow-lg shadow-lime-400/10 hover:shadow-lime-400/25 transition-all duration-300 cursor-pointer disabled:opacity-50"
                >
                  {formLoading ? "Loading..." : t("btn_submit_trainer")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
