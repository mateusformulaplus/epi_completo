import React from 'react';
import { useAuth } from '../context/AuthContext';
import { FormulaEpiLogo } from './FormulaEpiLogo';
import { Bell, LogOut, UserCheck, Shield, Layers, Menu, Database } from 'lucide-react';

interface NavbarProps {
  onOpenProfile: () => void;
  onOpenLogin: () => void;
  onOpenNotifications: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenProfile, onOpenLogin, onOpenNotifications, setActiveTab, onToggleSidebar,
}) => {
  const { currentUser, logout, notifications, role, epis } = useAuth();

  const unread       = notifications.filter((n) => !n.read).length;
  const lowCount     = epis.filter((e) => e.status === 'low').length;
  const outCount     = epis.filter((e) => e.status === 'out_of_stock').length;
  const totalBadge   = unread + lowCount + outCount;
  const avatarLetter = currentUser?.name?.charAt(0)?.toUpperCase() ?? '?';

  const roleBadge = {
    admin: { label: 'Admin', icon: <Shield size={10} />, color: 'var(--navy)', bg: 'var(--navy-pale)', border: 'rgba(15,44,89,0.2)' },
    operador: { label: 'Operador', icon: <UserCheck size={10} />, color: '#065f46', bg: 'var(--green-pale)', border: 'rgba(5,150,105,0.2)' },
    visualizador: { label: 'Visualizador', icon: <Layers size={10} />, color: '#374151', bg: '#F1F5F9', border: '#E2E8F0' },
  }[role ?? ''];

  return (
    <header className="navbar">
      {/* ── Left ──────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Mobile menu button */}
        <button
          id="sidebar-toggle-btn"
          onClick={onToggleSidebar}
          className="show-mobile btn-ghost"
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, borderRadius: 8, display: 'flex', alignItems: 'center', color: 'var(--text-3)' }}
        >
          <Menu size={21} />
        </button>

        {/* Logo */}
        <div style={{ cursor: 'pointer' }} onClick={() => setActiveTab('dashboard')}>
          <FormulaEpiLogo size="md" variant="full" />
        </div>

        {/* DB pill — desktop only */}
        {/* <div className="hide-mobile" style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '4px 12px', borderRadius: 99,
          background: 'var(--green-pale)',
          border: '1px solid rgba(5,150,105,0.22)',
          fontSize: 11, fontWeight: 600, color: '#065f46',
        }}>
          <Database size={11} />
          PostgreSQL · Supabase
          <span className="dot dot-green dot-pulse" />
        </div> */}
      </div>

      {/* ── Right ─────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>

        {/* Bell */}
        {/* <button
          id="notifications-btn"
          onClick={onOpenNotifications}
          title="Alertas e Notificações"
          style={{
            position: 'relative', background: 'none', border: 'none',
            cursor: 'pointer', padding: 8, borderRadius: 10,
            color: 'var(--text-2)', display: 'flex', alignItems: 'center',
            transition: 'background var(--t-fast)',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'none')}
        >
          <Bell size={20} style={{ color: 'var(--navy)' }} />
          {totalBadge > 0 && (
            <span style={{
              position: 'absolute', top: 3, right: 3,
              minWidth: 17, height: 17,
              background: 'var(--danger)', color: '#fff',
              borderRadius: 99, fontSize: 9, fontWeight: 800,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: '0 4px', border: '2px solid #fff',
              animation: 'pulse-soft 2s infinite',
            }}>
              {totalBadge > 9 ? '9+' : totalBadge}
            </span>
          )}
        </button> */}

        <div className="divider" />

        {/* User info / login */}
        {currentUser ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <button
              id="user-profile-btn"
              onClick={onOpenProfile}
              style={{
                display: 'flex', alignItems: 'center', gap: 9,
                padding: '5px 10px 5px 5px',
                background: 'none', border: 'none', cursor: 'pointer',
                borderRadius: 10, transition: 'background var(--t-fast)',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'none')}
            >
              {/* Avatar */}
              <div style={{
                width: 34, height: 34, borderRadius: 10, flexShrink: 0,
                background: 'linear-gradient(135deg, var(--navy-dark), var(--navy-light))',
                color: '#fff', fontWeight: 800, fontSize: 14,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(15,44,89,0.28)',
              }}>
                {avatarLetter}
              </div>

              {/* Name + badge */}
              <div className="hide-mobile" style={{ textAlign: 'left' }}>
                <div style={{
                  fontSize: 12, fontWeight: 700, color: 'var(--text-1)',
                  maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  lineHeight: 1.3,
                }}>
                  {currentUser.name.split('(')[0].trim()}
                </div>
                {roleBadge && (
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 3,
                    marginTop: 2, padding: '1px 7px', borderRadius: 99,
                    fontSize: 10, fontWeight: 700,
                    color: roleBadge.color,
                    background: roleBadge.bg,
                    border: `1px solid ${roleBadge.border}`,
                  }}>
                    {roleBadge.icon} {roleBadge.label}
                  </span>
                )}
              </div>
            </button>

            <button
              id="logout-btn"
              onClick={logout}
              title="Sair"
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                padding: 7, borderRadius: 8, display: 'flex', alignItems: 'center',
                color: 'var(--text-4)', transition: 'all var(--t-fast)',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = '#FEE2E2'; e.currentTarget.style.color = '#DC2626'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = 'var(--text-4)'; }}
            >
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <button
            id="open-login-btn"
            onClick={onOpenLogin}
            className="btn btn-green btn-sm"
          >
            Entrar
          </button>
        )}
      </div>
    </header>
  );
};
