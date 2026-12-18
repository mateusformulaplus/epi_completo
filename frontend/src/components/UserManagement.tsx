import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { User, UserRole } from '../types';
import { api } from '../services/api';
import {
  Users, Plus, Edit2, Trash2, Shield, UserCheck,
  Layers, CheckCircle2, XCircle, X
} from 'lucide-react';

export const UserManagement: React.FC = () => {
  const { users, refreshData, isAdmin, businessUnits } = useAuth();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'operador' as UserRole,
    department: 'Almoxarifado',
    businessUnitId: '',
    status: 'active' as 'active' | 'inactive',
  });

  if (!isAdmin) {
    return (
      <div className="card fade-in" style={{ padding: 40, textAlign: 'center' }}>
        <Shield size={40} style={{ color: 'var(--navy)', margin: '0 auto 12px' }} />
        <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-1)', margin: '0 0 6px' }}>Acesso Restrito ao Administrador</h3>
        <p style={{ fontSize: 13, color: 'var(--text-3)', margin: 0 }}>
          Permissão exclusiva de perfil Administrador para gestão de contas e acessos.
        </p>
      </div>
    );
  }

  const handleOpenAdd = () => {
    setEditingUser(null);
    setFormData({
      name: '',
      email: '',
      role: 'operador',
      department: 'Almoxarifado',
      businessUnitId: '',
      status: 'active',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (u: User) => {
    setEditingUser(u);
    setFormData({
      name: u.name,
      email: u.email,
      role: u.role,
      department: u.department || 'Operacional',
      businessUnitId: u.businessUnitId || '',
      status: u.status,
    });
    setIsModalOpen(true);
  };

  // Avoid background scroll when modal is open
  React.useEffect(() => {
    if (isModalOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = prev; };
    }
    return;
  }, [isModalOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await api.updateUser(editingUser.id, formData);
      } else {
        await api.createUser(formData);
      }
      setIsModalOpen(false);
      setEditingUser(null);
      await refreshData();
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleToggleStatus = async (u: User) => {
    try {
      const newStatus = u.status === 'active' ? 'inactive' : 'active';
      await api.updateUser(u.id, { status: newStatus });
      await refreshData();
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este usuário do sistema?')) {
      try {
        await api.deleteUser(id);
        await refreshData();
      } catch (err) {
        alert((err as Error).message);
      }
    }
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return <span className="badge badge-navy"><Shield size={10} /> Administrador</span>;
      case 'operador':
        return <span className="badge badge-green"><UserCheck size={10} /> Operador</span>;
      default:
        return <span className="badge badge-neutral"><Layers size={10} /> Visualizador</span>;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header Banner */}
      <div className="dash-banner fade-in">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900, color: '#fff', letterSpacing: '-0.02em', margin: '0 0 6px' }}>
              Gestão de Usuários & Permissões RBAC
            </h1>
            <p style={{ fontSize: 13, color: 'rgba(203,213,225,0.75)', margin: 0 }}>
              Cadastre novos operadores, configure papéis de acesso e gerencie o status das contas ativas.
            </p>
          </div>

          <button onClick={handleOpenAdd} className="btn btn-green btn-lg">
            <Plus size={16} /> Novo Usuário
          </button>
        </div>
      </div>

      {/* Users Table Container */}
      <div className="card fade-in d-1">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Usuário / Nome</th>
                <th>E-mail</th>
                <th>Setor / Departamento</th>
                <th>Perfil de Acesso</th>
                <th>Status</th>
                <th>Último Acesso</th>
                <th style={{ textAlign: 'right' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--text-1)' }}>{u.name}</div>
                  </td>
                  <td>
                    <div style={{ fontSize: 12, color: 'var(--navy)', fontWeight: 500 }}>{u.email}</div>
                  </td>
                  <td>
                    <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{u.department || 'Operacional'}</div>
                    <div style={{ fontSize: 11, color: 'var(--navy)', marginTop: 2 }}>{u.businessUnitName || 'Sem unidade'}</div>
                  </td>
                  <td>{getRoleBadge(u.role)}</td>
                  <td>
                    {u.status === 'active' ? (
                      <span className="badge badge-green"><CheckCircle2 size={10} /> Ativo</span>
                    ) : (
                      <span className="badge badge-danger"><XCircle size={10} /> Inativo</span>
                    )}
                  </td>
                  <td style={{ fontSize: 11, color: 'var(--text-3)', whiteSpace: 'nowrap' }}>
                    {u.lastLogin ? new Date(u.lastLogin).toLocaleString('pt-BR') : 'Nunca acessou'}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
                      <button
                        title="Ativar/Desativar Conta"
                        onClick={() => handleToggleStatus(u)}
                        className="btn btn-outline btn-sm"
                      >
                        {u.status === 'active' ? 'Bloquear' : 'Ativar'}
                      </button>
                      <button title="Editar Usuário" onClick={() => handleOpenEdit(u)} className="btn btn-ghost btn-sm">
                        <Edit2 size={15} style={{ color: 'var(--navy)', pointerEvents: 'none' }} />
                      </button>
                      <button title="Excluir Usuário" onClick={() => handleDeleteUser(u.id)} className="btn btn-ghost btn-sm">
                        <Trash2 size={15} style={{ color: 'var(--danger)', pointerEvents: 'none' }} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && createPortal(
        <div className="modal-overlay">
          <div className="modal-box" style={{ width: '92%', maxWidth: '500px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>
                {editingUser ? 'Editar Usuário' : 'Cadastrar Novo Usuário'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="btn-ghost" style={{ padding: 4 }}>
                <X size={18} style={{ pointerEvents: 'none' }} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label className="label">Nome Completo</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input"
                    placeholder="Ex: Mariana Costa"
                  />
                </div>

                <div>
                  <label className="label">E-mail Corporativo</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="input"
                    placeholder="exemplo@epi.com"
                  />
                </div>

                <div className="grid-2" style={{ gap: 12 }}>
                  <div>
                    <label className="label">Perfil de Acesso (RBAC)</label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                      className="input select"
                    >
                      <option value="admin">Administrador (Acesso Total)</option>
                      <option value="operador">Operador (Lançamentos e EPIs)</option>
                      <option value="visualizador">Visualizador (Apenas Leitura)</option>
                    </select>
                  </div>

                  <div>
                    <label className="label">Setor / Departamento</label>
                    <input
                      type="text"
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="input"
                      placeholder="Ex: Almoxarifado Principal"
                    />
                  </div>
                </div>

                <div>
                  <label className="label">Unidade / Filial</label>
                  <select
                    value={formData.businessUnitId}
                    onChange={(e) => setFormData({ ...formData, businessUnitId: e.target.value })}
                    className="input select"
                  >
                    <option value="">Sem unidade específica</option>
                    {businessUnits && businessUnits.map((unit) => (
                      <option key={unit.id} value={unit.id}>{unit.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label">Status da Conta</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as 'active' | 'inactive' })}
                    className="input select"
                  >
                    <option value="active">Ativo (Pode Acessar)</option>
                    <option value="inactive">Inativo (Acesso Bloqueado)</option>
                  </select>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-outline">
                  Cancelar
                </button>
                <button type="submit" className="btn btn-green">
                  {editingUser ? 'Salvar Alterações' : 'Criar Usuário'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
