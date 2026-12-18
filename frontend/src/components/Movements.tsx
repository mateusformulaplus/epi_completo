import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { MovementType } from '../types';
import { api } from '../services/api';
import {
  ArrowDownUp, ArrowDownLeft, ArrowUpRight, Search, CheckCircle2,
  Clock, AlertCircle, Package
} from 'lucide-react';

interface MovementsProps {
  initialEpiId?: string;
  initialType?: 'entrada' | 'saida';
}

export const Movements: React.FC<MovementsProps> = ({ initialEpiId, initialType = 'entrada' }) => {
  const { epis, movements, refreshData, currentUser, canRegisterMovements } = useAuth();

  const [selectedEpiId, setSelectedEpiId] = useState<string>(initialEpiId || (epis[0]?.id || ''));
  const [type, setType] = useState<MovementType>(initialType);
  const [quantity, setQuantity] = useState<number>(10);
  const [reason, setReason] = useState<string>('');
  const [recipient, setRecipient] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  useEffect(() => {
    if (initialEpiId) setSelectedEpiId(initialEpiId);
    if (initialType) setType(initialType);
  }, [initialEpiId, initialType]);

  const selectedEpi = epis.find((e) => e.id === selectedEpiId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccessMsg(null);

    if (!selectedEpi) {
      setFormError('Por favor, selecione um EPI válido.');
      return;
    }

    if (quantity <= 0) {
      setFormError('A quantidade movimentada deve ser maior que zero.');
      return;
    }

    if (type === 'saida' && quantity > selectedEpi.currentQty) {
      setFormError(
        `Estoque insuficiente! Saldo atual do item ${selectedEpi.name}: ${selectedEpi.currentQty} ${selectedEpi.unit}. Tentativa de saída: ${quantity}.`
      );
      return;
    }

    try {
      setSubmitting(true);
      const defaultReason =
        reason || (type === 'entrada' ? 'Recebimento de Nota Fiscal / Fornecedor' : 'Entrega para Equipe Operacional');

      await api.createMovement({
        epiId: selectedEpi.id,
        type,
        quantity,
        responsibleId: currentUser?.id || 'u-admin',
        responsibleName: currentUser?.name || 'Operador do Sistema',
        reason: defaultReason,
        recipient: recipient || (type === 'entrada' ? 'Almoxarifado' : 'Equipe de Campo'),
        notes,
      });

      setSuccessMsg(
        `Movimentação de ${type.toUpperCase()} de ${quantity} ${selectedEpi.unit} de ${selectedEpi.name} realizada com sucesso!`
      );

      setQuantity(10);
      setReason('');
      setRecipient('');
      setNotes('');
      await refreshData();
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredMovements = movements.filter((m) => {
    const matchesSearch =
      m.epiName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.epiCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.responsibleName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (m.recipient && m.recipient.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesType = filterType === 'all' || m.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header Banner */}
      <div className="dash-banner fade-in">
        <h1 style={{ fontSize: 22, fontWeight: 900, color: '#fff', letterSpacing: '-0.02em', margin: '0 0 6px' }}>
          Movimentação de Estoque
        </h1>
        <p style={{ fontSize: 13, color: 'rgba(203,213,225,0.75)', margin: 0 }}>
          Registre e controle todas as entradas e saídas de Equipamentos de Proteção com rastreabilidade completa.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
        {/* Form Section */}
        {canRegisterMovements && (
          <div className="card fade-in d-1" style={{ padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--green-pale)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ArrowDownUp size={18} style={{ color: 'var(--green)' }} />
              </div>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>Registrar Operação</h3>
                <p style={{ fontSize: 12, color: 'var(--text-3)', margin: 0 }}>Entrada ou saída de item</p>
              </div>
            </div>

            {formError && (
              <div style={{ padding: 12, borderRadius: 10, background: '#FEE2E2', color: '#991B1B', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <AlertCircle size={16} /> {formError}
              </div>
            )}

            {successMsg && (
              <div style={{ padding: 12, borderRadius: 10, background: '#ECFDF5', color: '#065F46', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <CheckCircle2 size={16} /> {successMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Type Switcher */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => setType('entrada')}
                  className={`btn ${type === 'entrada' ? 'btn-green' : 'btn-outline'}`}
                  style={{ width: '100%', borderRadius: 12 }}
                >
                  <ArrowDownLeft size={16} /> Entrada (Reposição)
                </button>
                <button
                  type="button"
                  onClick={() => setType('saida')}
                  className={`btn ${type === 'saida' ? 'btn-primary' : 'btn-outline'}`}
                  style={{ width: '100%', borderRadius: 12 }}
                >
                  <ArrowUpRight size={16} /> Saída (Entrega)
                </button>
              </div>

              {/* Select EPI */}
              <div>
                <label className="label">Equipamento de Proteção (EPI)</label>
                <select
                  value={selectedEpiId}
                  onChange={(e) => setSelectedEpiId(e.target.value)}
                  className="input select"
                >
                  {epis.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name} ({e.code}) — Saldo: {e.currentQty} {e.unit}
                    </option>
                  ))}
                </select>
              </div>

              {/* Quantity */}
              <div>
                <label className="label">Quantidade ({selectedEpi?.unit || 'unidades'})</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="input"
                />
              </div>

              {/* Recipient & Reason */}
              <div>
                <label className="label">{type === 'entrada' ? 'Origem / Fornecedor' : 'Destinatário / Colaborador'}</label>
                <input
                  type="text"
                  placeholder={type === 'entrada' ? 'Ex: Fornecedor Volk / NF 123' : 'Ex: João Silva - Equipe de Obras'}
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  className="input"
                />
              </div>

              <div>
                <label className="label">Motivo / Justificativa</label>
                <input
                  type="text"
                  placeholder={type === 'entrada' ? 'Ex: Reposição quinzenal' : 'Ex: Substituição por desgaste'}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="input"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`btn ${type === 'entrada' ? 'btn-green' : 'btn-primary'} btn-lg`}
                style={{ marginTop: 8 }}
              >
                {submitting ? 'Gravando...' : type === 'entrada' ? 'Confirmar Entrada' : 'Confirmar Saída'}
              </button>
            </form>
          </div>
        )}

        {/* History List Section */}
        <div className="card fade-in d-2" style={{ padding: 24, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Clock size={18} style={{ color: 'var(--navy)' }} />
              <h3 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>Histórico de Lançamentos</h3>
            </div>
          </div>

          {/* Filters */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10, marginBottom: 16 }}>
            <div style={{ position: 'relative' }}>
              <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
              <input
                type="text"
                placeholder="Filtrar por item ou operador..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input"
                style={{ paddingLeft: 34 }}
              />
            </div>
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="input select">
              <option value="all">Todos</option>
              <option value="entrada">Entradas</option>
              <option value="saida">Saídas</option>
            </select>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Item</th>
                  <th>Qtd</th>
                  <th>Detalhes</th>
                  <th>Data</th>
                </tr>
              </thead>
              <tbody>
                {filteredMovements.map((m) => {
                  const isEntrada = m.type === 'entrada';
                  return (
                    <tr key={m.id}>
                      <td>
                        <span className={`badge ${isEntrada ? 'badge-green' : 'badge-warning'}`}>
                          {isEntrada ? <ArrowDownLeft size={11} /> : <ArrowUpRight size={11} />}
                          {isEntrada ? 'ENTRADA' : 'SAÍDA'}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, fontSize: 12 }}>{m.epiName}</div>
                        <div style={{ fontSize: 10, color: 'var(--text-3)' }}>{m.epiCode}</div>
                      </td>
                      <td>
                        <span style={{ fontWeight: 800, color: isEntrada ? 'var(--green-dark)' : 'var(--navy)' }}>
                          {isEntrada ? `+${m.quantity}` : `-${m.quantity}`}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontSize: 11, fontWeight: 600 }}>{m.responsibleName.split('(')[0].trim()}</div>
                        <div style={{ fontSize: 10, color: 'var(--text-3)' }}>{m.recipient || m.reason}</div>
                      </td>
                      <td style={{ fontSize: 11, color: 'var(--text-3)', whiteSpace: 'nowrap' }}>
                        {new Date(m.date).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  );
                })}
                {filteredMovements.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: 24, color: 'var(--text-3)' }}>
                      Nenhuma movimentação registrada.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
