"use client";

import { useEffect, useState } from "react";
import { api, ClientListItemDto, DebtorDto, PaymentDto, RevenueSummaryDto } from "../../lib/api";
import { useLanguage } from "../../lib/LanguageContext";

export default function PaymentsPage() {
  const { t, lang } = useLanguage();
  const [clients, setClients] = useState<ClientListItemDto[]>([]);
  const [revenue, setRevenue] = useState<RevenueSummaryDto | null>(null);
  const [debtors, setDebtors] = useState<DebtorDto[]>([]);
  const [recentPayments, setRecentPayments] = useState<PaymentDto[]>([]);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; // yyyy-MM
  });
  const [loading, setLoading] = useState(true);

  // Form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [newClientId, setNewClientId] = useState("");
  const [newAmount, setNewAmount] = useState<number>(30);
  const [newPaymentDate, setNewPaymentDate] = useState(new Date().toISOString().split("T")[0]);
  const [newDueDate, setNewDueDate] = useState(() => {
    return new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
  });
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
    loadPaymentData();
  }, [selectedMonth]);

  async function loadPaymentData() {
    setLoading(true);
    try {
      const [clientList, revSummary, debtorList] = await Promise.all([
        api.getClients(),
        api.getRevenueSummary(selectedMonth),
        api.getDebtors(selectedMonth),
      ]);
      setClients(clientList);
      setRevenue(revSummary);
      setDebtors(debtorList);

      const allPaymentsPromises = clientList.map(c => api.getPaymentsByClient(c.id));
      const paymentsResults = await Promise.all(allPaymentsPromises);
      const flattened = paymentsResults.flat();
      flattened.sort((a, b) => b.paymentDate.localeCompare(a.paymentDate));
      setRecentPayments(flattened.slice(0, 10));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const handleRegisterPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormLoading(true);

    try {
      if (!newClientId) {
        throw new Error(lang === "en" ? "Please select a client!" : lang === "ru" ? "Пожалуйста, выберите клиента!" : "Лутфан муштариро интихоб кунед!");
      }
      await api.registerPayment({
        clientId: newClientId,
        amount: newAmount,
        paymentDate: newPaymentDate,
        dueDate: newDueDate,
      });

      setNewClientId("");
      setNewAmount(30);
      setShowAddModal(false);
      loadPaymentData();
    } catch (err: any) {
      setFormError(err.message || "Error occurred.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleRefund = (id: string) => {
    const title = lang === "en" ? "Refund Payment" : lang === "ru" ? "Возврат платежа" : "Баргардонидани пардохт";
    const msg = lang === "en" ? "Are you sure you want to refund this payment?" : lang === "ru" ? "Вы уверены, что хотите вернуть этот платеж?" : "Оё шумо мутмаин ҳастед, ки мехоҳед ин пардохтро баргардонед (refund)?";
    setConfirmModal({
      isOpen: true,
      title,
      message: msg,
      onConfirm: async () => {
        try {
          await api.refundPayment(id);
          loadPaymentData();
        } catch (e) {
          console.error(e);
        }
      }
    });
  };

  const getClientName = (id: string) => {
    const client = clients.find(c => c.id === id);
    return client ? `${client.firstName} ${client.lastName}` : "Unknown Member";
  };

  return (
    <div className="space-y-6">
      {/* Header and Add button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--foreground)] tracking-tight glow-text">
            {t("payments_title")}
          </h1>
          <p className="text-zinc-400 text-xs mt-1">
            {t("payments_desc")}
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-lime-400 hover:bg-lime-500 text-black font-bold text-xs rounded-2xl transition-all duration-300 shadow-md shadow-lime-400/10 cursor-pointer w-full sm:w-auto"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {t("btn_add_payment")}
        </button>
      </div>

      {/* Date selector & Overview Cards */}
      <div className="flex items-center gap-4 bg-zinc-900/40 border border-zinc-800 p-4 rounded-3xl">
        <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">{t("select_month")}:</label>
        <input
          type="month"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="glass-input px-3.5 py-2 rounded-2xl text-xs font-mono text-white cursor-pointer"
        />
      </div>

      {/* Overview stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1 */}
        <div className="glass-card rounded-3xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-400/5 rounded-full blur-2xl"></div>
          <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider mb-2">{t("rev_collected")}</p>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl md:text-3xl font-extrabold text-[var(--foreground)] glow-text">
              ${loading ? "..." : revenue?.totalCollected}
            </span>
            <span className="text-zinc-400 text-xs">USD</span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="glass-card rounded-3xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-400/5 rounded-full blur-2xl"></div>
          <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider mb-2">{t("rev_refunded")}</p>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl md:text-3xl font-extrabold text-rose-400">
              ${loading ? "..." : revenue?.totalRefunded}
            </span>
            <span className="text-zinc-500 text-xs">USD</span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="glass-card rounded-3xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-400/5 rounded-full blur-2xl"></div>
          <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider mb-2">{t("rev_expected")}</p>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl md:text-3xl font-extrabold text-[var(--foreground)] glow-text">
              ${loading ? "..." : revenue?.expectedRevenue}
            </span>
            <span className="text-zinc-400 text-xs">USD</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Debtors and History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Column 1 & 2: Recent Payments */}
        <div className="lg:col-span-2 glass-container rounded-3xl p-5 overflow-hidden">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-4">{t("recent_payments")}</h2>

          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-t-lime-400 border-zinc-800"></div>
              <p className="text-xs text-zinc-500">Loading...</p>
            </div>
          ) : recentPayments.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-zinc-500 text-xs italic">{t("no_payments")}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-800/80 text-[10px] text-zinc-500 uppercase tracking-widest font-bold">
                    <th className="pb-3 px-3">{lang === "en" ? "Member" : lang === "ru" ? "Клиент" : "Муштарӣ"}</th>
                    <th className="pb-3 px-3">{t("table_amount")}</th>
                    <th className="pb-3 px-3">{t("table_paydate")}</th>
                    <th className="pb-3 px-3">{t("table_duedate")}</th>
                    <th className="pb-3 px-3">{t("table_status")}</th>
                    <th className="pb-3 px-3 text-right">{t("table_action")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900/60">
                  {recentPayments.map((p) => (
                    <tr key={p.id} className="hover:bg-zinc-900/30">
                      <td className="py-3.5 px-3">
                        <div className="font-semibold text-xs text-white">
                          {getClientName(p.clientId)}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-white font-bold font-mono">
                        ${p.amount}
                      </td>
                      <td className="py-3.5 px-3 text-xs text-zinc-400 font-mono">
                        {p.paymentDate}
                      </td>
                      <td className="py-3.5 px-3 text-xs text-zinc-400 font-mono">
                        {p.dueDate}
                      </td>
                      <td className="py-3.5 px-3 text-xs">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-semibold ${
                          p.status === "Paid"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/15"
                            : p.status === "Refunded"
                            ? "bg-zinc-800 text-zinc-500 border border-zinc-700/30"
                            : "bg-rose-500/10 text-rose-400 border border-rose-500/15"
                        }`}>
                          {p.status === "Paid" ? (lang === "en" ? "Paid" : lang === "ru" ? "Оплачено" : "Пардохтшуда") : p.status === "Refunded" ? (lang === "en" ? "Refunded" : lang === "ru" ? "Возврат" : "Баргашт") : t("pay_overdue")}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        {p.status === "Paid" && (
                          <button
                            onClick={() => handleRefund(p.id)}
                            className="text-[10px] text-rose-400 hover:text-rose-300 font-bold border border-rose-500/20 hover:border-rose-500/40 px-2 py-1 rounded-lg transition-all cursor-pointer"
                          >
                            {t("btn_refund")}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Column 3: Debtors List */}
        <div className="glass-container rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="h-10 w-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-rose-400 text-lg font-bold">
                !
              </div>
              <div>
                <h3 className="font-bold text-[var(--foreground)] text-base leading-tight">
                  {t("debtors_list")}
                </h3>
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">{lang === "en" ? "Selected Month" : lang === "ru" ? "Выбранный месяц" : "Моҳи интихобшуда"}</span>
              </div>
            </div>

            {loading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-t-rose-400 border-zinc-850"></div>
                <p className="text-[10px] text-zinc-500">Loading...</p>
              </div>
            ) : debtors.length === 0 ? (
              <p className="text-zinc-655 text-xs italic text-center py-16">{t("no_debtors")}</p>
            ) : (
              <div className="space-y-3">
                {debtors.map((d) => (
                  <div key={d.clientId} className="bg-rose-500/5 border border-rose-500/10 p-3.5 rounded-2xl flex items-center justify-between">
                    <div>
                      <p className="text-xs text-white font-semibold">{d.clientName}</p>
                      <p className="text-[9px] text-zinc-500 font-mono mt-0.5">{lang === "en" ? "Due" : lang === "ru" ? "Срок" : "Мӯҳлат"}: {d.dueDate}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-rose-400 font-bold font-mono">${d.amountDue}</p>
                      <p className="text-[8px] text-zinc-500 uppercase font-semibold">{t("debtor_amount")}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-8 pt-4 border-t border-zinc-800/80">
            <div className="text-[10px] text-zinc-500 leading-normal">
              {lang === "en"
                ? "* Overdue payments suspend member accounts automatically until resolved."
                : lang === "ru"
                ? "* Просроченные платежи автоматически блокируют учетную запись клиента до оплаты."
                : "* Агар муштарӣ мӯҳлати пардохти аъзогияшро гузаронад, система ба таври худкор ӯро ба рӯйхати қарздорон ворид мекунад ва вурудашро маҳдуд месозад."}
            </div>
          </div>
        </div>
      </div>

      {/* Register Payment Modal */}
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
              {t("modal_add_payment")}
            </h3>

            {formError && (
              <div className="mb-4 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleRegisterPayment} className="space-y-4">
              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{lang === "en" ? "Select Member" : lang === "ru" ? "Выберите клиента" : "Муштарии пардохткунанда"}</label>
                <select
                  required
                  value={newClientId}
                  onChange={(e) => setNewClientId(e.target.value)}
                  className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs cursor-pointer text-zinc-300 focus:text-white"
                >
                  <option value="">{t("form_select_client")}</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id} className="bg-[#09090b]">
                      {c.firstName} {c.lastName} ({c.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("form_amount")}</label>
                  <input
                    type="number"
                    required
                    value={newAmount}
                    onChange={(e) => setNewAmount(Number(e.target.value))}
                    className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs font-mono"
                    placeholder="30"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("table_paydate")}</label>
                  <input
                    type="date"
                    required
                    value={newPaymentDate}
                    onChange={(e) => setNewPaymentDate(e.target.value)}
                    className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs font-mono cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("table_duedate")}</label>
                <input
                  type="date"
                  required
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs font-mono cursor-pointer"
                />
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
