export type UserRole = 'admin' | 'operador' | 'visualizador';

export type BusinessUnitType = 'matriz' | 'filial';

export interface BusinessUnit {
  id: string;
  name: string;
  type: BusinessUnitType;
  code: string;
  address?: string;
  active: boolean;
  createdAt?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  status: 'active' | 'inactive';
  createdAt: string;
  lastLogin?: string;
  department?: string;
  businessUnitId?: string;
  businessUnitName?: string;
  businessUnitType?: BusinessUnitType;
}

export type EPICategory =
  | 'Proteção Respiratória'
  | 'Proteção das Mãos'
  | 'Proteção Ocular'
  | 'Vestuário'
  | 'Proteção da Cabeça'
  | 'Proteção dos Pés'
  | 'Proteção Auditiva'
  | 'Acessórios e Outros';

export type EPIStatus = 'normal' | 'low' | 'out_of_stock';

export interface EPIItem {
  id: string;
  code: string;
  name: string;
  category: EPICategory;
  unit: string;
  currentQty: number;
  minQty: number;
  location: string;
  manufacturer?: string;
  notes?: string;
  updatedAt: string;
  status: EPIStatus;
  businessUnitId?: string;
  businessUnitName?: string;
  businessUnitType?: BusinessUnitType;
}

export interface FormulaRetiradaItem {
  id: string;
  name: string;
  manufacturer?: string;
  currentQty: number;
  unit: string;
  notes?: string;
  location: string;
  updatedAt: string;
}

export interface FormulaMovementItem {
  id: string;
  formulaId: string;
  formulaName: string;
  type: MovementType;
  quantity: number;
  responsibleId?: string;
  responsibleName: string;
  reason?: string;
  recipient?: string;
  notes?: string;
  date: string;
}

export type MovementType = 'entrada' | 'saida';

export interface Movement {
  id: string;
  epiId: string;
  epiCode: string;
  epiName: string;
  type: MovementType;
  quantity: number;
  responsibleId: string;
  responsibleName: string;
  reason: string;
  recipient?: string;
  date: string;
  notes?: string;
  businessUnitId?: string;
  businessUnitName?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  details: string;
  ip?: string;
}

export interface EmailNotification {
  id: string;
  timestamp: string;
  recipient: string;
  subject: string;
  body: string;
  type: 'low_stock' | 'out_of_stock' | 'password_reset';
  read: boolean;
  epiName?: string;
  currentQty?: number;
  minQty?: number;
}

export interface DashboardStats {
  totalProducts: number;
  totalItemsInStock: number;
  lowStockCount: number;
  outOfStockCount: number;
  recentMovementsCount: number;
}
