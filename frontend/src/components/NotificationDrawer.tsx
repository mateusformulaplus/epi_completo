import React from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Bell, Mail, AlertTriangle, XCircle, ChevronRight, X } from 'lucide-react';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  setActiveTab: (tab: string) => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  isOpen,
  onClose,
  setActiveTab,
}) => {
  const { notifications, epis, refreshData } = useAuth();

  if (!isOpen) return null;

  const lowStockEpis = epis.filter((e) => e.status === 'low');
  const outOfStockEpis = epis.filter((e) => e.status === 'out_of_stock');

  const handleMarkAllRead = async () => {
    await api.markNotificationRead();
    await refreshData();
  };

  const handleGoAlerts = () => {
    setActiveTab('alerts');
    onClose();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        display: 'flex',
        justifyContent: 'flex-end',
        background: 'rgba(9, 30, 64, 0.45)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 400,
          height: '100%',
          background: '#ffffff',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 20,
          boxShadow: 'var(--shadow-xl)',
          overflowY: 'auto',
          borderLeft: '1px solid var(--border)',
          animation: 'slideInRight 250ms ease both',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Drawer Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--navy-pale)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Bell size={18} style={{ color: 'var(--navy)' }} />
              </div>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 800, margin: 0, color: 'var(--text-1)' }}>Notificações & Alertas</h3>
                <p style={{ fontSize: 11, color: 'var(--text-3)', margin: 0 }}>Monitoramento em tempo real</p>
              </div>
            </div>

            <button onClick={onClose} className="btn-ghost" style={{ padding: 4 }}><X size={18} /></button>
          </div>

          {/* Quick Metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div style={{ padding: 12, borderRadius: 12, background: '#FEF2F2', border: '1px solid rgba(220, 38, 38, 0.2)' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#991B1B', display: 'flex', alignItems: 'center', gap: 4 }}>
                <XCircle size={12} /> Esgotados
              </div>
              <div style={{ fontSize: 18, fontWeight: 900, color: '#991B1B', marginTop: 4 }}>{outOfStockEpis.length} itens</div>
            </div>

            <div style={{ padding: 12, borderRadius: 12, background: '#FFFBEB', border: '1px solid rgba(217, 119, 6, 0.2)' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#92400E', display: 'flex', alignItems: 'center', gap: 4 }}>
                <AlertTriangle size={12} /> Estoque Baixo
              </div>
              <div style={{ fontSize: 18, fontWeight: 900, color: '#92400E', marginTop: 4 }}>{lowStockEpis.length} itens</div>
            </div>
          </div>

          {/* List Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4 }}>
            <span style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-2)' }}>
              E-mails de Alerta Recentes
            </span>
            <button onClick={handleMarkAllRead} style={{ background: 'none', border: 'none', color: 'var(--green-dark)', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
              Marcar como Lidos
            </button>
          </div>

          {/* Notifications List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {notifications.slice(0, 6).map((notif) => (
              <div
                key={notif.id}
                style={{
                  padding: 12,
                  borderRadius: 12,
                  fontSize: 12,
                  background: !notif.read ? 'var(--green-pale)' : 'var(--bg)',
                  border: `1px solid ${!notif.read ? 'rgba(5, 150, 105, 0.25)' : 'var(--border)'}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 700, color: 'var(--text-1)', maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {notif.subject}
                  </span>
                  <span style={{ fontSize: 10, color: 'var(--text-3)' }}>
                    {new Date(notif.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {notif.recipient}
                </div>
              </div>
            ))}

            {notifications.length === 0 && (
              <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-3)', fontSize: 12 }}>
                Nenhuma notificação registrada.
              </div>
            )}
          </div>
        </div>

        {/* Drawer Footer */}
        <div style={{ paddingTop: 16, borderTop: '1px solid var(--border)' }}>
          <button onClick={handleGoAlerts} className="btn btn-primary" style={{ width: '100%' }}>
            Ir para Central de Alertas Completa <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};
