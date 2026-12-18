import { EPIItem, FormulaMovementItem, FormulaRetiradaItem, User, Movement, AuditLog, EmailNotification, BusinessUnit } from '../types';

const viteEnv = typeof import.meta !== 'undefined' && 'env' in import.meta ? (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env : undefined;
const API_BASE_URL = (viteEnv?.VITE_API_BASE_URL || (viteEnv?.MODE === 'development' ? '/api' : 'https://new-epi.onrender.com')).replace(/\/$/, '');

export function normalizeApiUrl(baseUrl: string, url: string): string {
  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  const cleanUrl = url.startsWith('/') ? url : `/${url}`;
  const base = (baseUrl || '/api').replace(/\/$/, '');

  if (/^https?:\/\//i.test(base)) {
    if (base.endsWith('/api') && cleanUrl.startsWith('/api/')) {
      return `${base.slice(0, -4)}${cleanUrl}`;
    }
    if (base.endsWith('/api') && cleanUrl === '/api') {
      return base;
    }
    return `${base}${cleanUrl}`;
  }

  if (base === '/api' && cleanUrl.startsWith('/api')) {
    return cleanUrl;
  }

  if (!base || cleanUrl === base || cleanUrl.startsWith(`${base}/`)) {
    return cleanUrl;
  }

  return `${base}${cleanUrl}`;
}

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('formulaepi_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options?.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const normalizedUrl = normalizeApiUrl(API_BASE_URL, url);
  const isFormulaEndpoint = normalizedUrl.includes('/api/formulas-retiradas');
  let res: Response;

  try {
    res = await fetch(normalizedUrl, { ...options, headers });
  } catch {
    throw new Error('Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.');
  }

  const responseText = await res.text();
  let responseData: unknown;
  try {
    responseData = responseText ? JSON.parse(responseText) : null;
  } catch {
    responseData = responseText;
  }

  const isHtmlResponse = typeof responseData === 'string' && /<\/?(html|!doctype)/i.test(responseData);

  if (!res.ok) {
    if (res.status === 401 && !normalizedUrl.includes('/api/auth/login')) {
      localStorage.removeItem('formulaepi_token');
      localStorage.removeItem('formulaepi_user');
    }
    if (isFormulaEndpoint && (res.status === 404 || isHtmlResponse)) {
      throw new Error('O backend publicado ainda não reconhece as rotas de matérias-primas. Faça um novo deploy do backend conectado a este site no Render.');
    }
    const apiError = responseData && typeof responseData === 'object' && 'error' in responseData
      ? String(responseData.error)
      : typeof responseData === 'string' && !isHtmlResponse
        ? responseData
        : `Erro HTTP ${res.status}`;
    throw new Error(apiError);
  }

  if (isHtmlResponse) {
    if (isFormulaEndpoint) {
      throw new Error('O backend publicado ainda não reconhece as rotas de matérias-primas. Faça um novo deploy do backend conectado a este site no Render.');
    }
    throw new Error('O servidor retornou uma página inválida em vez dos dados esperados.');
  }

  if (typeof responseData === 'string') {
    throw new Error('O servidor retornou uma resposta inválida. Tente novamente.');
  }
  if (responseData === null) {
    throw new Error('O servidor retornou uma resposta vazia. Tente novamente.');
  }

  return responseData as T;
}

export const api = {
  // Auth
  async login(email: string, password?: string) {
    return fetchJson<{ user: User; token: string; expiresAt: number }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  async getMe() {
    return fetchJson<{ user: User; expiresAt: number }>('/api/auth/me');
  },

  async requestPasswordRecovery(email: string) {
    return fetchJson<{ success: boolean; message: string; tokenDemo?: string }>('/api/auth/recover-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async resetPassword(token: string, newPassword: string) {
    return fetchJson<{ success: boolean; message: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
    });
  },

  // Users
  async getUsers() {
    return fetchJson<User[]>('/api/users');
  },

  async createUser(data: Partial<User>) {
    return fetchJson<User>('/api/users', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateUser(id: string, data: Partial<User>) {
    return fetchJson<User>(`/api/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async deleteUser(id: string) {
    return fetchJson<{ success: boolean; message: string }>(`/api/users/${id}`, {
      method: 'DELETE',
    });
  },

  // Business Units
  async getBusinessUnits() {
    return fetchJson<BusinessUnit[]>('/api/business-units');
  },

  async createBusinessUnit(data: Partial<BusinessUnit>) {
    return fetchJson<BusinessUnit>('/api/business-units', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async deleteBusinessUnit(id: string) {
    return fetchJson<{ success: boolean; message: string }>(`/api/business-units/${id}`, {
      method: 'DELETE',
    });
  },


  // EPIs
  async getEPIs() {
    return fetchJson<EPIItem[]>('/api/epis');
  },

  async createEPI(data: Partial<EPIItem> & { userId?: string; userName?: string; userRole?: string }) {
    return fetchJson<EPIItem>('/api/epis', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateEPI(id: string, data: Partial<EPIItem> & { userId?: string; userName?: string; userRole?: string }) {
    return fetchJson<EPIItem>(`/api/epis/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async deleteEPI(id: string, userId: string, userName: string, userRole: string) {
    return fetchJson<{ success: boolean; message: string }>(`/api/epis/${id}?userId=${userId}&userName=${encodeURIComponent(userName)}&userRole=${userRole}`, {
      method: 'DELETE',
    });
  },

  // Matérias-primas
  async getFormulaRetiradas() {
    return fetchJson<FormulaRetiradaItem[]>('/api/formulas-retiradas');
  },

  async createFormulaRetirada(data: Partial<FormulaRetiradaItem> & { userId?: string; userName?: string; userRole?: string }) {
    return fetchJson<FormulaRetiradaItem>('/api/formulas-retiradas', {
      method: 'POST',
      body: JSON.stringify({ ...data, minQty: 0 }),
    });
  },

  async updateFormulaRetirada(id: string, data: Partial<FormulaRetiradaItem> & { userId?: string; userName?: string; userRole?: string }) {
    return fetchJson<FormulaRetiradaItem>(`/api/formulas-retiradas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async deleteFormulaRetirada(id: string, userId: string, userName: string, userRole: string) {
    return fetchJson<{ success: boolean; message: string }>(`/api/formulas-retiradas/${id}?userId=${userId}&userName=${encodeURIComponent(userName)}&userRole=${userRole}`, {
      method: 'DELETE',
    });
  },

  async getFormulaMovements() {
    return fetchJson<FormulaMovementItem[]>('/api/formulas-retiradas/movements');
  },

  async createFormulaMovement(data: {
    formulaId: string;
    type: 'entrada' | 'saida';
    quantity: number;
    responsibleId?: string;
    responsibleName: string;
    responsibleRole?: string;
    reason?: string;
    recipient?: string;
    notes?: string;
  }) {
    return fetchJson<{ movement: FormulaMovementItem; updatedFormula: FormulaRetiradaItem }>('/api/formulas-retiradas/movements', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Movements
  async getMovements() {
    return fetchJson<Movement[]>('/api/movements');
  },

  async createMovement(data: {
    epiId: string;
    type: 'entrada' | 'saida';
    quantity: number;
    responsibleId: string;
    responsibleName: string;
    reason: string;
    recipient?: string;
    notes?: string;
  }) {
    return fetchJson<{ movement: Movement; updatedEpi: EPIItem }>('/api/movements', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Notifications
  async getNotifications() {
    return fetchJson<EmailNotification[]>('/api/notifications');
  },

  async markNotificationRead(id?: string) {
    return fetchJson<{ success: boolean }>('/api/notifications/mark-read', {
      method: 'POST',
      body: JSON.stringify({ id }),
    });
  },

  // Audit Logs
  async getLogs() {
    return fetchJson<AuditLog[]>('/api/logs');
  },

  // Reset Data
  async resetDemoData() {
    return fetchJson<{ success: boolean; message: string }>('/api/reset-demo-data', {
      method: 'POST',
    });
  },
};
