import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, EPIItem, Movement, AuditLog, EmailNotification, UserRole, BusinessUnit } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  currentUser: User | null;
  isAuthenticated: boolean;
  role: UserRole | null;
  epis: EPIItem[];
  movements: Movement[];
  users: User[];
  notifications: EmailNotification[];
  auditLogs: AuditLog[];
  businessUnits: BusinessUnit[];
  loading: boolean;
  login: (email: string, password?: string) => Promise<boolean>;
  logout: () => void;
  refreshData: () => Promise<void>;
  resetDemoData: () => Promise<void>;
  // Permissions
  isAdmin: boolean;
  isOperador: boolean;
  isVisualizador: boolean;
  canManageUsers: boolean;
  canEditCatalog: boolean;
  canDeleteEPI: boolean;
  canRegisterMovements: boolean;
  canConfigMinStock: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [epis, setEpis] = useState<EPIItem[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [notifications, setNotifications] = useState<EmailNotification[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [businessUnits, setBusinessUnits] = useState<BusinessUnit[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Initial load & Restore session
  const refreshData = async () => {
    try {
      setLoading(true);
      const savedToken = localStorage.getItem('formulaepi_token');
      
      if (savedToken) {
        try {
          const meRes = await api.getMe();
          setCurrentUser(meRes.user);
        } catch (_) {
          // Token expirado ou inválido
          localStorage.removeItem('formulaepi_token');
          localStorage.removeItem('formulaepi_user');
          setCurrentUser(null);
        }
      }

      const [episData, movementsData, usersData, notifsData, logsData, businessUnitsData] = await Promise.all([
        api.getEPIs(),
        api.getMovements(),
        api.getUsers(),
        api.getNotifications(),
        api.getLogs(),
        api.getBusinessUnits(),
      ]);

      setEpis(episData);
      setMovements(movementsData);
      setUsers(usersData);
      setNotifications(notifsData);
      setAuditLogs(logsData);
      setBusinessUnits(businessUnitsData);
    } catch (err) {
      console.error('Erro ao carregar dados do sistema:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const login = async (email: string, password?: string) => {
    try {
      const res = await api.login(email, password);
      localStorage.setItem('formulaepi_token', res.token);
      localStorage.setItem('formulaepi_user', JSON.stringify(res.user));
      setCurrentUser(res.user);
      await refreshData();
      return true;
    } catch (err) {
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('formulaepi_token');
    localStorage.removeItem('formulaepi_user');
    setCurrentUser(null);
  };

  const resetDemoData = async () => {
    await api.resetDemoData();
    await refreshData();
  };

  // Role Permissions Logic
  const role = currentUser?.role || null;
  const isAdmin = role === 'admin';
  const isOperador = role === 'operador';
  const isVisualizador = role === 'visualizador';

  const canManageUsers = isAdmin;
  const canEditCatalog = isAdmin;
  const canDeleteEPI = isAdmin;
  const canConfigMinStock = isAdmin;
  const canRegisterMovements = isAdmin || isOperador;

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        role,
        epis,
        movements,
        users,
        notifications,
        auditLogs,
        businessUnits,
        loading,
        login,
        logout,
        refreshData,
        resetDemoData,
        isAdmin,
        isOperador,
        isVisualizador,
        canManageUsers,
        canEditCatalog,
        canDeleteEPI,
        canRegisterMovements,
        canConfigMinStock,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider');
  }
  return context;
};
