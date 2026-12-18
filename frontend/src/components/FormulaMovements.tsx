import React, { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Clock, Search, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { FormulaMovementItem, FormulaRetiradaItem } from '../types';

interface FormulaMovementsProps {
  view: 'register' | 'history';
}

export const FormulaMovements: React.FC<FormulaMovementsProps> = ({ view }) => {
  const { canRegisterMovements, currentUser, role } = useAuth();
  const [formulas, setFormulas] = useState<FormulaRetiradaItem[]>([]);
  const [movements, setMovements] = useState<FormulaMovementItem[]>([]);
  const [formulaId, setFormulaId] = useState('');
  const [type, setType] = useState<'entrada' | 'saida'>('entrada');
  const [quantity, setQuantity] = useState(1);
  const [recipient, setRecipient] = useState('');
  const [reason, setReason] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    try {
      setError('');
      const [formulaData, movementData] = await Promise.all([
        api.getFormulaRetiradas(),
        api.getFormulaMovements(),
      ]);
      setFormulas(formulaData);
      setMovements(movementData);
      setFormulaId((current) => current || formulaData[0]?.id || '');
    } catch (loadError) {
      setError((loadError as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadData(); }, []);

  const selectedFormula = formulas.find((formula) => formula.id === formulaId);
  const filteredMovements = movements.filter((movement) =>
    `${movement.formulaName} ${movement.responsibleName} ${movement.recipient || ''} ${movement.reason || ''}`
      .toLowerCase().includes(search.toLowerCase()),
  );

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    if (!selectedFormula || !Number.isInteger(quantity) || quantity <= 0) {
      setError('Selecione uma matéria-prima e informe uma quantidade inteira maior que zero.');
      return;
    }
    if (type === 'saida' && quantity > selectedFormula.currentQty) {
      setError(`Estoque insuficiente. Saldo atual de ${selectedFormula.name}: ${selectedFormula.currentQty}.`);
      return;
    }

    try {
      setSaving(true);
      await api.createFormulaMovement({
        formulaId,
        type,
        quantity,
        responsibleId: currentUser?.id,
        responsibleName: currentUser?.name || 'Operador do Sistema',
        responsibleRole: role || undefined,
        recipient,
        reason,
      });
      setSuccess(`${type === 'entrada' ? 'Entrada' : 'Retirada'} de ${quantity} unidade(s) registrada para ${selectedFormula.name}.`);
      setQuantity(1);
      setRecipient('');
      setReason('');
      await loadData();
    } catch (submitError) {
      setError((submitError as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const showHistory = view === 'history';
  const title = showHistory ? 'Histórico de Matérias-primas' : 'Entrada e retirada de matérias-primas';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="dash-banner fade-in">
        <h1 style={{ fontSize: 22, fontWeight: 900, color: '#fff', margin: '0 0 6px' }}>{title}</h1>
        <p style={{ fontSize: 13, color: 'rgba(203,213,225,0.75)', margin: 0 }}>
          {showHistory ? 'Consulte entradas e retiradas registradas, responsáveis e saldos movimentados.' : 'Registre reposições e retiradas com atualização automática do estoque.'}
        </p>
      </div>
      {showHistory && error && <div className="formula-error" role="alert">{error}<button type="button" className="btn btn-outline btn-sm" onClick={() => void loadData()}>Tentar novamente</button></div>}

      {!showHistory && canRegisterMovements && (
        <form className="card fade-in d-1" onSubmit={submit} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            <div>
              <label className="label">Matéria-prima</label>
              <select className="input select" required value={formulaId} onChange={(event) => setFormulaId(event.target.value)}>
                {formulas.map((formula) => <option key={formula.id} value={formula.id}>{formula.name} — Saldo: {formula.currentQty}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Quantidade</label>
              <input className="input" type="number" min="1" step="1" required value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button type="button" aria-pressed={type === 'entrada'} onClick={() => setType('entrada')} className={`btn ${type === 'entrada' ? 'btn-green' : 'btn-outline'}`}>
              <ArrowDownLeft size={16} /> Entrada
            </button>
            <button type="button" aria-pressed={type === 'saida'} onClick={() => setType('saida')} className={`btn ${type === 'saida' ? 'btn-primary' : 'btn-outline'}`}>
              <ArrowUpRight size={16} /> Retirada
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            <div>
              <label className="label">{type === 'entrada' ? 'Origem / fornecedor' : 'Destinatário'}</label>
              <input className="input" value={recipient} onChange={(event) => setRecipient(event.target.value)} placeholder={type === 'entrada' ? 'Fornecedor' : 'Pessoa ou setor'} />
            </div>
            <div>
              <label className="label">Motivo</label>
              <input className="input" value={reason} onChange={(event) => setReason(event.target.value)} placeholder={type === 'entrada' ? 'Reposição' : 'Uso ou retirada'} />
            </div>
          </div>

          {error && <div className="formula-error" role="alert"><AlertCircle size={15} /> {error}</div>}
          {success && <div className="badge badge-green" role="status"><CheckCircle2 size={14} /> {success}</div>}
          <div>
            <button type="submit" className={`btn ${type === 'entrada' ? 'btn-green' : 'btn-primary'}`} disabled={saving || !formulas.length}>
              {saving ? 'Registrando...' : type === 'entrada' ? 'Confirmar entrada' : 'Confirmar retirada'}
            </button>
          </div>
        </form>
      )}

      {!showHistory && !canRegisterMovements && (
        <div className="card" style={{ padding: 16, color: 'var(--text-2)' }}>Seu perfil tem acesso somente para consulta.</div>
      )}

      <div className="card fade-in d-2">
        <div style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
          <Clock size={17} style={{ color: 'var(--navy)' }} />
          <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>{showHistory ? 'Lançamentos' : 'Últimos lançamentos'}</h2>
        </div>
        {showHistory && (
          <div style={{ padding: '0 16px 14px', position: 'relative', maxWidth: 440 }}>
            <Search size={15} style={{ position: 'absolute', left: 28, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
            <input className="input" style={{ paddingLeft: 36 }} placeholder="Buscar matéria-prima, responsável ou destino" value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
        )}
        <div className="table-wrap">
          <table>
            <thead><tr><th>Tipo</th><th>Matéria-prima</th><th>Quantidade</th><th>Responsável</th><th>Destino / motivo</th><th>Data</th></tr></thead>
            <tbody>
              {(showHistory ? filteredMovements : movements.slice(0, 8)).map((movement) => (
                <tr key={movement.id}>
                  <td><span className={`badge ${movement.type === 'entrada' ? 'badge-green' : 'badge-warning'}`}>{movement.type === 'entrada' ? <ArrowDownLeft size={11} /> : <ArrowUpRight size={11} />}{movement.type === 'entrada' ? 'ENTRADA' : 'RETIRADA'}</span></td>
                  <td style={{ fontWeight: 700 }}>{movement.formulaName}</td>
                  <td style={{ fontWeight: 800, color: movement.type === 'entrada' ? 'var(--green-dark)' : 'var(--navy)' }}>{movement.type === 'entrada' ? '+' : '-'}{movement.quantity}</td>
                  <td>{movement.responsibleName}</td>
                  <td>{movement.recipient || movement.reason || '—'}</td>
                  <td style={{ whiteSpace: 'nowrap', fontSize: 11 }}>{new Date(movement.date).toLocaleString('pt-BR')}</td>
                </tr>
              ))}
              {!loading && (showHistory ? filteredMovements : movements).length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', padding: 28, color: 'var(--text-3)' }}>Nenhuma movimentação registrada.</td></tr>}
              {loading && <tr><td colSpan={6} style={{ textAlign: 'center', padding: 28, color: 'var(--text-3)' }}>Carregando histórico...</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      {error && !showHistory && !canRegisterMovements && <div className="formula-error" role="alert">{error}<button className="btn btn-outline btn-sm" onClick={() => void loadData()}>Tentar novamente</button></div>}
    </div>
  );
};