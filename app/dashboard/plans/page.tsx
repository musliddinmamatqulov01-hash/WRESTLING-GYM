"use client";

import { useEffect, useState } from "react";
import { api, MembershipPlanDto } from "../../lib/api";
import { useLanguage } from "../../lib/LanguageContext";

export default function PlansPage() {
  const { t, lang } = useLanguage();
  const [plans, setPlans] = useState<MembershipPlanDto[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPlanName, setNewPlanName] = useState("");
  const [newPrice, setNewPrice] = useState<number>(30);
  const [newDuration, setNewDuration] = useState<number>(30);
  const [newDescription, setNewDescription] = useState("");
  const [formError, setFormError] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  // Custom Confirm Modal State
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
  });

  useEffect(() => {
    loadPlans();
  }, []);

  async function loadPlans() {
    setLoading(true);
    try {
      const list = await api.getPlans();
      setPlans(list);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormLoading(true);

    try {
      await api.createPlan({
        name: newPlanName,
        price: newPrice,
        durationInDays: newDuration,
        description: newDescription,
      });

      setNewPlanName("");
      setNewPrice(30);
      setNewDuration(30);
      setNewDescription("");
      setShowAddModal(false);
      loadPlans();
    } catch (err: any) {
      setFormError(err.message || "Error occurred.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleArchivePlan = (id: string) => {
    const title = lang === "en" ? "Archive Plan" : lang === "ru" ? "Архивация тарифа" : "Бойгонии тариф";
    const msg = lang === "en" ? "Are you sure you want to archive this membership plan?" : lang === "ru" ? "Вы уверены, что хотите архивировать этот тарифный план?" : "Оё шумо мутмаин ҳастед, ки мехоҳед ин тарифро бойгонӣ (Archive) кунед? Муштариёни нав дигар наметавонанд ин тарифро харидорӣ кунанд.";
    setConfirmModal({
      isOpen: true,
      title,
      message: msg,
      onConfirm: async () => {
        try {
          await api.archivePlan(id);
          loadPlans();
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
            {t("plans_title")}
          </h1>
          <p className="text-zinc-400 text-xs mt-1">
            {t("plans_desc")}
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-lime-400 hover:bg-lime-500 text-black font-bold text-xs rounded-2xl transition-all duration-300 shadow-md shadow-lime-400/10 cursor-pointer w-full sm:w-auto"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          {t("btn_add_plan")}
        </button>
      </div>

      {/* Plans Grid layout */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-t-lime-400 border-zinc-800"></div>
          <p className="text-xs text-zinc-500">Loading...</p>
        </div>
      ) : plans.length === 0 ? (
        <div className="py-20 text-center glass-container rounded-3xl p-8">
          <p className="text-zinc-500 text-xs italic">{t("no_plans")}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((p) => (
            <div key={p.id} className="glass-card rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between min-h-[220px]">
              <div className="absolute top-0 right-0 w-24 h-24 bg-lime-400/5 rounded-full blur-2xl"></div>

              <div>
                <div className="flex items-start justify-between">
                  <h3 className="font-extrabold text-[var(--foreground)] text-base leading-tight group-hover:text-lime-400 transition-colors">
                    {p.name}
                  </h3>
                  <button
                    onClick={() => handleArchivePlan(p.id)}
                    className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 rounded-lg transition-colors cursor-pointer"
                    title="Archive Plan"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>

                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-2xl md:text-3xl font-extrabold text-[var(--foreground)] glow-text">${p.price}</span>
                  <span className="text-zinc-500 text-xs font-semibold">/ {p.durationInDays} {t("plan_price_sub")}</span>
                </div>

                <p className="text-zinc-400 text-xs mt-3.5 leading-relaxed">
                  {p.description || "No description added."}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-zinc-800/80 flex items-center justify-between text-[10px] text-zinc-500">
                <span>ID: {p.id}</span>
                <span className="text-lime-400 font-semibold uppercase tracking-wider bg-lime-500/10 px-2 py-0.5 rounded-md">
                  {t("status_active")}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Plan Modal */}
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
              {t("modal_add_plan")}
            </h3>

            {formError && (
              <div className="mb-4 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreatePlan} className="space-y-4">
              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("form_planname")}</label>
                <input
                  type="text"
                  required
                  value={newPlanName}
                  onChange={(e) => setNewPlanName(e.target.value)}
                  className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs"
                  placeholder="Cardio Blast"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("form_price")}</label>
                  <input
                    type="number"
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(Number(e.target.value))}
                    className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs font-mono"
                    placeholder="30"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("form_duration")}</label>
                  <input
                    type="number"
                    required
                    value={newDuration}
                    onChange={(e) => setNewDuration(Number(e.target.value))}
                    className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs font-mono"
                    placeholder="30"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("form_desc")}</label>
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs min-h-[80px]"
                  placeholder="Plan description details..."
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full py-3.5 bg-lime-400 hover:bg-lime-500 text-black font-extrabold text-xs rounded-2xl shadow-lg shadow-lime-400/10 hover:shadow-lime-400/25 transition-all duration-300 cursor-pointer disabled:opacity-50"
                >
                  {formLoading ? "Loading..." : t("btn_submit_plan")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Custom Confirmation Modal */}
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
              <button
                onClick={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                className="px-4 py-2 border border-zinc-300 dark:border-zinc-800 text-zinc-500 dark:text-zinc-300 hover:text-[var(--foreground)] rounded-xl text-xs font-semibold cursor-pointer"
              >
                {lang === "en" ? "Cancel" : lang === "ru" ? "Отмена" : "Инкор"}
              </button>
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
