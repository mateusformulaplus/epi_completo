import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { EmailNotification } from '../types';
import { api } from '../services/api';
import {
  AlertTriangle, XCircle, Mail, Bell, ArrowDownLeft,
  CheckCircle2, Clock, MapPin, X
} from 'lucide-react';

interface AlertCenterProps {
  onOpenMovementModal: (epiId: string, defaultType: 'entrada' | 'saida') => void;
}

export const AlertCenter: React.FC<AlertCenterProps> = ({ onOpenMovementModal }) => {
  const { epis, notifications, refreshData } = useAuth();
  const [activeTab, setActiveTab] = useState<'low' | 'out' | 'emails'>('low');
  const [selectedEmail, setSelectedEmail] = useState<EmailNotification | null>(null);

  const lowStockEpis = epis.filter((e) => e.status === 'low');
  const outOfStockEpis = epis.filter((e) => e.status === 'out_of_stock');

  const handleMarkAllRead = async () => {
    await api.markNotificationRead();
    await refreshData();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header Banner */}
      <div className="dash-banner fade-in">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900, color: '#fff', letterSpacing: '-0.02em', margin: '0 0 6px' }}>
              Central de Alertas & Notificações
            </h1>
            <p style={{ fontSize: 13, color: 'rgba(203,213,225,0.75)', margin: 0 }}>
              Monitore desabastecimentos, níveis mínimos e alertas automáticos disparados por e-mail.
            </p>
          </div>

          {notifications.some((n) => !n.read) && (
            <button onClick={handleMarkAllRead} className="btn btn-green btn-sm">
              <CheckCircle2 size={14} /> Marcar todas como lidas
            </button>
          )}
        </div>
      </div>

      {/* KPI Selection Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }} className="fade-in d-1">
        {/* Estoque Baixo */}
        <div
          onClick={() => setActiveTab('low')}
          className="card card-clickable"
          style={{
            padding: 20,
            borderLeft: `4px solid ${activeTab === 'low' ? '#D97706' : 'transparent'}`,
            background: activeTab === 'low' ? '#FFFBEB' : '#fff',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', color: '#92400E' }}>Estoque Baixo</span>
            <AlertTriangle size={18} style={{ color: '#D97706' }} />
          </div>
          <div style={{ fontSize: 30, fontWeight: 900, color: '#92400E', lineHeight: 1 }}>{lowStockEpis.length}</div>
          <p style={{ fontSize: 11, color: '#B45309', margin: '6px 0 0' }}>Itens abaixo da quantidade mínima</p>
        </div>

        {/* Sem Estoque */}
        <div
          onClick={() => setActiveTab('out')}
          className="card card-clickable"
          style={{
            padding: 20,
            borderLeft: `4px solid ${activeTab === 'out' ? '#DC2626' : 'transparent'}`,
            background: activeTab === 'out' ? '#FEF2F2' : '#fff',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', color: '#991B1B' }}>Sem Estoque</span>
            <XCircle size={18} style={{ color: '#DC2626' }} />
          </div>
          <div style={{ fontSize: 30, fontWeight: 900, color: '#991B1B', lineHeight: 1 }}>{outOfStockEpis.length}</div>
          <p style={{ fontSize: 11, color: '#B91C1C', margin: '6px 0 0' }}>Totalmente esgotados (0 un)</p>
        </div>

        {/* Notificações por E-mail */}
        <div
          onClick={() => setActiveTab('emails')}
          className="card card-clickable"
          style={{
            padding: 20,
            borderLeft: `4px solid ${activeTab === 'emails' ? 'var(--navy)' : 'transparent'}`,
            background: activeTab === 'emails' ? 'var(--navy-pale)' : '#fff',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', color: 'var(--navy)' }}>E-mails Disparados</span>
            <Mail size={18} style={{ color: 'var(--navy)' }} />
          </div>
          <div style={{ fontSize: 30, fontWeight: 900, color: 'var(--navy)', lineHeight: 1 }}>{notifications.length}</div>
          <p style={{ fontSize: 11, color: 'var(--text-3)', margin: '6px 0 0' }}>Alertas na caixa de envio</p>
        </div>
      </div>

      {/* Main Content View */}
      <div className="card fade-in d-2" style={{ padding: 20 }}>
        {/* Tab 1: Estoque Baixo */}
        {activeTab === 'low' && (
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 800, margin: '0 0 16px', color: '#92400E', display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={18} /> Equipamentos com Saldo Abaixo do Mínimo ({lowStockEpis.length})
            </h3>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Item / Código</th>
                    <th>Categoria</th>
                    <th>Saldo Atual</th>
                    <th>Mínimo Exigido</th>
                    <th>Localização</th>
                    <th style={{ textAlign: 'right' }}>Ação</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockEpis.map((epi) => (
                    <tr key={epi.id}>
                      <td>
                        <div style={{ fontWeight: 700, fontSize: 13 }}>{epi.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{epi.code}</div>
                      </td>
                      <td><span className="badge badge-navy">{epi.category}</span></td>
                      <td>
                        <span style={{ fontWeight: 800, color: '#D97706' }}>{epi.currentQty} {epi.unit}</span>
                      </td>
                      <td>
                        <span style={{ fontWeight: 600 }}>{epi.minQty} {epi.unit}</span>
                      </td>
                      <td>
                        <div style={{ fontSize: 12, color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <MapPin size={12} /> {epi.location}
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          onClick={() => onOpenMovementModal(epi.id, 'entrada')}
                          className="btn btn-green btn-sm"
                        >
                          <ArrowDownLeft size={13} /> Repor Estoque
                        </button>
                      </td>
                    </tr>
                  ))}
                  {lowStockEpis.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: 24, color: 'var(--text-3)' }}>
                        Nenhum equipamento em situação de estoque baixo!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Sem Estoque */}
        {activeTab === 'out' && (
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 800, margin: '0 0 16px', color: '#991B1B', display: 'flex', alignItems: 'center', gap: 8 }}>
              <XCircle size={18} /> Equipamentos Totalmente Esgotados ({outOfStockEpis.length})
            </h3>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Item / Código</th>
                    <th>Categoria</th>
                    <th>Estoque Mínimo</th>
                    <th>Fabricante</th>
                    <th>Localização</th>
                    <th style={{ textAlign: 'right' }}>Ação</th>
                  </tr>
                </thead>
                <tbody>
                  {outOfStockEpis.map((epi) => (
                    <tr key={epi.id}>
                      <td>
                        <div style={{ fontWeight: 700, fontSize: 13, color: '#991B1B' }}>{epi.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{epi.code}</div>
                      </td>
                      <td><span className="badge badge-navy">{epi.category}</span></td>
                      <td>
                        <span style={{ fontWeight: 700, color: 'var(--text-1)' }}>{epi.minQty} {epi.unit}</span>
                      </td>
                      <td>
                        <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{epi.manufacturer || 'Não informado'}</div>
                      </td>
                      <td>
                        <div style={{ fontSize: 12, color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <MapPin size={12} /> {epi.location}
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          onClick={() => onOpenMovementModal(epi.id, 'entrada')}
                          className="btn btn-danger btn-sm"
                        >
                          <ArrowDownLeft size={13} /> Entrada Urgente
                        </button>
                      </td>
                    </tr>
                  ))}
                  {outOfStockEpis.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: 24, color: 'var(--text-3)' }}>
                        Nenhum item com estoque zerado no momento!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: E-mails */}
        {activeTab === 'emails' && (
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 800, margin: '0 0 16px', color: 'var(--navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Mail size={18} /> Central de Disparos de E-mail ({notifications.length})
            </h3>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Data / Hora</th>
                    <th>Destinatário</th>
                    <th>Assunto</th>
                    <th>Tipo</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Ver E-mail</th>
                  </tr>
                </thead>
                <tbody>
                  {notifications.map((notif) => (
                    <tr key={notif.id}>
                      <td style={{ fontSize: 11, color: 'var(--text-3)', whiteSpace: 'nowrap' }}>
                        {new Date(notif.timestamp).toLocaleString('pt-BR')}
                      </td>
                      <td style={{ fontSize: 12, fontWeight: 600 }}>{notif.recipient}</td>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: 12, color: 'var(--text-1)' }}>{notif.subject}</div>
                      </td>
                      <td>
                        {notif.type === 'out_of_stock' ? (
                          <span className="badge badge-danger">Esgotado</span>
                        ) : notif.type === 'low_stock' ? (
                          <span className="badge badge-warning">Estoque Baixo</span>
                        ) : (
                          <span className="badge badge-navy">Senha / Geral</span>
                        )}
                      </td>
                      <td>
                        {notif.read ? (
                          <span className="badge badge-neutral">Lido</span>
                        ) : (
                          <span className="badge badge-green">Enviado</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          onClick={() => setSelectedEmail(notif)}
                          className="btn btn-outline btn-sm"
                        >
                          Visualizar E-mail
                        </button>
                      </td>
                    </tr>
                  ))}
                  {notifications.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: 24, color: 'var(--text-3)' }}>
                        Nenhum e-mail de alerta disparado ainda.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Modal Email Preview */}
      {selectedEmail && (
        <div className="modal-overlay">
          <div className="modal-box" style={{ maxWidth: 520 }}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Mail size={18} style={{ color: 'var(--navy)' }} />
                <h3 style={{ fontSize: 15, fontWeight: 800, margin: 0 }}>Conteúdo do E-mail Enviado</h3>
              </div>
              <button onClick={() => setSelectedEmail(null)} className="btn-ghost"><X size={18} /></button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontSize: 12, color: 'var(--text-3)' }}>
                <strong>Para:</strong> {selectedEmail.recipient}<br />
                <strong>Data:</strong> {new Date(selectedEmail.timestamp).toLocaleString('pt-BR')}
              </div>
              <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--navy)', borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
                {selectedEmail.subject}
              </div>
              <pre style={{
                background: 'var(--bg)',
                padding: 14,
                borderRadius: 10,
                fontSize: 12,
                fontFamily: 'Inter, sans-serif',
                whiteSpace: 'pre-wrap',
                margin: 0,
                color: 'var(--text-2)',
                lineHeight: 1.5,
              }}>
                {selectedEmail.body}
              </pre>
            </div>
            <div className="modal-footer">
              <button onClick={() => setSelectedEmail(null)} className="btn btn-primary">Fechar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
