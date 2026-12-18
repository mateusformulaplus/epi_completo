import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Edit2, Plus, Search, Trash2, X, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { FormulaRetiradaItem } from '../types';
import { api } from '../services/api';

const LOCATIONS = [
  ...Array.from({ length: 7 }, (_, index) => `ARM ${String(index + 1).padStart(2, '0')}`),
  ...Array.from({ length: 7 }, (_, index) => `CX ${String(index + 1).padStart(2, '0')}`),
];

const emptyForm = { name: '', manufacturer: '', currentQty: 0, unit: 'un', notes: '', location: LOCATIONS[0] };

export const FormulaRetiradas: React.FC = () => {
  const { canEditCatalog, canDeleteEPI, currentUser, role } = useAuth();
  const [items, setItems] = useState<FormulaRetiradaItem[]>([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<FormulaRetiradaItem | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<FormulaRetiradaItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadItems = async () => {
    try {
      setError('');
      setItems(await api.getFormulaRetiradas());
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadItems(); }, []);

  const openNew = () => {
    setError('');
    setEditing(null);
    setForm(emptyForm);
    setIsFormOpen(true);
  };

  const openEdit = (item: FormulaRetiradaItem) => {
    setError('');
    setEditing(item);
    setForm({
      name: item.name,
      manufacturer: item.manufacturer || '',
      currentQty: item.currentQty,
      unit: item.unit || 'un',
      notes: item.notes || '',
      location: item.location,
    });
    setIsFormOpen(true);
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const payload = {
      ...form,
      userId: currentUser?.id,
      userName: currentUser?.name,
      userRole: role || undefined,
    };
    try {
      setSaving(true);
      if (editing) await api.updateFormulaRetirada(editing.id, payload);
      else await api.createFormulaRetirada(payload);
      setEditing(null);
      setIsFormOpen(false);
      setForm(emptyForm);
      await loadItems();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!deleting || !currentUser) return;
    try {
      await api.deleteFormulaRetirada(deleting.id, currentUser.id, currentUser.name, role || 'admin');
      setDeleting(null);
      setError('');
      await loadItems();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const filtered = items.filter((item) =>
    `${item.name} ${item.manufacturer || ''} ${item.unit} ${item.notes || ''} ${item.location}`.toLowerCase().includes(search.toLowerCase()),
  );

  const statusFor = (item: FormulaRetiradaItem) => {
    if (item.currentQty <= 0) return <span className="badge badge-danger"><XCircle size={11} /> Esgotado</span>;
    return <span className="badge badge-green"><CheckCircle2 size={11} /> Normal</span>;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="dash-banner fade-in">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900, color: '#fff', margin: '0 0 6px' }}>Cadastro de Matérias-primas</h1>
            <p style={{ fontSize: 13, color: 'rgba(203,213,225,0.75)', margin: 0 }}>Controle de quantidade e armazenamento.</p>
          </div>
          {canEditCatalog && <button onClick={openNew} className="btn btn-green btn-lg"><Plus size={16} /> Cadastrar matéria-prima</button>}
        </div>
      </div>

      <div className="card" style={{ padding: 16 }}>
        <div style={{ position: 'relative', maxWidth: 440 }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
          <input className="input" style={{ paddingLeft: 38 }} placeholder="Buscar por nome, fabricante ou armazenamento" value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
      </div>

      <div className="card fade-in d-1">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Matéria-prima</th><th>Quantidade</th><th>Observação</th><th>Armazenamento</th><th>Status</th><th style={{ textAlign: 'right' }}>Ações</th></tr></thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td><div style={{ fontWeight: 700, color: 'var(--text-1)' }}>{item.name}</div><div style={{ fontSize: 11, color: 'var(--text-3)' }}>{item.manufacturer || 'Fabricante não informado'}</div></td>
                  <td style={{ fontWeight: 700 }}>{item.currentQty} {item.unit || 'un'}</td>
                  <td>{item.notes || '-'}</td>
                  <td><span className="badge badge-navy">{item.location}</span></td>
                  <td>{statusFor(item)}</td>
                  <td style={{ textAlign: 'right' }}><div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                    {canEditCatalog && <button title="Editar matéria-prima" onClick={() => openEdit(item)} className="btn btn-ghost btn-sm"><Edit2 size={15} /></button>}
                    {canDeleteEPI && <button title="Excluir matéria-prima" onClick={() => setDeleting(item)} className="btn btn-ghost btn-sm"><Trash2 size={15} style={{ color: 'var(--danger)' }} /></button>}
                  </div></td>
                </tr>
              ))}
              {!loading && filtered.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--text-3)' }}>Nenhuma matéria-prima encontrada.</td></tr>}
              {loading && <tr><td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--text-3)' }}>Carregando matérias-primas...</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {error && !isFormOpen && !deleting && <div className="formula-error" role="alert">{error}<button type="button" onClick={() => void loadItems()} className="btn btn-outline btn-sm">Tentar novamente</button></div>}

      {canEditCatalog && isFormOpen && (
        createPortal(<div className="modal-overlay" onClick={() => { setEditing(null); setForm(emptyForm); setIsFormOpen(false); setError(''); }}>
          <div className="modal-box" style={{ width: '92%', maxWidth: '560px' }} onClick={(event) => event.stopPropagation()}>
            <div className="modal-header"><h3 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>{editing ? 'Editar matéria-prima' : 'Cadastrar matéria-prima'}</h3><button onClick={() => { setEditing(null); setForm(emptyForm); setIsFormOpen(false); setError(''); }} className="btn-ghost" style={{ padding: 4 }}><X size={18} /></button></div>
            <form onSubmit={save} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14, overflowY: 'auto' }}>
                {error && <div className="formula-error" role="alert">{error}</div>}
                <div><label className="label">Nome</label><input className="input" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></div>
                <div><label className="label">Fabricante</label><input className="input" value={form.manufacturer} onChange={(event) => setForm({ ...form, manufacturer: event.target.value })} /></div>
                <div><label className="label">Quantidade</label><input type="number" min="0" required className="input" value={form.currentQty} onChange={(event) => setForm({ ...form, currentQty: Number(event.target.value) })} /></div>
                <div><label className="label">Unidade de medida</label><input className="input" required placeholder="Ex.: kg, L, un" value={form.unit} onChange={(event) => setForm({ ...form, unit: event.target.value })} /></div>
                <div><label className="label">Observação</label><textarea className="input" rows={3} value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} /></div>
                <div><label className="label">Armazenamento</label><select required className="input select" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })}>{LOCATIONS.map((location) => <option key={location} value={location}>{location}</option>)}</select></div>
              </div>
              <div className="modal-footer"><button type="button" onClick={() => { setEditing(null); setForm(emptyForm); setIsFormOpen(false); setError(''); }} className="btn btn-outline">Cancelar</button><button type="submit" className="btn btn-green" disabled={saving}>{saving ? 'Salvando...' : editing ? 'Salvar alterações' : 'Cadastrar matéria-prima'}</button></div>
            </form>
          </div>
        </div>, document.body)
      )}

      {deleting && createPortal(<div className="modal-overlay"><div className="modal-box" style={{ maxWidth: 420 }}><div className="modal-header"><h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--danger)', margin: 0 }}>Confirmar exclusão</h3><button onClick={() => { setDeleting(null); setError(''); }} className="btn-ghost"><X size={18} /></button></div><div className="modal-body"><p style={{ margin: 0, fontSize: 14, color: 'var(--text-2)' }}>Excluir <strong>{deleting.name}</strong>?</p>{error && <div className="formula-error" role="alert" style={{ marginTop: 12 }}>{error}</div>}</div><div className="modal-footer"><button onClick={() => { setDeleting(null); setError(''); }} className="btn btn-outline">Cancelar</button><button onClick={remove} className="btn btn-danger">Excluir registro</button></div></div></div>, document.body)}
    </div>
  );
};
