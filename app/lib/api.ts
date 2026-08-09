// API layer for Gym Management System
// Connects to backend at http://localhost:5079, with fallback to localStorage mock DB

const API_BASE = "http://localhost:5079/api/v1";

// Types matching .NET DTOs
export interface ClientListItemDto {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  status: number; // 0 = Active, 1 = Suspended, 2 = Archived
  membershipPlanName: string;
  hasOverduePayment: boolean;
}

export interface ClientDetailsDto {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  status: number;
  membershipPlanId?: string;
  membershipPlanName?: string;
  hasOverduePayment: boolean;
  registrationDate: string;
}

export interface TrainerShortDto {
  id: string;
  firstName: string;
  lastName: string;
  specialization: string;
}

export interface TrainerDetailsDto {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  specialization: string;
  bio: string;
}

export interface MembershipPlanDto {
  id: string;
  name: string;
  price: number;
  durationInDays: number;
  description: string;
  isArchived: boolean;
}

export interface AttendanceDto {
  id: string;
  clientId: string;
  clientName: string;
  scheduleSlotId: string;
  slotName: string;
  date: string;
}

export interface AttendanceRowDto {
  clientId: string;
  clientName: string;
  isPresent: boolean;
  attendanceId?: string;
}

export interface PaymentDto {
  id: string;
  clientId: string;
  amount: number;
  paymentDate: string;
  dueDate: string;
  status: string; // "Paid", "Refunded", "Overdue"
}

export interface DebtorDto {
  clientId: string;
  clientName: string;
  amountDue: number;
  dueDate: string;
}

export interface RevenueSummaryDto {
  month: string;
  totalCollected: number;
  totalRefunded: number;
  expectedRevenue: number;
}

export interface ScheduleSlotDto {
  id: string;
  className: string;
  trainerId: string;
  trainerName: string;
  startTime: string; // e.g. "08:00"
  endTime: string; // e.g. "09:30"
  dayOfWeek: number; // 1 = Monday, 7 = Sunday
  zone: string; // "Cardio", "Strength", "Yoga", "Reception"
}

export interface SystemUserDto {
  id: string;
  email: string;
  role: string;
  isBlocked: boolean;
}

// Initial Mock Database setup (Seed data)
const initialPlans: MembershipPlanDto[] = [
  { id: "p1", name: "Cardio Blast", price: 30, durationInDays: 30, description: "Кардио ва талафи вазн", isArchived: false },
  { id: "p2", name: "Strength Builder", price: 45, durationInDays: 30, description: "Машқҳои қудратӣ ва мушакҳо", isArchived: false },
  { id: "p3", name: "VIP Elite", price: 80, durationInDays: 90, description: "Дастрасии номаҳдуд ва мураббӣ", isArchived: false },
];

const initialTrainers: TrainerDetailsDto[] = [
  { id: "t1", firstName: "Александр", lastName: "Мерсер", email: "alex@gym.com", phoneNumber: "+992900000001", specialization: "Cardio & HIIT", bio: "Мутахассиси варзиши кардио бо таҷрибаи 5 сола." },
  { id: "t2", firstName: "Елена", lastName: "Ростова", email: "elena@gym.com", phoneNumber: "+992900000002", specialization: "Strength & Power", bio: "Қаҳрамони варзиши қудратӣ ва мураббии ботаҷриба." },
  { id: "t3", firstName: "Маркус", lastName: "Ванс", email: "marcus@gym.com", phoneNumber: "+992900000003", specialization: "Yoga & Flex", bio: "Мураббии йога ва машқҳои дарозкунии мушакҳо." },
];

const initialClients: ClientDetailsDto[] = [
  { id: "c1", firstName: "Алишер", lastName: "Собиров", email: "alisher@mail.ru", phoneNumber: "+992911111111", status: 0, membershipPlanId: "p2", membershipPlanName: "Strength Builder", hasOverduePayment: false, registrationDate: "2026-07-01" },
  { id: "c2", firstName: "Мадина", lastName: "Раҳимова", email: "madina@gmail.com", phoneNumber: "+992922222222", status: 0, membershipPlanId: "p3", membershipPlanName: "VIP Elite", hasOverduePayment: false, registrationDate: "2026-07-15" },
  { id: "c3", firstName: "Фирӯз", lastName: "Ҳамидов", email: "firuz@inbox.ru", phoneNumber: "+992933333333", status: 1, membershipPlanId: "p1", membershipPlanName: "Cardio Blast", hasOverduePayment: true, registrationDate: "2026-06-10" },
  { id: "c4", firstName: "Ҷамила", lastName: "Каримова", email: "jamila@yahoo.com", phoneNumber: "+992944444444", status: 0, membershipPlanId: "p2", membershipPlanName: "Strength Builder", hasOverduePayment: false, registrationDate: "2026-08-01" },
];

