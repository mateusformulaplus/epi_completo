import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { EPICatalog } from './components/EPICatalog';
import { FormulaRetiradas } from './components/FormulaRetiradas';
import { FormulaDashboard } from './components/FormulaDashboard';
import { FormulaMovements } from './components/FormulaMovements';
import { Movements } from './components/Movements';
import { AlertCenter } from './components/AlertCenter';
import { AuditLogs } from './components/AuditLogs';
import { Reports } from './components/Reports';
import { UserManagement } from './components/UserManagement';
import { LoginModal } from './components/LoginModal';
import { ProfileModal } from './components/ProfileModal';
import { NotificationDrawer } from './components/NotificationDrawer';
import { LoginPage } from './components/LoginPage';
import { Database, Server, Layers } from 'lucide-react';

function LoadingScreen() {
  return (
    <div style={{
      minHeight: '100vh', width: '100%',
      background: 'linear-gradient(135deg, var(--navy-dark) 0%, var(--navy) 55%, var(--navy-mid) 100%)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 24,
    }}>
      {/* Spinner rings */}
      <div style={{ position: 'relative', width: 72, height: 72 }}>
        <div style={{
          position: 'absolute', inset: 0,
          border: '2px solid rgba(52,211,153,0.25)',
          borderRadius: '50%',
          animation: 'spin-base 3s linear infinite',
        }} />
        <div style={{
          position: 'absolute', inset: 8,
          border: '3px solid transparent',
          borderTopColor: 'var(--green)',
          borderRadius: '50%',
          animation: 'spin-base 0.9s linear infinite',
        }} />
        <div style={{
          position: 'absolute', inset: 20,
          background: 'rgba(5,150,105,0.15)',
          borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Database size={16} style={{ color: 'var(--green-light)' }} />
        </div>
      </div>

      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: 22, fontWeight: 900, color: '#fff', letterSpacing: '-0.03em', margin: '0 0 6px' }}>
          FORMULA <span style={{ color: 'var(--green-light)' }}>EPI</span>
        </h1>
        <p style={{ fontSize: 13, color: 'rgba(203,213,225,0.65)', margin: 0 }}>
          Carregando dados do sistema...
        </p>
      </div>

      {/* <div style={{
        display: 'flex', gap: 20, padding: '10px 20px',
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.09)',
        borderRadius: 'var(--r-xl)',
      }}>
        {[
          { icon: Server, label: 'Node.js + Express' },
          { icon: Database, label: 'Supabase PostgreSQL' },
          { icon: Layers, label: 'Prisma ORM' },
        ].map(({ icon: Icon, label }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'rgba(203,213,225,0.55)' }}>
            <Icon size={12} style={{ color: 'var(--green-light)' }} />
            {label}
          </div>
        ))}
      </div> */}
    </div>
  );
}

function MainApp() {
  const { loading, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotifDrawerOpen, setIsNotifDrawerOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [movementInitialEpiId, setMovementInitialEpiId] = useState<string | undefined>(undefined);
  const [movementInitialType, setMovementInitialType] = useState<'entrada' | 'saida'>('entrada');

  const handleOpenMovement = (epiId?: string, defaultType: 'entrada' | 'saida' = 'entrada') => {
    setMovementInitialEpiId(epiId);
    setMovementInitialType(defaultType);
    setActiveTab('movements');
  };

  if (loading) return <LoadingScreen />;
  if (!isAuthenticated) return <LoginPage />;

  return (
    <div className="app-shell">
      {/* ── Navbar ─────────────────────────────── */}
      <Navbar
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenLogin={() => setIsLoginOpen(true)}
        onOpenNotifications={() => setIsNotifDrawerOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onToggleSidebar={() => setIsSidebarOpen(true)}
      />

      {/* ── Body ───────────────────────────────── */}
      <div className="app-body">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={(t) => { setActiveTab(t); setIsSidebarOpen(false); }}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        <main className="app-main">
          <div key={activeTab} className="fade-in">
            {activeTab === 'dashboard' && (
              <Dashboard
                setActiveTab={setActiveTab}
                onOpenQuickEntry={(epiId) => handleOpenMovement(epiId, 'entrada')}
              />
            )}
            {activeTab === 'epis' && (
              <EPICatalog onOpenMovementModal={(epiId, type) => handleOpenMovement(epiId, type)} />
            )}
            {activeTab === 'formulas-retiradas' && <FormulaRetiradas />}
            {activeTab === 'formula-dashboard' && <FormulaDashboard setActiveTab={setActiveTab} />}
            {activeTab === 'formula-movements' && <FormulaMovements view="register" />}
            {activeTab === 'formula-history' && <FormulaMovements view="history" />}
            {activeTab === 'formula-audit' && <AuditLogs formulaOnly />}
            {activeTab === 'formula-reports' && <Reports domain="formula" />}
            {activeTab === 'movements' && (
              <Movements initialEpiId={movementInitialEpiId} initialType={movementInitialType} />
            )}
            {activeTab === 'alerts' && (
              <AlertCenter onOpenMovementModal={(epiId, type) => handleOpenMovement(epiId, type)} />
            )}
            {activeTab === 'audit'   && <AuditLogs />}
            {activeTab === 'reports' && <Reports />}
            {activeTab === 'users'   && <UserManagement />}
          </div>
        </main>
      </div>

 

      {/* ── Modals ─────────────────────────────── */}
      <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />
      <ProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
      <NotificationDrawer
        isOpen={isNotifDrawerOpen}
        onClose={() => setIsNotifDrawerOpen(false)}
        setActiveTab={setActiveTab}
      />

      {/* Mobile sidebar backdrop */}
      {isSidebarOpen && (
        <div
          className="show-mobile"
          onClick={() => setIsSidebarOpen(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 40,
            background: 'rgba(9,30,64,0.5)',
            backdropFilter: 'blur(4px)',
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
