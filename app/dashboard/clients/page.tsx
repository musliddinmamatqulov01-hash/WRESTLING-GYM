"use client";

import { useEffect, useState } from "react";
import { api, ClientListItemDto, ClientDetailsDto, MembershipPlanDto, PaymentDto, AttendanceDto } from "../../lib/api";
import { useLanguage } from "../../lib/LanguageContext";

export default function ClientsPage() {
  const { t, lang } = useLanguage();
  const [clients, setClients] = useState<ClientListItemDto[]>([]);
  const [plans, setPlans] = useState<MembershipPlanDto[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  // Form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [newFirstName, setNewFirstName] = useState("");
  const [newLastName, setNewLastName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newPlanId, setNewPlanId] = useState("");
  const [formError, setFormError] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  // Edit Form states
  const [showEditModal, setShowEditModal] = useState(false);
  const [editFirstName, setEditFirstName] = useState("");
  const [editLastName, setEditLastName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editPlanId, setEditPlanId] = useState("");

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

  // Client Details Modal states
  const [selectedClient, setSelectedClient] = useState<ClientDetailsDto | null>(null);
  const [clientPayments, setClientPayments] = useState<PaymentDto[]>([]);
  const [clientAttendance, setClientAttendance] = useState<AttendanceDto[]>([]);
  const [detailsLoading, setDetailsLoading] = useState(false);

  useEffect(() => {
    loadClientsAndPlans();
  }, [search, statusFilter]);

  async function loadClientsAndPlans() {
    setLoading(true);
    try {
      const [clientList, planList] = await Promise.all([
        api.getClients(search, statusFilter),
        api.getPlans(),
      ]);
      setClients(clientList);
      setPlans(planList);
    } catch (e) {
      console.error("Error loading data:", e);
    } finally {
      setLoading(false);
    }
  }

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormLoading(true);

    try {
      if (!newPlanId) {
        throw new Error(lang === "en" ? "Please select a membership plan!" : lang === "ru" ? "Пожалуйста, выберите тарифный план!" : "Лутфан тарифи аъзогиро интихоб кунед!");
      }
      await api.createClient({
        firstName: newFirstName,
        lastName: newLastName,
        email: newEmail,
        phoneNumber: newPhone,
        status: 0, // Active by default
        membershipPlanId: newPlanId,
      });

      // Clear and reload
      setNewFirstName("");
      setNewLastName("");
      setNewEmail("");
      setNewPhone("");
      setNewPlanId("");
      setShowAddModal(false);
      loadClientsAndPlans();
    } catch (err: any) {
      setFormError(err.message || "Error occurred.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleViewClientDetails = async (client: ClientListItemDto) => {
    setDetailsLoading(true);
    try {
      const details = await api.getClientById(client.id);
      setSelectedClient(details);

      const today = new Date().toISOString().split("T")[0];
      const fromDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]; // last 1 year
      const [payments, attendance] = await Promise.all([
        api.getPaymentsByClient(client.id),
        api.getAttendanceHistoryByClient(client.id, fromDate, today),
      ]);
      
      setClientPayments(payments);
      setClientAttendance(attendance);
    } catch (e) {
      console.error("Error loading details:", e);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleChangeStatus = async (id: string, currentStatus: number) => {
    const newStatus = currentStatus === 0 ? 1 : 0; // Active -> Suspended, or Suspended -> Active
    try {
      await api.changeClientStatus(id, newStatus);
      if (selectedClient && selectedClient.id === id) {
        setSelectedClient({ ...selectedClient, status: newStatus });
      }
      loadClientsAndPlans();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteClient = (id: string) => {
    const title = lang === "en" ? "Archive Client" : lang === "ru" ? "Архивация клиента" : "Бойгонии муштарӣ";
    const msg = lang === "en" ? "Are you sure you want to archive this client?" : lang === "ru" ? "Вы уверены, что хотите архивировать этого клиента?" : "Оё шумо мутмаин ҳастед, ки мехоҳед ин муштариро бойгонӣ (archive) кунед?";
    setConfirmModal({
      isOpen: true,
      title,
      message: msg,
      onConfirm: async () => {
        try {
          await api.deleteClient(id);
          setSelectedClient(null);
          loadClientsAndPlans();
        } catch (e) {
          console.error(e);
        }
      }
    });
  };

  const handleStartEdit = (client: ClientDetailsDto) => {
    setEditFirstName(client.firstName);
    setEditLastName(client.lastName);
    setEditEmail(client.email);
    setEditPhone(client.phoneNumber);
    setEditPlanId(client.membershipPlanId || "");
    setFormError("");
    setShowEditModal(true);
  };

  const handleUpdateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormLoading(true);
    if (!selectedClient) return;

    try {
      if (!editPlanId) {
        throw new Error(lang === "en" ? "Please select a membership plan!" : lang === "ru" ? "Пожалуйста, выберите тарифный план!" : "Лутфан тарифи аъзогиро интихоб кунед!");
      }
      await api.updateClient(selectedClient.id, {
        firstName: editFirstName,
        lastName: editLastName,
        email: editEmail,
        phoneNumber: editPhone,
        membershipPlanId: editPlanId,
      });

      setShowEditModal(false);
      await loadClientsAndPlans();
      const details = await api.getClientById(selectedClient.id);
      setSelectedClient(details);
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
            {t("clients_title")}
          </h1>
          <p className="text-zinc-400 text-xs mt-1">
            {t("clients_desc")}
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-lime-400 hover:bg-lime-500 text-black font-bold text-xs rounded-2xl transition-all duration-300 shadow-md shadow-lime-400/10 cursor-pointer w-full sm:w-auto"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          {t("btn_add_client")}
        </button>
      </div>

      {/* Filters & Search Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Search */}
        <div className="md:col-span-2 relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("search_placeholder")}
            className="w-full glass-input pl-12 pr-4 py-3.5 rounded-2xl text-xs"
          />
          <svg className="absolute left-4 top-4 text-zinc-500 w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        {/* Filter status */}
        <select
          value={statusFilter === undefined ? "" : statusFilter}
          onChange={(e) => setStatusFilter(e.target.value === "" ? undefined : Number(e.target.value))}
          className="glass-input px-4 py-3.5 rounded-2xl text-xs cursor-pointer text-zinc-300 focus:text-white"
        >
          <option value="" className="bg-[#09090b]">{t("filter_all")}</option>
          <option value="0" className="bg-[#09090b]">{t("status_active")}</option>
          <option value="1" className="bg-[#09090b]">{t("status_suspended")}</option>
        </select>
      </div>

      {/* Main Grid: List and Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Clients List Panel */}
        <div className="lg:col-span-2 glass-container rounded-3xl p-5 overflow-hidden">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
            {lang === "en" ? "List" : lang === "ru" ? "Список" : "Рӯйхат"} ({clients.length})
          </h2>

          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-t-lime-400 border-zinc-800"></div>
              <p className="text-xs text-zinc-500">Loading...</p>
            </div>
          ) : clients.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-zinc-500 text-xs italic">
                {lang === "en" ? "No members found" : lang === "ru" ? "Клиенты не найдены" : "Ягон муштарӣ бо ин параметрҳо ёфт нашуд"}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-800/80 text-[10px] text-zinc-500 uppercase tracking-widest font-bold">
                    <th className="pb-3 px-3">{t("table_name")}</th>
                    <th className="pb-3 px-3">{t("table_plan")}</th>
                    <th className="pb-3 px-3">{t("table_phone")}</th>
                    <th className="pb-3 px-3">{t("table_status")}</th>
                    <th className="pb-3 px-3">{t("table_payment")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900/60">
                  {clients.map((c) => (
                    <tr
                      key={c.id}
                      onClick={() => handleViewClientDetails(c)}
                      className={`group hover:bg-zinc-900/40 cursor-pointer transition-colors duration-150 ${
                        selectedClient?.id === c.id ? "bg-zinc-900/50" : ""
                      }`}
                    >
                      <td className="py-3.5 px-3">
                        <div className="font-semibold text-xs text-[var(--foreground)] group-hover:text-lime-600 dark:group-hover:text-lime-400 transition-colors">
                          {c.firstName} {c.lastName}
                        </div>
                        <div className="text-[10px] text-zinc-500 mt-0.5">{c.email}</div>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-zinc-300">
                        {c.membershipPlanName}
                      </td>
                      <td className="py-3.5 px-3 text-xs text-zinc-400 font-mono">
                        {c.phoneNumber}
                      </td>
                      <td className="py-3.5 px-3 text-xs">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-semibold ${
                          c.status === 0
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/15"
                            : "bg-amber-500/10 text-amber-400 border border-amber-500/15"
                        }`}>
                          {c.status === 0 ? t("status_active") : t("status_suspended")}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-xs">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-semibold ${
                          c.hasOverduePayment
                            ? "bg-rose-500/10 text-rose-400 border border-rose-500/15"
                            : "bg-zinc-900 text-zinc-400"
                        }`}>
                          {c.hasOverduePayment ? t("pay_overdue") : t("pay_free")}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Client Profile / Details Panel */}
        <div className="glass-container rounded-3xl p-6 flex flex-col justify-between min-h-[480px]">
          {detailsLoading ? (
            <div className="h-full flex flex-col items-center justify-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-t-lime-400 border-zinc-800"></div>
              <p className="text-xs text-zinc-500">Loading profile...</p>
            </div>
          ) : selectedClient ? (
            <div className="space-y-6">
              {/* Profile Header */}
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-extrabold text-[var(--foreground)] text-base leading-tight">
                    {selectedClient.firstName} {selectedClient.lastName}
                  </h3>
                  <span className="text-[10px] text-zinc-500 font-mono mt-1 block">{t("profile_id")}: {selectedClient.id}</span>
                </div>
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold ${
                  selectedClient.status === 0 ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"
                }`}>
                  {selectedClient.status === 0 ? t("status_active") : t("status_suspended")}
                </span>
              </div>

              {/* Basic details */}
              <div className="grid grid-cols-2 gap-4 bg-zinc-900/40 border border-zinc-850 p-4 rounded-2xl text-[11px]">
                <div>
                  <span className="text-zinc-500 block mb-0.5">{t("table_phone")}</span>
                  <span className="text-zinc-200 font-semibold font-mono">{selectedClient.phoneNumber}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block mb-0.5">{t("registered_since")}</span>
                  <span className="text-zinc-200 font-semibold">{selectedClient.registrationDate}</span>
                </div>
                <div className="col-span-2 border-t border-zinc-800/80 pt-2.5 mt-1.5">
                  <span className="text-zinc-500 block mb-0.5">{t("current_plan")}</span>
                  <span className="text-lime-400 font-bold text-xs">{selectedClient.membershipPlanName}</span>
                </div>
              </div>

              {/* Attendance History */}
              <div>
                <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2.5">
                  {t("attendance_history")} ({clientAttendance.length})
                </h4>
                {clientAttendance.length === 0 ? (
                  <p className="text-zinc-650 text-xs italic">{t("no_attendance")}</p>
                ) : (
                  <div className="max-h-28 overflow-y-auto space-y-1.5 pr-1">
                    {clientAttendance.map((a) => (
                      <div key={a.id} className="flex justify-between items-center bg-zinc-900/30 border border-zinc-900 px-3 py-2 rounded-xl text-[10px]">
                        <span className="font-medium text-zinc-300">{a.slotName}</span>
                        <span className="text-zinc-500 font-mono">{a.date}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Payment History */}
              <div>
                <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2.5">
                  {t("payment_history")} ({clientPayments.length})
                </h4>
                {clientPayments.length === 0 ? (
                  <p className="text-zinc-650 text-xs italic">{t("no_payments")}</p>
                ) : (
                  <div className="max-h-28 overflow-y-auto space-y-1.5 pr-1">
                    {clientPayments.map((p) => (
                      <div key={p.id} className="flex justify-between items-center bg-zinc-900/30 border border-zinc-900 px-3 py-2 rounded-xl text-[10px]">
                        <div>
                          <span className="font-bold text-[var(--foreground)]">${p.amount}</span>
                          <span className="text-zinc-500 ml-2 font-mono">{p.paymentDate}</span>
                        </div>
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                          p.status === "Paid"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : p.status === "Refunded"
                            ? "bg-zinc-800 text-zinc-500"
                            : "bg-rose-500/10 text-rose-400"
                        }`}>
                          {p.status === "Paid" ? t("pay_free") : p.status === "Refunded" ? (lang === "en" ? "Refunded" : lang === "ru" ? "Возврат" : "Баргашт") : t("pay_overdue")}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="border-t border-zinc-800/80 pt-4 flex gap-2">
                <button
                  onClick={() => handleStartEdit(selectedClient)}
                  className="px-3.5 py-2.5 bg-lime-400 hover:bg-lime-500 text-black rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  title={lang === "en" ? "Edit" : lang === "ru" ? "Редактировать" : "Таҳрир"}
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </button>
                <button
                  onClick={() => handleChangeStatus(selectedClient.id, selectedClient.status)}
                  className="flex-1 py-2.5 bg-zinc-900 hover:bg-zinc-855 border border-zinc-800 text-zinc-300 hover:text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  {selectedClient.status === 0 ? t("btn_suspend") : t("btn_activate")}
                </button>
                <button
                  onClick={() => handleDeleteClient(selectedClient.id)}
                  className="px-3.5 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-400 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <svg className="w-12 h-12 text-zinc-700 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <h3 className="font-bold text-zinc-500 text-sm">
                {lang === "en" ? "Select a Member" : lang === "ru" ? "Выберите клиента" : "Муштариро интихоб кунед"}
              </h3>
              <p className="text-zinc-650 text-[10px] mt-1 max-w-[180px]">
                {lang === "en"
                  ? "Click on any member in the list to view their profile details, attendance and payment logs."
                  : lang === "ru"
                  ? "Нажмите на любого клиента в списке для просмотра его профиля, посещений и истории оплат."
                  : "Барои дидани профил ва таърихи ташрифҳои муштарӣ, рӯи номи ӯ клик кунед."}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Add Client Modal */}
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
              {t("modal_add_client")}
            </h3>

            {formError && (
              <div className="mb-4 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleAddClient} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("form_fname")}</label>
                  <input
                    type="text"
                    required
                    value={newFirstName}
                    onChange={(e) => setNewFirstName(e.target.value)}
                    className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs"
                    placeholder="Alisher"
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
                    placeholder="Sobirov"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("email")}</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs"
                  placeholder="alisher@mail.ru"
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

              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("current_plan")}</label>
                <select
                  required
                  value={newPlanId}
                  onChange={(e) => setNewPlanId(e.target.value)}
                  className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs cursor-pointer text-zinc-300 focus:text-white"
                >
                  <option value="" className="bg-[#09090b]">{t("form_select_plan")}</option>
                  {plans.map((p) => (
                    <option key={p.id} value={p.id} className="bg-[#09090b]">
                      {p.name} (${p.price} / {p.durationInDays} {lang === "en" ? "days" : lang === "ru" ? "дней" : "рӯз"})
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
                  {formLoading ? "Loading..." : t("btn_submit_client")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Client Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-container w-full max-w-md rounded-3xl border border-zinc-800 p-6 shadow-2xl relative">
            <button
              onClick={() => setShowEditModal(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-300 cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <h3 className="text-base font-extrabold text-[var(--foreground)] mb-5 uppercase tracking-wide glow-text">
              {lang === "en" ? "Edit Member Profile" : lang === "ru" ? "Редактирование профиля" : "Таҳрири профили муштарӣ"}
            </h3>

            {formError && (
              <div className="mb-4 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleUpdateClient} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("form_fname")}</label>
                  <input
                    type="text"
                    required
                    value={editFirstName}
                    onChange={(e) => setEditFirstName(e.target.value)}
                    className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs"
                    placeholder="Alisher"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("form_lname")}</label>
                  <input
                    type="text"
                    required
                    value={editLastName}
                    onChange={(e) => setEditLastName(e.target.value)}
                    className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs"
                    placeholder="Sobirov"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("email")}</label>
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs"
                  placeholder="alisher@mail.ru"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("table_phone")}</label>
                <input
                  type="text"
                  required
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs font-mono"
                  placeholder="+992XXXXXXXXX"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">{t("current_plan")}</label>
                <select
                  required
                  value={editPlanId}
                  onChange={(e) => setEditPlanId(e.target.value)}
                  className="w-full glass-input px-3.5 py-3 rounded-2xl text-xs cursor-pointer text-zinc-300 focus:text-white"
                >
                  <option value="">{t("form_select_plan")}</option>
                  {plans.map((p) => (
                    <option key={p.id} value={p.id} className="bg-[#09090b]">
                      {p.name} (${p.price} / {p.durationInDays} {lang === "en" ? "days" : lang === "ru" ? "дней" : "рӯз"})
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
                  {formLoading ? "Loading..." : t("btn_submit_client")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {
        confirmModal.isOpen && (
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