const initialSlots: ScheduleSlotDto[] = [
  { id: "s1", className: "Субҳи Кардио", trainerId: "t1", trainerName: "Александр Мерсер", startTime: "08:00", endTime: "09:30", dayOfWeek: 1, zone: "Cardio" },
  { id: "s2", className: "Субҳи Кардио", trainerId: "t1", trainerName: "Александр Мерсер", startTime: "08:00", endTime: "09:30", dayOfWeek: 3, zone: "Cardio" },
  { id: "s3", className: "Субҳи Кардио", trainerId: "t1", trainerName: "Александр Мерсер", startTime: "08:00", endTime: "09:30", dayOfWeek: 5, zone: "Cardio" },
  { id: "s4", className: "Машқи Қудратӣ", trainerId: "t2", trainerName: "Елена Ростова", startTime: "10:00", endTime: "11:30", dayOfWeek: 2, zone: "Strength" },
  { id: "s5", className: "Машқи Қудратӣ", trainerId: "t2", trainerName: "Елена Ростова", startTime: "10:00", endTime: "11:30", dayOfWeek: 4, zone: "Strength" },
  { id: "s6", className: "Йога ва Оромӣ", trainerId: "t3", trainerName: "Маркус Ванс", startTime: "18:00", endTime: "19:30", dayOfWeek: 2, zone: "Yoga" },
  { id: "s7", className: "Йога ва Оромӣ", trainerId: "t3", trainerName: "Маркус Ванс", startTime: "18:00", endTime: "19:30", dayOfWeek: 4, zone: "Yoga" },
];

const initialPayments: PaymentDto[] = [
  { id: "pay1", clientId: "c1", amount: 45, paymentDate: "2026-07-01", dueDate: "2026-08-01", status: "Paid" },
  { id: "pay2", clientId: "c2", amount: 80, paymentDate: "2026-07-15", dueDate: "2026-10-15", status: "Paid" },
  { id: "pay3", clientId: "c3", amount: 30, paymentDate: "2026-06-10", dueDate: "2026-07-10", status: "Overdue" },
  { id: "pay4", clientId: "c4", amount: 45, paymentDate: "2026-08-01", dueDate: "2026-09-01", status: "Paid" },
];

const initialAttendances: AttendanceDto[] = [
  { id: "att1", clientId: "c1", clientName: "Алишер Собиров", scheduleSlotId: "s1", slotName: "Субҳи Кардио", date: "2026-08-03" },
  { id: "att2", clientId: "c2", clientName: "Мадина Раҳимова", scheduleSlotId: "s4", slotName: "Машқи Қудратӣ", date: "2026-08-04" },
];

// Helper to interact with localStorage mock database
const getStorageItem = <T>(key: string, initial: T): T => {
  if (typeof window === "undefined") return initial;
  const item = localStorage.getItem(key);
  if (!item) {
    localStorage.setItem(key, JSON.stringify(initial));
    return initial;
  }
  return JSON.parse(item);
};

const setStorageItem = <T>(key: string, data: T) => {
  if (typeof window !== "undefined") {
    localStorage.setItem(key, JSON.stringify(data));
  }
};

