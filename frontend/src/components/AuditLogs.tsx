import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { History, Search, Shield, User, Clock, CheckCircle2 } from 'lucide-react';

export const AuditLogs: React.FC<{ formulaOnly?: boolean }> = ({ formulaOnly = false }) => {
  const { auditLogs } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');

  const filteredLogs = auditLogs.filter((log) => {
    const logText = `${log.action} ${log.details}`.toLowerCase();
    const isFormulaLog = logText.includes('fórmula') || logText.includes('matéria-prima');
    const matchesSearch =
      log.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole = roleFilter === 'all' || log.userRole === roleFilter;
    return matchesSearch && matchesRole && (!formulaOnly || isFormulaLog);
  });

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return <span className="badge badge-navy">Admin</span>;
      case 'operador':
        return <span className="badge badge-green">Operador</span>;
      default:
        return <span className="badge badge-neutral">Visualizador</span>;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header Banner */}
      <div className="dash-banner fade-in">
        <h1 style={{ fontSize: 22, fontWeight: 900, color: '#fff', letterSpacing: '-0.02em', margin: '0 0 6px' }}>
          {formulaOnly ? 'Auditoria de Matérias-primas' : 'Trilha de Auditoria & Logs do Sistema'}
        </h1>
        <p style={{ fontSize: 13, color: 'rgba(203,213,225,0.75)', margin: 0 }}>
          {formulaOnly ? 'Registro de cadastros, alterações e movimentações de matérias-primas.' : 'Registro imutável de segurança com histórico temporal de ações executadas pelos usuários.'}
        </p>
      </div>

      {/* Filter Bar */}
      <div className="card fade-in d-1" style={{ padding: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
            <input
              type="text"
              placeholder="Pesquisar por usuário, ação ou detalhes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input"
              style={{ paddingLeft: 38 }}
            />
          </div>

          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="input select">
            <option value="all">Todos os Perfis de Acesso</option>
            <option value="admin">Administrador</option>
            <option value="operador">Operador</option>
            <option value="visualizador">Visualizador</option>
          </select>
        </div>
      </div>

      {/* Logs Table Container */}
      <div className="card fade-in d-2">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Data e Hora</th>
                <th>Usuário</th>
                <th>Perfil</th>
                <th>Ação Executada</th>
                <th>Detalhes do Evento</th>
                <th>IP de Origem</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log) => (
                <tr key={log.id}>
                  <td style={{ fontSize: 11, color: 'var(--text-3)', whiteSpace: 'nowrap', fontFamily: 'monospace' }}>
                    {new Date(log.timestamp).toLocaleString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </td>
                  <td>
                    <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--text-1)' }}>{log.userName}</div>
                  </td>
                  <td>{getRoleBadge(log.userRole)}</td>
                  <td>
                    <span style={{ fontWeight: 700, color: 'var(--navy)', fontSize: 12 }}>{log.action}</span>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-2)', maxWidth: 320 }}>
                    {log.details}
                  </td>
                  <td style={{ fontSize: 11, color: 'var(--text-3)', fontFamily: 'monospace' }}>
                    {log.ip || '127.0.0.1'}
                  </td>
                </tr>
              ))}

              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--text-3)' }}>
                    Nenhum evento registrado com os filtros informados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
