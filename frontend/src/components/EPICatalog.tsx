import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { EPIItem, EPICategory, EPIStatus } from '../types';
import { api } from '../services/api';
import {
  Package, Search, Filter, Plus, Edit2, Trash2, Sliders,
  ArrowDownLeft, ArrowUpRight, AlertTriangle, XCircle, CheckCircle2,
  MapPin, Building2, ChevronLeft, ChevronRight, X
} from 'lucide-react';

interface EPICatalogProps {
  onOpenMovementModal: (epiId: string, defaultType: 'entrada' | 'saida') => void;
}

const CATEGORIES: EPICategory[] = [
  'Proteção Respiratória',
  'Proteção das Mãos',
  'Proteção Ocular',
  'Vestuário',
  'Proteção da Cabeça',
  'Proteção dos Pés',
  'Proteção Auditiva',
  'Acessórios e Outros',
];

export const EPICatalog: React.FC<EPICatalogProps> = ({ onOpenMovementModal }) => {
  const { epis, refreshData, canEditCatalog, canDeleteEPI, canConfigMinStock, currentUser, role, businessUnits } = useAuth();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingEpi, setEditingEpi] = useState<EPIItem | null>(null);
  const [deletingEpi, setDeletingEpi] = useState<EPIItem | null>(null);
  const [minStockEpi, setMinStockEpi] = useState<EPIItem | null>(null);

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    category: 'Proteção das Mãos' as EPICategory,
    unit: 'Par',
    currentQty: 0,
    minQty: 10,
    location: '',
    manufacturer: '',
    notes: '',
    businessUnitId: 'bu-matriz',
  });

  const handleOpenEdit = (epi: EPIItem) => {
    setEditingEpi(epi);
    setFormData({
      code: epi.code,
      name: epi.name,
      category: epi.category,
      unit: epi.unit,
      currentQty: epi.currentQty,
      minQty: epi.minQty,
      location: epi.location,
      manufacturer: epi.manufacturer || '',
      notes: epi.notes || '',
      businessUnitId: epi.businessUnitId || '',
    });
  };

  const handleOpenAdd = () => {
    setEditingEpi(null);
    setFormData({
      code: `EPI-${(epis.length + 1).toString().padStart(3, '0')}`,
      name: '',
      category: 'Proteção das Mãos',
      unit: 'Unidade',
      currentQty: 10,
      minQty: 5,
      location: 'Armazém Central',
      manufacturer: '',
      notes: '',
      businessUnitId: 'bu-matriz',
    });
    setIsAddModalOpen(true);
  };

  const handleSubmitSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingEpi) {
        await api.updateEPI(editingEpi.id, {
          ...formData,
          userId: currentUser?.id,
          userName: currentUser?.name,
          userRole: role || undefined,
        });
      } else {
        await api.createEPI({
          ...formData,
          userId: currentUser?.id,
          userName: currentUser?.name,
          userRole: role || undefined,
        });
      }
      setIsAddModalOpen(false);
      setEditingEpi(null);
      await refreshData();
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleDelete = async () => {
    if (!deletingEpi || !currentUser) return;
    try {
      await api.deleteEPI(deletingEpi.id, currentUser.id, currentUser.name, role || 'admin');
      setDeletingEpi(null);
      await refreshData();
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleSaveMinStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!minStockEpi) return;
    try {
      await api.updateEPI(minStockEpi.id, {
        minQty: formData.minQty,
        userId: currentUser?.id,
        userName: currentUser?.name,
        userRole: role || undefined,
      });
      setMinStockEpi(null);
      await refreshData();
    } catch (err) {
      alert((err as Error).message);
    }
  };

  // Filtering
  const filtered = epis.filter((epi) => {
    const matchesSearch =
      epi.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      epi.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (epi.manufacturer && epi.manufacturer.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = selectedCategory === 'all' || epi.category === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || epi.status === selectedStatus;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  const currentItems = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const getStatusBadge = (status: EPIStatus) => {
    switch (status) {
      case 'normal':
        return <span className="badge badge-green"><CheckCircle2 size={11} /> Normal</span>;
      case 'low':
        return <span className="badge badge-warning"><AlertTriangle size={11} /> Baixo</span>;
      case 'out_of_stock':
        return <span className="badge badge-danger"><XCircle size={11} /> Esgotado</span>;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header Banner */}
      <div className="dash-banner fade-in">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900, color: '#fff', letterSpacing: '-0.02em', margin: '0 0 6px' }}>
              Estoque & Catálogo de EPIs
            </h1>
            <p style={{ fontSize: 13, color: 'rgba(203,213,225,0.75)', margin: 0 }}>
              Gerencie cadastros, estoques mínimos, localização e dados de fabricante em tempo real.
            </p>
          </div>

          {canEditCatalog && (
            <button id="add-epi-btn" onClick={handleOpenAdd} className="btn btn-green btn-lg">
              <Plus size={16} /> Cadastrar Novo EPI
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="card fade-in d-1" style={{ padding: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          {/* Search */}
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
            <input
              type="text"
              placeholder="Buscar por nome, código..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input"
              style={{ paddingLeft: 38 }}
            />
          </div>

          {/* Category */}
          <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="input select">
            <option value="all">Todas as Categorias</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {/* Status */}
          <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)} className="input select">
            <option value="all">Todos os Status</option>
            <option value="normal">Estoque Normal</option>
            <option value="low">Estoque Baixo</option>
            <option value="out_of_stock">Sem Estoque</option>
          </select>
        </div>
      </div>

      {/* Table Container */}
      <div className="card fade-in d-2">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Código & Item</th>
                <th>Categoria</th>
                <th>Estoque Atual</th>
                <th>Estoque Mínimo</th>
                <th>Localização</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.map((epi) => (
                <tr key={epi.id}>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--text-1)' }}>{epi.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{epi.code} {epi.manufacturer && `• ${epi.manufacturer}`}</div>
                  </td>
                  <td>
                    <span className="badge badge-navy">{epi.category}</span>
                  </td>
                  <td>
                    <div style={{ fontWeight: 800, fontSize: 14, color: epi.currentQty <= 0 ? 'var(--danger)' : 'var(--navy)' }}>
                      {epi.currentQty} <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-3)' }}>{epi.unit}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-2)' }}>
                      {epi.minQty} {epi.unit}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: 12, color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <MapPin size={12} /> {epi.location}
                    </div>
                  </td>
                  <td>{getStatusBadge(epi.status)}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
                      {/* Movement */}
                      <button
                        title="Entrada/Saída Rápida"
                        onClick={() => onOpenMovementModal(epi.id, 'saida')}
                        className="btn btn-ghost btn-sm"
                      >
                        <ArrowDownLeft size={15} style={{ color: 'var(--green)', pointerEvents: 'none' }} />
                      </button>

                      {/* Edit */}
                      {canEditCatalog && (
                        <button title="Editar Item" onClick={() => handleOpenEdit(epi)} className="btn btn-ghost btn-sm">
                          <Edit2 size={15} style={{ color: 'var(--navy)', pointerEvents: 'none' }} />
                        </button>
                      )}

                      {/* Delete */}
                      {canDeleteEPI && (
                        <button title="Excluir EPI" onClick={() => setDeletingEpi(epi)} className="btn btn-ghost btn-sm">
                          <Trash2 size={15} style={{ color: 'var(--danger)', pointerEvents: 'none' }} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {currentItems.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-3)' }}>
                    Nenhum EPI encontrado com os filtros aplicados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, color: 'var(--text-3)' }}>
              Página {currentPage} de {totalPages} ({filtered.length} itens)
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
                className="btn btn-outline btn-sm"
              >
                <ChevronLeft size={14} /> Anterior
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="btn btn-outline btn-sm"
              >
                Próxima <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal Add / Edit */}
      {(isAddModalOpen || editingEpi) && createPortal(
        <div className="modal-overlay">
          <div className="modal-box" style={{ width: '92%', maxWidth: '560px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>
                {editingEpi ? 'Editar Equipamento (EPI)' : 'Cadastrar Novo EPI'}
              </h3>
              <button onClick={() => { setIsAddModalOpen(false); setEditingEpi(null); }} className="btn-ghost" style={{ padding: 4 }}>
                <X size={18} style={{ pointerEvents: 'none' }} />
              </button>
            </div>
            <form onSubmit={handleSubmitSave} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14, overflowY: 'auto' }}>
                <div className="grid-2" style={{ gap: 12 }}>
                  <div>
                    <label className="label">Código</label>
                    <input
                      type="text"
                      required
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="label">Nome do EPI</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="input"
                      placeholder="Ex: Luva de Nitrila Tamanho G"
                    />
                  </div>
                </div>

                <div className="grid-2" style={{ gap: 12 }}>
                  <div>
                    <label className="label">Categoria</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value as EPICategory })}
                      className="input select"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">Unidade de Medida</label>
                    <input
                      type="text"
                      required
                      value={formData.unit}
                      onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                      className="input"
                      placeholder="Par, Caixa, Unidade..."
                    />
                  </div>
                </div>

                <div className="grid-2" style={{ gap: 12 }}>
                  <div>
                    <label className="label">Estoque Atual</label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={formData.currentQty}
                      onChange={(e) => setFormData({ ...formData, currentQty: Number(e.target.value) })}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="label">Estoque Mínimo</label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={formData.minQty}
                      onChange={(e) => setFormData({ ...formData, minQty: Number(e.target.value) })}
                      className="input"
                    />
                  </div>
                </div>

                <div className="grid-2" style={{ gap: 12 }}>
                  <div>
                    <label className="label">Localização no Almoxarifado</label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="input"
                      placeholder="Prateleira A1..."
                    />
                  </div>
                  <div>
                    <label className="label">Fabricante / Marca</label>
                    <input
                      type="text"
                      value={formData.manufacturer}
                      onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                      className="input"
                      placeholder="Ex: 3M do Brasil"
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
                  <label className="label">Observações Técnicas</label>
                  <textarea
                    rows={2}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="input"
                    placeholder="Certificados de Aprovação (CA), prazos de validade..."
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => { setIsAddModalOpen(false); setEditingEpi(null); }} className="btn btn-outline">
                  Cancelar
                </button>
                <button type="submit" className="btn btn-green">
                  {editingEpi ? 'Salvar Alterações' : 'Cadastrar EPI'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Modal Confirm Delete */}
      {deletingEpi && createPortal(
        <div className="modal-overlay">
          <div className="modal-box" style={{ maxWidth: 420 }}>
            <div className="modal-header">
              <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--danger)', margin: 0 }}>Confirmar Exclusão</h3>
              <button onClick={() => setDeletingEpi(null)} className="btn-ghost"><X size={18} /></button>
            </div>
            <div className="modal-body">
              <p style={{ margin: 0, fontSize: 14, color: 'var(--text-2)' }}>
                Tem certeza que deseja excluir o item <strong>{deletingEpi.name} ({deletingEpi.code})</strong> do catálogo de estoque?
              </p>
            </div>
            <div className="modal-footer">
              <button onClick={() => setDeletingEpi(null)} className="btn btn-outline">Cancelar</button>
              <button onClick={handleDelete} className="btn btn-danger">Excluir Registro</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
