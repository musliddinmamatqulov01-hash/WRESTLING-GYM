"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type Language = "tj" | "ru" | "en";

export const translations = {
  tj: {
    // Auth & Layout
    gym_admin: "GYM ADMIN",
    system_control: "СИСТЕМАИ ИДОРАКУНӢ",
    db_status: "Базаи маълумот",
    db_online: "API Server (Online)",
    db_offline: "Локалӣ (Offline Mock)",
    logout: "ХУРУҶ АЗ СИСТЕМА",
    login_title: "Вуруд ба система",
    email: "Почтаи электронӣ (Email)",
    password: "Калидвожа (Password)",
    login_btn: "Вуруд ба панел",
    login_loading: "Вуруд шуда истодааст...",
    login_error: "Парол ё почтаи нодуруст!",
    signup_title: "Сабти номи нав",
    signup_btn: "Сабти ном ва вуруд",
    signup_success: "Ҳисоб бо муваффақият сохта шуд!",
    no_account: "Ҳисоб надоред?",
    have_account: "Аллакай ҳисоб доред?",
    link_signup: "Сабти ном кунед",
    link_login: "Вуруд ба система",
    demo_credentials: "Маълумот барои санҷиш (Demo Account)",
    welcome_admin: "Салом, Мудир!",
    welcome_desc: "Хуш омадед ба панели идоракунии толори варзишӣ. Дар ин ҷо шумо тамоми нишондиҳандаҳоро мебинед.",
    today_date: "Санаи имрӯз",

    // Menu
    menu_dashboard: "Панел & Харита",
    menu_clients: "Муштариён",
    menu_schedule: "Ҷадвал & Ташриф",
    menu_payments: "Молия & Пардохт",
    menu_trainers: "Мураббиён",
    menu_plans: "Тарифҳо",

    // Dashboard
    stat_clients: "Муштариёни фаъол",
    stat_clients_sub: "ин ҳафта",
    stat_attendance: "Ташрифҳои имрӯз",
    stat_attendance_sub: "ҳузур",
    stat_revenue: "Даромади моҳона",
    stat_trainers: "Мураббиёни фаъол",
    stat_trainers_sub: "самт кории фаъол",
    map_title: "Интерфейси интерактивии харита",
    map_desc: "Клик кунед дар болои минтақаҳо барои гирифтани маълумот",
    map_legend: "Нишондиҳандаҳо",
    zone_details: "Тафсилоти минтақа",
    equipment: "Таҷҳизоти мавҷуда",
    active_trainer: "Мураббии навбатдор",
    zone_classes: "Дарсҳои ин минтақа",
    no_classes: "Ягон дарси фаъол нест",
    btn_new_client: "БАҚАЙДГИРИИ КЛИЕНТИ НАВ",
    btn_view_schedule: "ДИДАНИ ҶАДВАЛИ ДАРСҲО",

    // Clients Page
    clients_title: "Муштариёни Толор",
    clients_desc: "Рӯйхати ҳамаи муштариёни ба қайд гирифташуда, аъзогӣ ва пардохтҳои онҳо.",
    btn_add_client: "ИЛОВАИ МУШТАРИИ НАВ",
    search_placeholder: "Ҷустуҷӯи муштарӣ бо ном, насаб ё почта...",
    filter_all: "Ҳамаи статусҳо",
    status_active: "Фаъол",
    status_suspended: "Маҳдуд",
    status_archived: "Бойгонӣ",
    pay_overdue: "Қарздор",
    pay_free: "Озод",
    table_name: "Ному Насаб",
    table_plan: "Тариф",
    table_phone: "Телефон",
    table_status: "Статус",
    table_payment: "Пардохт",
    client_details: "Тафсилоти муштарӣ",
    profile_id: "ID-и Муштарӣ",
    registered_since: "Аъзогӣ аз",
    current_plan: "Тарифи ҷорӣ",
    attendance_history: "Таърихи ташрифҳо",
    no_attendance: "То ҳол ягон ташриф сабт нашудааст",
    payment_history: "Таърихи пардохтҳо",
    no_payments: "Ягон пардохт ёфт нашуд",
    btn_suspend: "МАҲДУД КАРДАН",
    btn_activate: "ФАЪОЛ КАРДАН",
    modal_add_client: "Сабти муштарии нав",
    form_fname: "Ном",
    form_lname: "Насаб",
    form_select_plan: "-- Тарифро интихоб кунед --",
    btn_submit_client: "ТАСДИҚ ВА САБТИ ПАРДОХТ",

    // Schedule Page
    schedule_title: "Ҷадвали Дарсҳо ва Ташрифҳо",
    schedule_desc: "Идоракунии дарсҳои гурӯҳӣ, ҷадвал ва сабти ташрифи варзишгарон ба толор.",
    btn_add_schedule: "ИЛОВАИ ҶАДВАЛИ НАВ",
    schedule_board: "Тахтаи ҷадвали дарсҳо",
    no_slots: "Ягон ҷои ҷадвал илова нашудааст.",
    attendance_date: "Санаи ташриф",
    attendance_list: "Рӯйхати муштариён барои қайд",
    attendance_present: "Ҳозир",
    no_active_clients: "Ягон муштарии фаъол барои қайд нест.",
    select_slot_placeholder: "Барои гузоштани ташрифи варзишгарон ё нест кардани дарс, яке аз дарсҳои ҷадвали ҳафтаинаро интихоб кунед.",
    modal_add_slot: "Иловаи дарс ба ҷадвал",
    form_classname: "Номи дарс (Class Name)",
    form_day: "Рӯзи ҳафта",
    form_zone: "Минтақаи толор (Zone)",
    form_start: "Оғоз (Start Time)",
    form_end: "Анҷом (End Time)",
    form_select_trainer: "-- Мураббиро интихоб кунед --",
    btn_submit_slot: "ТАСДИҚ ВА САБТИ ҶАДВАЛ",

    // Payments Page
    payments_title: "Молия ва Пардохтҳо",
    payments_desc: "Назорати даромадҳои моҳона, сабти пардохти кортҳои аъзогӣ ва идоракунии қарздорон.",
    btn_add_payment: "САБТИ ПАРДОХТИ НАВ",
    select_month: "Интихоби моҳ",
    rev_collected: "Даромади ҷамъшуда",
    rev_refunded: "Маблағҳои баргардонидашуда",
    rev_expected: "Даромади интизоршаванда",
    recent_payments: "Пардохтҳои охирин",
    table_amount: "Маблағ",
    table_paydate: "Санаи пардохт",
    table_duedate: "Санаи анҷом",
    table_action: "Амал",
    btn_refund: "Баргардонидан",
    debtors_list: "Рӯйхати қарздорон",
    no_debtors: "Барои ин моҳ ягон қарздор нест.",
    debtor_amount: "Маблағи қарз",
    modal_add_payment: "Сабти пардохти нав",
    form_select_client: "-- Муштариро интихоб кунед --",
    form_amount: "Маблағи пардохт ($)",

    // Trainers Page
    trainers_title: "Мураббиёни Толор",
    trainers_desc: "Рӯйхати мураббиёни касбӣ, ихтисос ва назорати соатҳои кории онҳо.",
    btn_add_trainer: "ИЛОВАИ МУРАББИИ НАВ",
    trainers_list: "Мураббиён",
    about_trainer: "Дар бораи мураббӣ",
    select_trainer_placeholder: "Барои дидани профил ва маълумоти муфассали мураббӣ, якеро аз рӯйхат интихоб кунед.",
    modal_add_trainer: "Иловаи мураббии нав",
    form_specialization: "Ихтисос (Specialization)",
    form_bio: "Тарҷумаи ҳол (Bio)",
    btn_submit_trainer: "ТАСДИҚ ВА САБТИ МУРАББӢ",

    // Plans Page
    plans_title: "Тарифҳои Аъзогӣ",
    plans_desc: "Рӯйхати тарифҳои мавҷудаи толор, нархномаҳо ва муҳлати фаъолияти онҳо.",
    btn_add_plan: "ИЛОВАИ ТАРИФИ НАВ",
    plan_price_sub: "рӯз",
    no_plans: "Ягон тарифи фаъол мавҷуд нест. Лутфан аввалин тарифро илова кунед.",
    modal_add_plan: "Сабти тарифи нав",
    form_planname: "Номи тариф",
    form_price: "Нарх ($ USD)",
    form_duration: "Муҳлат (бо рӯз)",
    form_desc: "Тавсифи тариф (Description)",
    btn_submit_plan: "ТАСДИҚ ВА САБТИ ТАРИФ",
  },
  ru: {
    // Auth & Layout
    gym_admin: "GYM ADMIN",
    system_control: "СИСТЕМА УПРАВЛЕНИЯ",
    db_status: "База данных",
    db_online: "API Сервер (Online)",
    db_offline: "Локально (Offline Mock)",
    logout: "ВЫХОД ИЗ СИСТЕМЫ",
    login_title: "Вход в систему",
    email: "Электронная почта (Email)",
    password: "Пароль (Password)",
    login_btn: "Войти в панель",
    login_loading: "Вход в систему...",
    login_error: "Неверный пароль или почта!",
    signup_title: "Регистрация нового аккаунта",
    signup_btn: "Зарегистрироваться",
    signup_success: "Аккаунт успешно создан!",
    no_account: "Нет аккаунта?",
    have_account: "Уже есть аккаунт?",
    link_signup: "Зарегистрируйтесь",
    link_login: "Войти",
    demo_credentials: "Данные для входа (Demo Account)",
    welcome_admin: "Привет, Администратор!",
    welcome_desc: "Добро пожаловать в панель управления спортзалом. Здесь вы найдете всю статистику.",
    today_date: "Сегодняшняя дата",

    // Menu
    menu_dashboard: "Панель & Карта",
    menu_clients: "Клиенты",
    menu_schedule: "Расписание & Визиты",
    menu_payments: "Финансы & Платежи",
    menu_trainers: "Тренеры",
    menu_plans: "Тарифы",

    // Dashboard
    stat_clients: "Активные клиенты",
    stat_clients_sub: "на этой неделе",
    stat_attendance: "Сегодняшние визиты",
    stat_attendance_sub: "присутствие",
    stat_revenue: "Месячный доход",
    stat_trainers: "Активные тренеры",
    stat_trainers_sub: "активных направления",
    map_title: "Интерактивная карта зала",
    map_desc: "Нажмите на зоны для просмотра информации",
    map_legend: "Легенда карты",
    zone_details: "Детали зоны",
    equipment: "Доступное оборудование",
    active_trainer: "Дежурный тренер",
    zone_classes: "Занятия в этой зоне",
    no_classes: "Нет активных занятий",
    btn_new_client: "РЕГИСТРАЦИЯ НОВОГО КЛИЕНТА",
    btn_view_schedule: "ПРОСМОТР РАСПИСАНИЯ",

    // Clients Page
    clients_title: "Клиенты зала",
    clients_desc: "Список всех зарегистрированных клиентов, их абонементы и платежи.",
    btn_add_client: "ДОБАВИТЬ КЛИЕНТА",
    search_placeholder: "Поиск клиента по имени, фамилии или почте...",
    filter_all: "Все статусы",
    status_active: "Активен",
    status_suspended: "Приостановлен",
    status_archived: "Архив",
    pay_overdue: "Долг",
    pay_free: "Оплачен",
    table_name: "Имя Фамилия",
    table_plan: "Тариф",
    table_phone: "Телефон",
    table_status: "Статус",
    table_payment: "Оплата",
    client_details: "Детали клиента",
    profile_id: "ID Клиента",
    registered_since: "Членство с",
    current_plan: "Текущий тариф",
    attendance_history: "История визитов",
    no_attendance: "Визиты пока не зарегистрированы",
    payment_history: "История платежей",
    no_payments: "Платежи не найдены",
    btn_suspend: "ЗАБЛОКИРОВАТЬ",
    btn_activate: "АКТИВИРОВАТЬ",
    modal_add_client: "Регистрация нового клиента",
    form_fname: "Имя",
    form_lname: "Фамилия",
    form_select_plan: "-- Выберите тариф --",
    btn_submit_client: "ПОДТВЕРДИТЬ И ЗАПИСАТЬ ОПЛАТУ",

    // Schedule Page
    schedule_title: "Расписание и Визиты",
    schedule_desc: "Управление групповыми занятиями, расписанием и посещаемостью.",
    btn_add_schedule: "ДОБАВИТЬ РАСПИСАНИЕ",
    schedule_board: "Сетка расписания занятий",
    no_slots: "Расписание пока не составлено.",
    attendance_date: "Дата посещения",
    attendance_list: "Список клиентов для отметки",
    attendance_present: "Присутствует",
    no_active_clients: "Нет активных клиентов для отметки.",
    select_slot_placeholder: "Выберите одно из занятий в недельной сетке, чтобы отметить посещаемость или удалить занятие.",
    modal_add_slot: "Добавить занятие в расписание",
    form_classname: "Название занятия",
    form_day: "День недели",
    form_zone: "Зона зала (Zone)",
    form_start: "Начало",
    form_end: "Конец",
    form_select_trainer: "-- Выберите тренера --",
    btn_submit_slot: "СОХРАНИТЬ РАСПИСАНИЕ",

    // Payments Page
    payments_title: "Финансы и Платежи",
    payments_desc: "Контроль месячной выручки, регистрация оплат за абонементы и управление должниками.",
    btn_add_payment: "НОВЫЙ ПЛАТЕЖ",
    select_month: "Выберите месяц",
    rev_collected: "Собрано выручки",
    rev_refunded: "Возвращено средств",
    rev_expected: "Ожидаемая выручка",
    recent_payments: "Последние платежи",
    table_amount: "Сумма",
    table_paydate: "Дата оплаты",
    table_duedate: "Дата окончания",
    table_action: "Действие",
    btn_refund: "Сделать возврат",
    debtors_list: "Список должников",
    no_debtors: "Нет должников на выбранный месяц.",
    debtor_amount: "Сумма долга",
    modal_add_payment: "Регистрация нового платежа",
    form_select_client: "-- Выберите клиента --",
    form_amount: "Сумма оплаты ($)",

    // Trainers Page
    trainers_title: "Тренеры зала",
    trainers_desc: "Список профессиональных тренеров, их специализации и личная информация.",
    btn_add_trainer: "ДОБАВИТЬ ТРЕНЕРА",
    trainers_list: "Тренеры",
    about_trainer: "О тренере",
    select_trainer_placeholder: "Выберите тренера из списка для просмотра профиля и деталей.",
    modal_add_trainer: "Добавить нового тренера",
    form_specialization: "Специализация (Specialization)",
    form_bio: "Биография (Bio)",
    btn_submit_trainer: "СОХРАНИТЬ ТРЕНЕРА",

    // Plans Page
    plans_title: "Тарифы подписки",
    plans_desc: "Список доступных тарифов для покупки, их цены и срок действия.",
    btn_add_plan: "ДОБАВИТЬ ТАРИФ",
    plan_price_sub: "дней",
    no_plans: "Нет активных тарифов. Пожалуйста, добавьте первый тариф.",
    modal_add_plan: "Создать новый тариф",
    form_planname: "Название тарифа",
    form_price: "Цена ($ USD)",
    form_duration: "Срок действия (дней)",
    form_desc: "Описание тарифа (Description)",
    btn_submit_plan: "СОХРАНИТЬ ТАРИФ",
  },
  en: {
    // Auth & Layout
    gym_admin: "GYM ADMIN",
    system_control: "SYSTEM CONTROL",
    db_status: "Database Status",
    db_online: "API Server (Online)",
    db_offline: "Local (Offline Mock)",
    logout: "LOGOUT SYSTEM",
    login_title: "Admin Sign In",
    email: "Email Address",
    password: "Password",
    login_btn: "Login to Dashboard",
    login_loading: "Signing in...",
    login_error: "Invalid email or password!",
    signup_title: "Create New Account",
    signup_btn: "Sign Up & Register",
    signup_success: "Account created successfully!",
    no_account: "Don't have an account?",
    have_account: "Already have an account?",
    link_signup: "Sign up here",
    link_login: "Sign in here",
    demo_credentials: "Demo Account Credentials",
    welcome_admin: "Welcome, Admin!",
    welcome_desc: "Welcome to the Gym Admin Dashboard. Here is your operations overview.",
    today_date: "Today's Date",

    // Menu
    menu_dashboard: "Dashboard & Map",
    menu_clients: "Clients",
    menu_schedule: "Schedule & Vis",
    menu_payments: "Finance & Pay",
    menu_trainers: "Trainers",
    menu_plans: "Membership Plans",

    // Dashboard
    stat_clients: "Active Clients",
    stat_clients_sub: "this week",
    stat_attendance: "Today's Attendance",
    stat_attendance_sub: "present",
    stat_revenue: "Monthly Revenue",
    stat_trainers: "Active Trainers",
    stat_trainers_sub: "active specializations",
    map_title: "Interactive Gym Map",
    map_desc: "Click on a zone to view detailed information",
    map_legend: "Map Legend",
    zone_details: "Zone Details",
    equipment: "Available Equipment",
    active_trainer: "Trainer on Duty",
    zone_classes: "Classes in this Zone",
    no_classes: "No active classes",
    btn_new_client: "REGISTER NEW CLIENT",
    btn_view_schedule: "VIEW WEEKLY SCHEDULE",

    // Clients Page
    clients_title: "Gym Members",
    clients_desc: "List of all registered gym members, subscription plans, and status.",
    btn_add_client: "ADD NEW MEMBER",
    search_placeholder: "Search member by name, surname, or email...",
    filter_all: "All Statuses",
    status_active: "Active",
    status_suspended: "Suspended",
    status_archived: "Archived",
    pay_overdue: "Overdue",
    pay_free: "Paid",
    table_name: "Full Name",
    table_plan: "Membership",
    table_phone: "Phone",
    table_status: "Status",
    table_payment: "Payment",
    client_details: "Member Profile",
    profile_id: "Member ID",
    registered_since: "Member Since",
    current_plan: "Current Plan",
    attendance_history: "Attendance History",
    no_attendance: "No attendance recorded yet",
    payment_history: "Payment History",
    no_payments: "No payments recorded",
    btn_suspend: "SUSPEND MEMBER",
    btn_activate: "ACTIVATE MEMBER",
    modal_add_client: "Register New Member",
    form_fname: "First Name",
    form_lname: "Last Name",
    form_select_plan: "-- Select Membership Plan --",
    btn_submit_client: "CONFIRM & POST PAYMENT",

    // Schedule Page
    schedule_title: "Schedule & Check-in",
    schedule_desc: "Manage group classes, weekly slots, and check-in members.",
    btn_add_schedule: "ADD CLASS SLOT",
    schedule_board: "Weekly Schedule Grid",
    no_slots: "No schedule slots defined yet.",
    attendance_date: "Check-in Date",
    attendance_list: "Member Check-in List",
    attendance_present: "Present",
    no_active_clients: "No active members available.",
    select_slot_placeholder: "Select a class slot from the weekly schedule grid to mark check-ins or delete the slot.",
    modal_add_slot: "Create Class Slot",
    form_classname: "Class Name",
    form_day: "Day of Week",
    form_zone: "Gym Zone",
    form_start: "Start Time",
    form_end: "End Time",
    form_select_trainer: "-- Select Trainer --",
    btn_submit_slot: "CONFIRM & SAVE SLOT",

    // Payments Page
    payments_title: "Finance & Payments",
    payments_desc: "Track monthly collections, log membership dues, and manage debtors.",
    btn_add_payment: "RECORD PAYMENT",
    select_month: "Select Month",
    rev_collected: "Total Collected",
    rev_refunded: "Total Refunded",
    rev_expected: "Expected Revenue",
    recent_payments: "Recent Payments",
    table_amount: "Amount",
    table_paydate: "Payment Date",
    table_duedate: "Due Date",
    table_action: "Action",
    btn_refund: "Refund Payment",
    debtors_list: "Debtors List",
    no_debtors: "No debtors for the selected month.",
    debtor_amount: "Amount Due",
    modal_add_payment: "Record New Payment",
    form_select_client: "-- Select Member --",
    form_amount: "Payment Amount ($)",

    // Trainers Page
    trainers_title: "Staff & Trainers",
    trainers_desc: "View professional trainers, specialties, and bios.",
    btn_add_trainer: "ADD NEW TRAINER",
    trainers_list: "Trainers List",
    about_trainer: "Trainer Profile",
    select_trainer_placeholder: "Select a trainer from the list to view their profile.",
    modal_add_trainer: "Register New Trainer",
    form_specialization: "Specialization",
    form_bio: "Bio Details",
    btn_submit_trainer: "CONFIRM & SAVE TRAINER",

    // Plans Page
    plans_title: "Membership Plans",
    plans_desc: "Configure pricing plans, descriptions, and durations.",
    btn_add_plan: "CREATE NEW PLAN",
    plan_price_sub: "days",
    no_plans: "No active plans. Create the first plan to start.",
    modal_add_plan: "Create Pricing Plan",
    form_planname: "Plan Name",
    form_price: "Price ($ USD)",
    form_duration: "Duration (Days)",
    form_desc: "Plan Description",
    btn_submit_plan: "CONFIRM & SAVE PLAN",
  },
};

interface LanguageContextProps {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: keyof typeof translations.tj) => string;
}

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>("tj");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("gym_lang") as Language;
      if (stored && (stored === "tj" || stored === "ru" || stored === "en")) {
        setLangState(stored);
      }
    }
  }, []);

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    if (typeof window !== "undefined") {
      localStorage.setItem("gym_lang", newLang);
    }
  };

  const t = (key: keyof typeof translations.tj): string => {
    return translations[lang][key] || translations["tj"][key] || (key as string);
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