// Check if Backend API is online
let useMock = true; // Fallback by default unless checked

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/MembershipPlans`, { signal: AbortSignal.timeout(1000) });
    useMock = !res.ok;
    return res.ok;
  } catch {
    useMock = true;
    return false;
  }
}

// Check auth token
function getHeaders() {
  const token = typeof window !== "undefined" ? localStorage.getItem("gym_auth_token") : "";
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export const api = {
  // --- AUTHENTICATION ---
  login: async (email: string, password: string): Promise<{ token: string; email: string; role: string }> => {
    await checkBackendHealth();

    if (useMock) {
      const users = getStorageItem<any[]>("gym_users", []);
      const user = users.find(u => u.email === email && u.password === password);

      if (email === "superadmin@gym.com" && password === "SuperAdmin123!") {
        const mockAuth = { token: "mock_jwt_token_super_admin", email, role: "SuperAdmin" };
        if (typeof window !== "undefined") {
          localStorage.setItem("gym_auth_token", mockAuth.token);
          localStorage.setItem("gym_auth_role", mockAuth.role);
          localStorage.setItem("gym_auth_email", mockAuth.email);
        }
        return mockAuth;
      } else if (user) {
        const mockAuth = { token: "mock_jwt_token_admin_" + user.email, email, role: user.role };
        if (typeof window !== "undefined") {
          localStorage.setItem("gym_auth_token", mockAuth.token);
          localStorage.setItem("gym_auth_role", mockAuth.role);
          localStorage.setItem("gym_auth_email", mockAuth.email);
        }
        return mockAuth;
      }
      throw new Error("Парол ё почтаи нодуруст!");
    }

    const res = await fetch(`${API_BASE}/Auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error("Муошират бо сервер ноком шуд!");
    const data = await res.json();
    if (typeof window !== "undefined") {
      localStorage.setItem("gym_auth_token", data.token);
      localStorage.setItem("gym_auth_role", data.role || "Admin");
      localStorage.setItem("gym_auth_email", email);
    }
    return data;
  },

  register: async (userDto: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    age: number;
    phoneNumber: string;
  }): Promise<string> => {
    await checkBackendHealth();

    // Generate a 4-digit OTP code
    const otpCode = Math.floor(1000 + Math.random() * 9000).toString();

    if (useMock) {
      const users = getStorageItem<any[]>("gym_users", []);
      if (users.some(u => u.email === userDto.email) || userDto.email === "superadmin@gym.com") {
        throw new Error("Ин почта аллакай сабт шудааст!");
      }

      if (typeof window !== "undefined") {
        localStorage.setItem("pending_register_user", JSON.stringify({ ...userDto, role: "Client" }));
        localStorage.setItem("pending_register_otp", otpCode);
      }

      // Simulate sending SMS via standard browser alert
      alert(`[SMS Verification Mock] Коди тасдиқ барои рақами ${userDto.phoneNumber}: ${otpCode}`);
      return otpCode;
    }

    const res = await fetch(`${API_BASE}/Auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userDto),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || "Муошират бо сервер ноком шуд!");
    }

    if (typeof window !== "undefined") {
      localStorage.setItem("pending_register_user", JSON.stringify({ ...userDto, role: "Client" }));
      localStorage.setItem("pending_register_otp", otpCode);
    }
    alert(`[SMS Verification Mock] Коди тасдиқ барои рақами ${userDto.phoneNumber}: ${otpCode}`);
    return otpCode;
  },

  verifyRegister: async (otpInput: string): Promise<any> => {
    if (typeof window === "undefined") return;

    const storedOtp = localStorage.getItem("pending_register_otp");
    const storedUserJson = localStorage.getItem("pending_register_user");

    if (!storedUserJson || !storedOtp) {
      throw new Error("Маълумоти сабти ном ёфт нашуд!");
    }

    if (otpInput !== storedOtp) {
      throw new Error("Коди тасдиқи нодуруст ворид шуд!");
    }

    const userDto = JSON.parse(storedUserJson);

    await checkBackendHealth();
    if (useMock) {
      const users = getStorageItem<any[]>("gym_users", []);
      users.push(userDto);
      setStorageItem("gym_users", users);

      // Save as Client in mock database
      const clients = getStorageItem<ClientDetailsDto[]>("gym_clients", initialClients);
      const plans = getStorageItem<MembershipPlanDto[]>("gym_plans", initialPlans);
      const defaultPlan = plans[0] || { id: "p1", name: "Cardio Blast" };
      const newClientId = "c_" + Math.random().toString(36).substr(2, 9);
      
      clients.push({
        id: newClientId,
        firstName: userDto.firstName,
        lastName: userDto.lastName,
        email: userDto.email,
        phoneNumber: userDto.phoneNumber,
        status: 0, // Active
        membershipPlanId: defaultPlan.id,
        membershipPlanName: defaultPlan.name,
        hasOverduePayment: false,
        registrationDate: new Date().toISOString().split("T")[0],
      });
      setStorageItem("gym_clients", clients);
    } else {
      // Backend integration:
      try {
        const plans = await api.getPlans();
        const defaultPlanId = plans[0]?.id || "";
        await fetch(`${API_BASE}/Clients`, {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify({
            firstName: userDto.firstName,
            lastName: userDto.lastName,
            email: userDto.email,
            phoneNumber: userDto.phoneNumber,
            membershipPlanId: defaultPlanId,
          }),
        });
      } catch (e) {
        console.error("Backend error creating client profile during signup:", e);
      }
    }

    localStorage.removeItem("pending_register_otp");
    localStorage.removeItem("pending_register_user");

    // Automatically login user
    const authData = await api.login(userDto.email, userDto.password);
    return authData;
  },

  logout: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("gym_auth_token");
      localStorage.removeItem("gym_auth_role");
      localStorage.removeItem("gym_auth_email");
    }
  },

  getCurrentUser: () => {
    if (typeof window === "undefined") return null;
    const token = localStorage.getItem("gym_auth_token");
    if (!token) return null;
    return {
      email: localStorage.getItem("gym_auth_email") || "admin@gym.com",
      role: localStorage.getItem("gym_auth_role") || "Admin",
    };
  },

  // --- CLIENTS ---
  getClients: async (search = "", status?: number): Promise<ClientListItemDto[]> => {
    await checkBackendHealth();
    if (useMock) {
      const clients = getStorageItem<ClientDetailsDto[]>("gym_clients", initialClients);
      const plans = getStorageItem<MembershipPlanDto[]>("gym_plans", initialPlans);
      
      let filtered = clients.filter(c => c.status !== 2); // Exclude archived by default
      if (status !== undefined) {
        filtered = filtered.filter(c => c.status === status);
      }
      if (search) {
        const query = search.toLowerCase();
        filtered = filtered.filter(
          c => c.firstName.toLowerCase().includes(query) || c.lastName.toLowerCase().includes(query) || c.email.toLowerCase().includes(query)
        );
      }
      return filtered.map(c => {
        const plan = plans.find(p => p.id === c.membershipPlanId);
        return {
          id: c.id,
          firstName: c.firstName,
          lastName: c.lastName,
          email: c.email,
          phoneNumber: c.phoneNumber,
          status: c.status,
          membershipPlanName: plan ? plan.name : "Бидуни тариф",
          hasOverduePayment: c.hasOverduePayment,
        };
      });
    }

    let url = `${API_BASE}/Clients`;
    const params = new URLSearchParams();
    if (search) params.append("search", search);
    if (status !== undefined) params.append("status", status.toString());
    if (params.toString()) url += `?${params.toString()}`;

    const res = await fetch(url, { headers: getHeaders() });
    const json = await res.json();
    return json.data?.items || [];
  },

  getClientById: async (id: string): Promise<ClientDetailsDto> => {
    await checkBackendHealth();
    if (useMock) {
      const clients = getStorageItem<ClientDetailsDto[]>("gym_clients", initialClients);
      const client = clients.find(c => c.id === id);
      if (!client) throw new Error("Клиент ёфт нашуд!");
      return client;
    }
    const res = await fetch(`${API_BASE}/Clients/${id}`, { headers: getHeaders() });
    const json = await res.json();
    return json.data;
  },

  createClient: async (client: Omit<ClientDetailsDto, "id" | "hasOverduePayment" | "registrationDate" | "membershipPlanName">): Promise<string> => {
    await checkBackendHealth();
    if (useMock) {
      const clients = getStorageItem<ClientDetailsDto[]>("gym_clients", initialClients);
      const plans = getStorageItem<MembershipPlanDto[]>("gym_plans", initialPlans);
      const plan = plans.find(p => p.id === client.membershipPlanId);
      const newId = "c_" + Math.random().toString(36).substr(2, 9);
      const newClient: ClientDetailsDto = {
        ...client,
        id: newId,
        membershipPlanName: plan ? plan.name : "Бидуни тариф",
        hasOverduePayment: false,
        registrationDate: new Date().toISOString().split("T")[0],
      };
      clients.push(newClient);
      setStorageItem("gym_clients", clients);

      // Register initial payment for membership plan
      if (plan) {
        const payments = getStorageItem<PaymentDto[]>("gym_payments", initialPayments);
        const payDate = new Date().toISOString().split("T")[0];
        const dueDate = new Date(Date.now() + plan.durationInDays * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
        payments.push({
          id: "pay_" + Math.random().toString(36).substr(2, 9),
          clientId: newId,
          amount: plan.price,
          paymentDate: payDate,
          dueDate: dueDate,
          status: "Paid",
        });
        setStorageItem("gym_payments", payments);
      }

      return newId;
    }

    const res = await fetch(`${API_BASE}/Clients`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(client),
    });
    const json = await res.json();
    return json.data;
  },

  updateClient: async (id: string, clientDto: any): Promise<void> => {
    await checkBackendHealth();
    if (useMock) {
      const clients = getStorageItem<ClientDetailsDto[]>("gym_clients", initialClients);
      const index = clients.findIndex(c => c.id === id);
      if (index !== -1) {
        const plans = getStorageItem<MembershipPlanDto[]>("gym_plans", initialPlans);
        const plan = plans.find(p => p.id === clientDto.membershipPlanId);
        clients[index] = {
          ...clients[index],
          ...clientDto,
          membershipPlanName: plan ? plan.name : clients[index].membershipPlanName,
        };
        setStorageItem("gym_clients", clients);
      }
      return;
    }
    await fetch(`${API_BASE}/Clients/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(clientDto),
    });
  },

  changeClientStatus: async (id: string, status: number): Promise<void> => {
    await checkBackendHealth();
    if (useMock) {
      const clients = getStorageItem<ClientDetailsDto[]>("gym_clients", initialClients);
      const index = clients.findIndex(c => c.id === id);
      if (index !== -1) {
        clients[index].status = status;
        setStorageItem("gym_clients", clients);
      }
      return;
    }
    await fetch(`${API_BASE}/Clients/${id}/status`, {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify(status),
    });
  },

  deleteClient: async (id: string): Promise<void> => {
    await checkBackendHealth();
    if (useMock) {
      // Archive instead of hard delete
      const clients = getStorageItem<ClientDetailsDto[]>("gym_clients", initialClients);
      const index = clients.findIndex(c => c.id === id);
      if (index !== -1) {
        clients[index].status = 2; // Archived status
        setStorageItem("gym_clients", clients);
      }
      return;
    }
    await fetch(`${API_BASE}/Clients/${id}`, { method: "DELETE", headers: getHeaders() });
  },

  // --- TRAINERS ---
  getTrainers: async (): Promise<TrainerShortDto[]> => {
    await checkBackendHealth();
    if (useMock) {
      const trainers = getStorageItem<TrainerDetailsDto[]>("gym_trainers", initialTrainers);
      return trainers.map(t => ({ id: t.id, firstName: t.firstName, lastName: t.lastName, specialization: t.specialization }));
    }
    const res = await fetch(`${API_BASE}/Trainers`, { headers: getHeaders() });
    const json = await res.json();
    return json.data || [];
  },

  getTrainerById: async (id: string): Promise<TrainerDetailsDto> => {
    await checkBackendHealth();
    if (useMock) {
      const trainers = getStorageItem<TrainerDetailsDto[]>("gym_trainers", initialTrainers);
      const trainer = trainers.find(t => t.id === id);
      if (!trainer) throw new Error("Мураббӣ ёфт нашуд!");
      return trainer;
    }
    const res = await fetch(`${API_BASE}/Trainers/${id}`, { headers: getHeaders() });
    const json = await res.json();
    return json.data;
  },

  createTrainer: async (trainer: Omit<TrainerDetailsDto, "id">): Promise<string> => {
    await checkBackendHealth();
    if (useMock) {
      const trainers = getStorageItem<TrainerDetailsDto[]>("gym_trainers", initialTrainers);
      const newId = "t_" + Math.random().toString(36).substr(2, 9);
      trainers.push({ ...trainer, id: newId });
      setStorageItem("gym_trainers", trainers);
      return newId;
    }
    const res = await fetch(`${API_BASE}/Trainers`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(trainer),
    });
    const json = await res.json();
    return json.data;
  },

  updateTrainer: async (id: string, trainer: Omit<TrainerDetailsDto, "id">): Promise<void> => {
    await checkBackendHealth();
    if (useMock) {
      const trainers = getStorageItem<TrainerDetailsDto[]>("gym_trainers", initialTrainers);
      const index = trainers.findIndex(t => t.id === id);
      if (index !== -1) {
        trainers[index] = { ...trainer, id };
        setStorageItem("gym_trainers", trainers);
      }
      return;
    }
    await fetch(`${API_BASE}/Trainers/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(trainer),
    });
  },

  deleteTrainer: async (id: string): Promise<void> => {
    await checkBackendHealth();
    if (useMock) {
      const trainers = getStorageItem<TrainerDetailsDto[]>("gym_trainers", initialTrainers);
      const index = trainers.findIndex(t => t.id === id);
      if (index !== -1) {
        trainers.splice(index, 1);
        setStorageItem("gym_trainers", trainers);
      }
      return;
    }
    await fetch(`${API_BASE}/Trainers/${id}`, { method: "DELETE", headers: getHeaders() });
  },

  // --- PLANS ---
  getPlans: async (): Promise<MembershipPlanDto[]> => {
    await checkBackendHealth();
    if (useMock) {
      const plans = getStorageItem<MembershipPlanDto[]>("gym_plans", initialPlans);
      return plans.filter(p => !p.isArchived);
    }
    const res = await fetch(`${API_BASE}/MembershipPlans`, { headers: getHeaders() });
    const json = await res.json();
    return json.data || [];
  },

  createPlan: async (plan: Omit<MembershipPlanDto, "id" | "isArchived">): Promise<string> => {
    await checkBackendHealth();
    if (useMock) {
      const plans = getStorageItem<MembershipPlanDto[]>("gym_plans", initialPlans);
      const newId = "p_" + Math.random().toString(36).substr(2, 9);
      plans.push({ ...plan, id: newId, isArchived: false });
      setStorageItem("gym_plans", plans);
      return newId;
    }
    const res = await fetch(`${API_BASE}/MembershipPlans`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(plan),
    });
    const json = await res.json();
    return json.data;
  },

  updatePlan: async (id: string, planDto: any): Promise<void> => {
    await checkBackendHealth();
    if (useMock) {
      const plans = getStorageItem<MembershipPlanDto[]>("gym_plans", initialPlans);
      const idx = plans.findIndex(p => p.id === id);
      if (idx !== -1) {
        plans[idx] = { ...plans[idx], ...planDto };
        setStorageItem("gym_plans", plans);
      }
      return;
    }
    await fetch(`${API_BASE}/MembershipPlans/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(planDto),
    });
  },

  archivePlan: async (id: string): Promise<void> => {
    await checkBackendHealth();
    if (useMock) {
      const plans = getStorageItem<MembershipPlanDto[]>("gym_plans", initialPlans);
      const idx = plans.findIndex(p => p.id === id);
      if (idx !== -1) {
        plans[idx].isArchived = true;
        setStorageItem("gym_plans", plans);
      }
      return;
    }
    await fetch(`${API_BASE}/MembershipPlans/${id}`, { method: "DELETE", headers: getHeaders() });
  },

  // --- ATTENDANCE ---
  markAttendance: async (dto: { clientId: string; scheduleSlotId: string; date: string }): Promise<void> => {
    await checkBackendHealth();
    if (useMock) {
      const attendances = getStorageItem<AttendanceDto[]>("gym_attendances", initialAttendances);
      const clients = getStorageItem<ClientDetailsDto[]>("gym_clients", initialClients);
      const slots = getStorageItem<ScheduleSlotDto[]>("gym_slots", initialSlots);
      
      const client = clients.find(c => c.id === dto.clientId);
      const slot = slots.find(s => s.id === dto.scheduleSlotId);

      // Avoid duplicates
      const exists = attendances.some(a => a.clientId === dto.clientId && a.scheduleSlotId === dto.scheduleSlotId && a.date === dto.date);
      if (!exists && client && slot) {
        attendances.push({
          id: "att_" + Math.random().toString(36).substr(2, 9),
          clientId: dto.clientId,
          clientName: `${client.firstName} ${client.lastName}`,
          scheduleSlotId: dto.scheduleSlotId,
          slotName: slot.className,
          date: dto.date,
        });
        setStorageItem("gym_attendances", attendances);
      }
      return;
    }
    await fetch(`${API_BASE}/Attendances`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(dto),
    });
  },

  getAbsentToday: async (): Promise<any[]> => {
    await checkBackendHealth();
    if (useMock) {
      const clients = getStorageItem<ClientDetailsDto[]>("gym_clients", initialClients);
      const attendances = getStorageItem<AttendanceDto[]>("gym_attendances", initialAttendances);
      const today = new Date().toISOString().split("T")[0];
      
      // Clients who did not check in today
      const todayAttIds = attendances.filter(a => a.date === today).map(a => a.clientId);
      return clients
        .filter(c => c.status === 0 && !todayAttIds.includes(c.id))
        .map(c => ({ clientId: c.id, clientName: `${c.firstName} ${c.lastName}`, phoneNumber: c.phoneNumber }));
    }
    const res = await fetch(`${API_BASE}/Attendances/absent/today`, { headers: getHeaders() });
    const json = await res.json();
    return json.data || [];
  },

  getAttendanceHistoryByClient: async (clientId: string, fromDate: string, toDate: string): Promise<AttendanceDto[]> => {
    await checkBackendHealth();
    if (useMock) {
      const attendances = getStorageItem<AttendanceDto[]>("gym_attendances", initialAttendances);
      return attendances.filter(a => a.clientId === clientId && a.date >= fromDate && a.date <= toDate);
    }
    const res = await fetch(`${API_BASE}/Attendances/history/${clientId}?fromDate=${fromDate}&toDate=${toDate}`, { headers: getHeaders() });
    const json = await res.json();
    return json.data || [];
  },

  getAttendanceForSlot: async (scheduleSlotId: string, date: string): Promise<AttendanceRowDto[]> => {
    await checkBackendHealth();
    if (useMock) {
      const clients = getStorageItem<ClientDetailsDto[]>("gym_clients", initialClients);
      const attendances = getStorageItem<AttendanceDto[]>("gym_attendances", initialAttendances);
      
      return clients.filter(c => c.status === 0).map(c => {
        const att = attendances.find(a => a.clientId === c.id && a.scheduleSlotId === scheduleSlotId && a.date === date);
        return {
          clientId: c.id,
          clientName: `${c.firstName} ${c.lastName}`,
          isPresent: !!att,
          attendanceId: att?.id,
        };
      });
    }
    const res = await fetch(`${API_BASE}/Attendances/slot/${scheduleSlotId}?date=${date}`, { headers: getHeaders() });
    const json = await res.json();
    return json.data || [];
  },

  getAttendanceRateByGroup: async (groupId: string, fromDate: string, toDate: string): Promise<any> => {
    await checkBackendHealth();
    if (useMock) {
      return { ratePercentage: 82, totalClasses: 12, totalPresent: 98 };
    }
    const res = await fetch(`${API_BASE}/Attendances/rate/group/${groupId}?fromDate=${fromDate}&toDate=${toDate}`, { headers: getHeaders() });
    const json = await res.json();
    return json.data;
  },

  // --- PAYMENTS ---
  getPaymentsByClient: async (clientId: string): Promise<PaymentDto[]> => {
    await checkBackendHealth();
    if (useMock) {
      const payments = getStorageItem<PaymentDto[]>("gym_payments", initialPayments);
      return payments.filter(p => p.clientId === clientId);
    }
    const res = await fetch(`${API_BASE}/Payments/client/${clientId}`, { headers: getHeaders() });
    const json = await res.json();
    return json.data || [];
  },

  getDebtors: async (month: string): Promise<DebtorDto[]> => {
    await checkBackendHealth();
    if (useMock) {
      const payments = getStorageItem<PaymentDto[]>("gym_payments", initialPayments);
      const clients = getStorageItem<ClientDetailsDto[]>("gym_clients", initialClients);
      
      const overdue = payments.filter(p => p.status === "Overdue" && p.dueDate.startsWith(month.substring(0, 7)));
      return overdue.map(p => {
        const client = clients.find(c => c.id === p.clientId);
        return {
          clientId: p.clientId,
          clientName: client ? `${client.firstName} ${client.lastName}` : "Муштарии номаълум",
          amountDue: p.amount,
          dueDate: p.dueDate,
        };
      });
    }
    const res = await fetch(`${API_BASE}/Payments/debtors/${month}`, { headers: getHeaders() });
    const json = await res.json();
    return json.data || [];
  },

  getRevenueSummary: async (month: string): Promise<RevenueSummaryDto> => {
    await checkBackendHealth();
    if (useMock) {
      const payments = getStorageItem<PaymentDto[]>("gym_payments", initialPayments);
      const formattedMonth = month.substring(0, 7); // yyyy-MM
      
      const monthPayments = payments.filter(p => p.paymentDate.startsWith(formattedMonth));
      const collected = monthPayments.filter(p => p.status === "Paid").reduce((acc, p) => acc + p.amount, 0);
      const refunded = monthPayments.filter(p => p.status === "Refunded").reduce((acc, p) => acc + p.amount, 0);
      const expected = collected + payments.filter(p => p.status === "Overdue" && p.dueDate.startsWith(formattedMonth)).reduce((acc, p) => acc + p.amount, 0);

      return {
        month,
        totalCollected: collected,
        totalRefunded: refunded,
        expectedRevenue: expected,
      };
    }
    const res = await fetch(`${API_BASE}/Payments/revenue/${month}`, { headers: getHeaders() });
    const json = await res.json();
    return json.data;
  },

  registerPayment: async (dto: { clientId: string; amount: number; paymentDate: string; dueDate: string }): Promise<string> => {
    await checkBackendHealth();
    if (useMock) {
      const payments = getStorageItem<PaymentDto[]>("gym_payments", initialPayments);
      const clients = getStorageItem<ClientDetailsDto[]>("gym_clients", initialClients);
      const newId = "pay_" + Math.random().toString(36).substr(2, 9);
      
      // Update overdue status on client if they were overdue
      const clientIdx = clients.findIndex(c => c.id === dto.clientId);
      if (clientIdx !== -1) {
        clients[clientIdx].hasOverduePayment = false;
        setStorageItem("gym_clients", clients);
      }

      payments.push({
        id: newId,
        clientId: dto.clientId,
        amount: dto.amount,
        paymentDate: dto.paymentDate,
        dueDate: dto.dueDate,
        status: "Paid",
      });
      setStorageItem("gym_payments", payments);
      return newId;
    }
    const res = await fetch(`${API_BASE}/Payments`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(dto),
    });
    const json = await res.json();
    return json.data;
  },

  refundPayment: async (id: string): Promise<void> => {
    await checkBackendHealth();
    if (useMock) {
      const payments = getStorageItem<PaymentDto[]>("gym_payments", initialPayments);
      const idx = payments.findIndex(p => p.id === id);
      if (idx !== -1) {
        payments[idx].status = "Refunded";
        setStorageItem("gym_payments", payments);
      }
      return;
    }
    await fetch(`${API_BASE}/Payments/${id}/refund`, { method: "POST", headers: getHeaders() });
  },

  // --- SCHEDULE SLOTS ---
  getScheduleSlots: async (): Promise<ScheduleSlotDto[]> => {
    await checkBackendHealth();
    if (useMock) {
      return getStorageItem<ScheduleSlotDto[]>("gym_slots", initialSlots);
    }
    const res = await fetch(`${API_BASE}/ScheduleSlots`, { headers: getHeaders() });
    const json = await res.json();
    return json.data || [];
  },

  createScheduleSlot: async (slot: Omit<ScheduleSlotDto, "id" | "trainerName">): Promise<string> => {
    await checkBackendHealth();
    if (useMock) {
      const slots = getStorageItem<ScheduleSlotDto[]>("gym_slots", initialSlots);
      const trainers = getStorageItem<TrainerDetailsDto[]>("gym_trainers", initialTrainers);
      const trainer = trainers.find(t => t.id === slot.trainerId);
      const newId = "s_" + Math.random().toString(36).substr(2, 9);
      slots.push({
        ...slot,
        id: newId,
        trainerName: trainer ? `${trainer.firstName} ${trainer.lastName}` : "Мураббии номаълум",
      });
      setStorageItem("gym_slots", slots);
      return newId;
    }
    const res = await fetch(`${API_BASE}/ScheduleSlots`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(slot),
    });
    const json = await res.json();
    return json.data;
  },

  deleteScheduleSlot: async (id: string): Promise<void> => {
    await checkBackendHealth();
    if (useMock) {
      const slots = getStorageItem<ScheduleSlotDto[]>("gym_slots", initialSlots);
      const filtered = slots.filter(s => s.id !== id);
      setStorageItem("gym_slots", filtered);
      return;
    }
    await fetch(`${API_BASE}/ScheduleSlots/${id}`, { method: "DELETE", headers: getHeaders() });
  },
};
