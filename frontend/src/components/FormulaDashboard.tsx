import React, { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Boxes, Package } from 'lucide-react';
import { api } from '../services/api';
import { FormulaMovementItem, FormulaRetiradaItem } from '../types';

interface FormulaDashboardProps {
  setActiveTab: (tab: string) => void;
}

export const FormulaDashboard: React.FC<FormulaDashboardProps> = ({ setActiveTab }) => {
  const [formulas, setFormulas] = useState<FormulaRetiradaItem[]>([]);
  const [movements, setMovements] = useState<FormulaMovementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.getFormulaRetiradas(), api.getFormulaMovements()])
      .then(([formulaData, movementData]) => { setFormulas(formulaData); setMovements(movementData); })
      .catch((loadError) => setError((loadError as Error).message))
      .finally(() => setLoading(false));
  }, []);

  const total = formulas.reduce((sum, formula) => sum + formula.currentQty, 0);
  const entries = movements.filter((movement) => movement.type === 'entrada').length;
  const withdrawals = movements.filter((movement) => movement.type === 'saida').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="dash-banner fade-in">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div><h1 style={{ fontSize: 22, fontWeight: 900, color: '#fff', margin: '0 0 6px' }}>Painel de Matérias-primas</h1><p style={{ fontSize: 13, color: 'rgba(203,213,225,0.75)', margin: 0 }}>Saldo e movimentações das matérias-primas em estoque.</p></div>
          <button className="btn btn-green btn-lg" onClick={() => setActiveTab('formula-movements')}><ArrowDownLeft size={16} /> Registrar entrada ou retirada</button>
        </div>
      </div>

      {error && <div className="formula-error" role="alert">{error}</div>}
      <div className="grid-4 stagger-children">
        {[
            { label: 'Matérias-primas cadastradas', value: formulas.length, icon: Package, color: 'var(--navy)' },
          { label: 'Unidades em estoque', value: total, icon: Boxes, color: 'var(--green)' },
          { label: 'Entradas registradas', value: entries, icon: ArrowDownLeft, color: 'var(--green)' },
          { label: 'Retiradas registradas', value: withdrawals, icon: ArrowUpRight, color: 'var(--navy)' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div className="kpi-card fade-in" key={label} style={{ padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-3)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}><span>{label}</span><Icon size={17} style={{ color }} /></div>
            <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--text-1)', marginTop: 12 }}>{loading ? '—' : value}</div>
          </div>
        ))}
      </div>

      <div className="card fade-in d-1">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: 16 }}>
          <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>Movimentações recentes</h2>
          <button className="btn btn-outline btn-sm" onClick={() => setActiveTab('formula-history')}>Ver histórico</button>
        </div>
        <div className="table-wrap"><table>
          <thead><tr><th>Tipo</th><th>Matéria-prima</th><th>Quantidade</th><th>Responsável</th><th>Data</th></tr></thead>
          <tbody>
            {movements.slice(0, 6).map((movement) => <tr key={movement.id}>
              <td><span className={`badge ${movement.type === 'entrada' ? 'badge-green' : 'badge-warning'}`}>{movement.type === 'entrada' ? <ArrowDownLeft size={11} /> : <ArrowUpRight size={11} />}{movement.type === 'entrada' ? 'ENTRADA' : 'RETIRADA'}</span></td>
              <td style={{ fontWeight: 700 }}>{movement.formulaName}</td><td>{movement.quantity}</td><td>{movement.responsibleName}</td><td>{new Date(movement.date).toLocaleString('pt-BR')}</td>
            </tr>)}
            {!loading && movements.length === 0 && <tr><td colSpan={5} style={{ textAlign: 'center', padding: 28, color: 'var(--text-3)' }}>Nenhuma movimentação registrada.</td></tr>}
            {loading && <tr><td colSpan={5} style={{ textAlign: 'center', padding: 28, color: 'var(--text-3)' }}>Carregando painel...</td></tr>}
          </tbody>
        </table></div>
      </div>
    </div>
  );
};