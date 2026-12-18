import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { getBusinessUnitSummary } from '../lib/dashboard';
import { BusinessUnit } from '../types';
import {
  Package, Boxes, AlertTriangle, XCircle,
  TrendingUp, ArrowDownLeft, ArrowUpRight,
  ChevronRight, ShieldAlert, Clock, CheckCircle2, Building2, Plus, Trash2,
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, AreaChart, Area,
} from 'recharts';

interface DashboardProps {
  setActiveTab: (tab: string) => void;
  onOpenQuickEntry: (epiId?: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ setActiveTab }) => {
  const { epis, movements, canRegisterMovements, refreshData } = useAuth();
  const [newBranchName, setNewBranchName] = useState('');
  const [creatingBranch, setCreatingBranch] = useState(false);
  const [branchMessage, setBranchMessage] = useState('');
  const [businessUnits, setBusinessUnits] = useState<BusinessUnit[]>([]);
  const [selectedUnitId, setSelectedUnitId] = useState<string>('all');

  const totalProducts      = epis.length;
  const totalItemsInStock  = epis.reduce((a, c) => a + c.currentQty, 0);
  const lowStockItems      = epis.filter((e) => e.status === 'low');
  const outOfStockItems    = epis.filter((e) => e.status === 'out_of_stock');
  const criticalCount      = lowStockItems.length;
  const outOfStockCount    = outOfStockItems.length;
  const normalCount        = epis.filter((e) => e.status === 'normal').length;

  // Chart 1 — stock by category
  const categoryMap: Record<string, number> = {};
  epis.forEach((e) => { categoryMap[e.category] = (categoryMap[e.category] || 0) + e.currentQty; });
  const categoryChartData = Object.entries(categoryMap).map(([cat, quantidade]) => ({
    category: cat.replace('Proteção ', '').replace(' e Outros', ''),
    quantidade,
  }));

  // Chart 2 — status pie
  const statusPieData = [
    { name: 'Normal',       value: normalCount,     color: '#059669' },
    { name: 'Estoque Baixo',value: criticalCount,    color: '#D97706' },
    { name: 'Sem Estoque',  value: outOfStockCount,  color: '#DC2626' },
  ].filter((d) => d.value > 0);

  // Chart 3 — movement trend
  const movementTrend = movements.slice(0, 10).reverse().map((m) => ({
    date: new Date(m.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
    Entradas: m.type === 'entrada' ? m.quantity : 0,
    Saídas:   m.type === 'saida'   ? m.quantity : 0,
  }));

  // Top 5 used EPIs
  const exitMap: Record<string, { name: string; qty: number; code: string }> = {};
  movements.filter((m) => m.type === 'saida').forEach((m) => {
    if (!exitMap[m.epiId]) exitMap[m.epiId] = { name: m.epiName, qty: 0, code: m.epiCode };
    exitMap[m.epiId].qty += m.quantity;
  });
  const topUsed = Object.values(exitMap).sort((a, b) => b.qty - a.qty).slice(0, 5);

  const recentMovements = movements.slice(0, 8);
  const businessUnitSummary = useMemo(() => getBusinessUnitSummary(epis, businessUnits), [epis, businessUnits]);
  const selectedUnit = businessUnits.find((unit) => unit.id === selectedUnitId);
  const isMatrizSelected = selectedUnit?.type === 'matriz';
  const knownUnitIds = useMemo(() => new Set(businessUnits.map((u) => u.id)), [businessUnits]);
  const filteredEpis = useMemo(() => {
    if (selectedUnitId === 'all') return epis;
    return epis.filter((epi) => {
      if (epi.businessUnitId === selectedUnitId) return true;
      // EPIs sem unidade são considerados parte da Matriz
      if (isMatrizSelected && (!epi.businessUnitId || !knownUnitIds.has(epi.businessUnitId))) return true;
      return false;
    });
  }, [epis, selectedUnitId, isMatrizSelected, knownUnitIds]);
  const filteredMovements = useMemo(() => {
    if (selectedUnitId === 'all') return movements;
    return movements.filter((movement) => {
      if (movement.businessUnitId === selectedUnitId) return true;
      if (isMatrizSelected && !movement.businessUnitId) return true;
      return false;
    });
  }, [movements, selectedUnitId, isMatrizSelected]);

  const selectedTotalProducts = filteredEpis.length;
  const selectedTotalItemsInStock = filteredEpis.reduce((sum, epi) => sum + epi.currentQty, 0);
  const selectedCriticalCount = filteredEpis.filter((epi) => epi.status === 'low').length;
  const selectedOutOfStockCount = filteredEpis.filter((epi) => epi.status === 'out_of_stock').length;
  const selectedNormalCount = filteredEpis.filter((epi) => epi.status === 'normal').length;
  const selectedCategoryMap: Record<string, number> = {};
  filteredEpis.forEach((epi) => {
    selectedCategoryMap[epi.category] = (selectedCategoryMap[epi.category] || 0) + epi.currentQty;
  });
  const selectedCategoryChartData = Object.entries(selectedCategoryMap).map(([category, quantidade]) => ({
    category: category.replace('Proteção ', '').replace(' e Outros', ''),
    quantidade,
  }));
  const selectedStatusPieData = [
    { name: 'Normal', value: selectedNormalCount, color: '#059669' },
    { name: 'Estoque Baixo', value: selectedCriticalCount, color: '#D97706' },
    { name: 'Sem Estoque', value: selectedOutOfStockCount, color: '#DC2626' },
  ].filter((item) => item.value > 0);

  useEffect(() => {
    let isMounted = true;
    api.getBusinessUnits()
      .then((units) => {
        if (isMounted) {
          setBusinessUnits(units);
        }
      })
      .catch(() => {
        if (isMounted) {
          setBusinessUnits([
            { id: 'matriz', name: 'Matriz', type: 'matriz', code: 'MZ', active: true, createdAt: new Date().toISOString() },
          ]);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleCreateBranch = async () => {
    const name = newBranchName.trim();
    if (!name) {
      setBranchMessage('Informe o nome da filial para continuar.');
      return;
    }

    try {
      setCreatingBranch(true);
      setBranchMessage('');
      try {
        const createdUnit = await api.createBusinessUnit({ name, type: 'filial' });
        setBusinessUnits((prev) => [...prev, createdUnit]);
        setNewBranchName('');
        setBranchMessage('Filial criada com sucesso.');
      } catch {
        const fallbackUnit = {
          id: `local-${Date.now()}`,
          name,
          type: 'filial' as const,
          code: `BR${Date.now().toString().slice(-3)}`,
          active: true,
          createdAt: new Date().toISOString(),
        };
        setBusinessUnits((prev) => [...prev, fallbackUnit]);
        setNewBranchName('');
        setBranchMessage('Filial adicionada localmente. O backend ainda não respondeu.');
      }
      await refreshData();
    } catch (error) {
      setBranchMessage(error instanceof Error ? error.message : 'Erro ao criar filial.');
    } finally {
      setCreatingBranch(false);
    }
  };

  const handleRemoveUnit = async (unitId: string) => {
    if (unitId === 'matriz' || unitId === 'bu-matriz') {
      setBranchMessage('A matriz não pode ser removida.');
      return;
    }

    const confirmDelete = window.confirm(
      'Aviso: Excluir esta filial irá deletar permanentemente todos os EPIs, usuários e movimentações vinculados a ela! Deseja continuar?'
    );
    if (!confirmDelete) return;

    try {
      setBranchMessage('Excluindo unidade e dados do banco...');
      const res = await api.deleteBusinessUnit(unitId);
      setBusinessUnits((prev) => prev.filter((unit) => unit.id !== unitId));
      if (selectedUnitId === unitId) {
        setSelectedUnitId('all');
      }
      setBranchMessage(res.message);
      await refreshData();
    } catch (error) {
      setBranchMessage(error instanceof Error ? error.message : 'Erro ao excluir filial.');
    }
  };


  /* ─ Custom Tooltip ─ */
  const ChartTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{
        background: 'var(--navy)', borderRadius: 10, padding: '8px 12px',
        color: '#fff', fontSize: 12, boxShadow: 'var(--shadow-lg)',
      }}>
        {label && <div style={{ fontWeight: 700, marginBottom: 4, color: 'var(--green-light)' }}>{label}</div>}
        {payload.map((p: any, i: number) => (
          <div key={i}>{p.name}: <strong>{p.value}</strong></div>
        ))}
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* ── Hero Banner ─────────────────────────── */}
      <div className="dash-banner fade-in">
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '4px 12px', borderRadius: 99, marginBottom: 10,
              background: 'rgba(5,150,105,0.18)', border: '1px solid rgba(5,150,105,0.35)',
              fontSize: 11, fontWeight: 700, color: 'var(--green-light)',
            }}>
              <ShieldAlert size={12} /> Monitoramento em Tempo Real
            </span>
            <h1 style={{ fontSize: 22, fontWeight: 900, color: '#fff', letterSpacing: '-0.03em', margin: '0 0 6px', lineHeight: 1.2 }}>
              Painel Geral do Estoque de EPIs
            </h1>
            <p style={{ fontSize: 13, color: 'rgba(203,213,225,0.72)', margin: 0, maxWidth: 500 }}>
              Acompanhe o nível dos equipamentos, alertas de reposição mínima e movimentações recentes.
            </p>
          </div>

          {canRegisterMovements && (
            <button
              id="dashboard-new-movement-btn"
              onClick={() => setActiveTab('movements')}
              className="btn btn-green btn-lg"
              style={{ flexShrink: 0 }}
            >
              <ArrowDownLeft size={16} /> Registrar Movimentação
            </button>
          )}
        </div>
      </div>

      {/* ── Alert Banner ────────────────────────── */}
      {(outOfStockCount > 0 || criticalCount > 0) && (
        <div className="fade-in d-1" style={{
          display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between',
          gap: 12, padding: '14px 18px', borderRadius: 14,
          background: '#FFF5F5', border: '1px solid rgba(220,38,38,0.2)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10, flexShrink: 0,
              background: 'rgba(220,38,38,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <AlertTriangle size={18} style={{ color: '#DC2626' }} />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#7F1D1D' }}>Atenção: Ações de Reposição Necessárias</div>
              <div style={{ fontSize: 12, color: '#991B1B', marginTop: 2 }}>
                Existem <strong>{outOfStockCount} itens esgotados</strong> e <strong style={{ color: '#92400E' }}>{criticalCount} em estoque baixo</strong>.
              </div>
            </div>
          </div>
          <button id="view-alerts-banner-btn" onClick={() => setActiveTab('alerts')} className="btn btn-danger btn-sm" style={{ flexShrink: 0 }}>
            Ver Central de Alertas <ChevronRight size={14} />
          </button>
        </div>
      )}

      {/* ── KPI Cards ───────────────────────────── */}
      <div className="grid-4 stagger-children">

        {/* 1 — Total Produtos */}
        <div className="kpi-card kpi-card-navy fade-in d-1">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-3)' }}>
              Total de Produtos
            </span>
            <div style={{
              width: 38, height: 38, borderRadius: 10,
              background: 'var(--navy-pale)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Package size={18} style={{ color: 'var(--navy)' }} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ fontSize: 34, fontWeight: 900, color: 'var(--navy)', lineHeight: 1, letterSpacing: '-0.04em' }}>
              {totalProducts}
            </span>
            <span style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 500 }}>tipos cadastrados</span>
          </div>
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-3)' }}>
            <span>Catálogo Ativo</span>
            <span style={{ fontWeight: 700, color: 'var(--green)' }}>100% Operacional</span>
          </div>
        </div>

        {/* 2 — Total em Estoque */}
        <div className="kpi-card kpi-card-green fade-in d-2">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-3)' }}>
              Total em Estoque
            </span>
            <div style={{
              width: 38, height: 38, borderRadius: 10,
              background: 'var(--green-pale)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Boxes size={18} style={{ color: 'var(--green)' }} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ fontSize: 34, fontWeight: 900, color: 'var(--green-dark)', lineHeight: 1, letterSpacing: '-0.04em' }}>
              {totalItemsInStock.toLocaleString('pt-BR')}
            </span>
            <span style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 500 }}>unidades físicas</span>
          </div>
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-3)' }}>
            <span>Volume Físico</span>
            <span style={{ fontWeight: 700, color: 'var(--green)' }}>Disponível</span>
          </div>
        </div>

        {/* 3 — Estoque Crítico */}
        <div className="kpi-card kpi-card-warn fade-in d-3" style={{ background: criticalCount > 0 ? '#FFFBEB' : undefined, borderColor: criticalCount > 0 ? 'rgba(217,119,6,0.2)' : undefined }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: criticalCount > 0 ? '#92400E' : 'var(--text-3)' }}>
              Estoque Crítico
            </span>
            <div style={{
              width: 38, height: 38, borderRadius: 10,
              background: 'rgba(217,119,6,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <AlertTriangle size={18} style={{ color: '#D97706' }} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ fontSize: 34, fontWeight: 900, color: '#92400E', lineHeight: 1, letterSpacing: '-0.04em' }}>
              {criticalCount}
            </span>
            <span style={{ fontSize: 12, color: '#92400E', fontWeight: 500 }}>abaixo do mínimo</span>
          </div>
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid rgba(217,119,6,0.15)', display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#92400E' }}>
            <span>Atenção Mínima</span>
            <span style={{ fontWeight: 700 }}>Notificações Ativas</span>
          </div>
        </div>

        {/* 4 — Sem Estoque */}
        <div className="kpi-card kpi-card-danger fade-in d-4" style={{
          background: 'linear-gradient(135deg, var(--navy-dark) 0%, var(--navy) 100%)',
          borderColor: 'transparent',
          color: '#fff',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'rgba(203,213,225,0.7)' }}>
              Sem Estoque
            </span>
            <div style={{
              width: 38, height: 38, borderRadius: 10,
              background: 'rgba(220,38,38,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <XCircle size={18} style={{ color: '#FCA5A5' }} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ fontSize: 34, fontWeight: 900, color: '#fff', lineHeight: 1, letterSpacing: '-0.04em' }}>
              {outOfStockCount}
            </span>
            <span style={{ fontSize: 12, color: 'rgba(252,165,165,0.9)', fontWeight: 500 }}>itens esgotados</span>
          </div>
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'rgba(203,213,225,0.65)' }}>
            <span>Reposição Urgente</span>
            <span style={{ fontWeight: 700, color: '#FCA5A5' }}>E-mail Enviado</span>
          </div>
        </div>
      </div>

      {/* ── Business Units Overview ───────────── */}
      <div className="card fade-in d-3" style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-1)' }}>Visão por Unidade</div>
            <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>Matriz e filiais com estoque individual.</div>
          </div>
          {canRegisterMovements && (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <input
                value={newBranchName}
                onChange={(e) => setNewBranchName(e.target.value)}
                placeholder="Nome da nova filial"
                style={{ minWidth: 220, border: '1px solid var(--border)', borderRadius: 10, padding: '8px 10px', fontSize: 12 }}
              />
              <button onClick={handleCreateBranch} disabled={creatingBranch} className="btn btn-green btn-sm">
                <Plus size={14} /> {creatingBranch ? 'Criando...' : 'Criar Filial'}
              </button>
            </div>
          )}
        </div>

        {branchMessage && (
          <div style={{ marginBottom: 12, fontSize: 12, color: branchMessage.includes('sucesso') ? 'var(--green)' : '#B91C1C' }}>
            {branchMessage}
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
          <button onClick={() => setSelectedUnitId('all')} className={`btn btn-sm ${selectedUnitId === 'all' ? 'btn-green' : 'btn-outline'}`}>
            Visão conjunta
          </button>
          {businessUnitSummary.map((unit) => (
            <button key={unit.id} onClick={() => setSelectedUnitId(unit.id)} className={`btn btn-sm ${selectedUnitId === unit.id ? 'btn-green' : 'btn-outline'}`}>
              {unit.name}
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          {businessUnitSummary.map((unit) => (
            <div key={unit.id} style={{ border: '1px solid var(--border)', borderRadius: 14, padding: 14, background: unit.type === 'matriz' ? 'var(--navy-pale)' : '#F8FAFC' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Building2 size={14} style={{ color: unit.type === 'matriz' ? 'var(--navy)' : 'var(--green)' }} />
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{unit.name}</div>
                </div>
                {unit.id !== 'matriz' && unit.id !== 'sem-unidade' && (
                  <button onClick={() => handleRemoveUnit(unit.id)} className="btn btn-outline btn-sm" style={{ padding: '4px 8px' }}>
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'capitalize', marginBottom: 10 }}>{unit.type}</div>
              <div style={{ display: 'grid', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                  <span>Produtos</span>
                  <strong>{unit.totalProducts}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                  <span>Em estoque</span>
                  <strong>{unit.totalItemsInStock}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                  <span>Estoque baixo</span>
                  <strong style={{ color: '#D97706' }}>{unit.lowStockCount}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                  <span>Sem estoque</span>
                  <strong style={{ color: '#DC2626' }}>{unit.outOfStockCount}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>

        {(selectedUnitId === 'all' || selectedUnit) ? (
          <div style={{ marginTop: 16, border: '1px solid var(--border)', borderRadius: 14, padding: 16, background: 'var(--bg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 10, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-1)' }}>Detalhes de {selectedUnitId === 'all' ? 'Consolidado' : (selectedUnit?.name || 'Unidade')}</div>
                <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>
                  {selectedUnitId === 'all' ? 'Visão consolidada de todas as unidades.' : `Dados exclusivos de ${selectedUnit?.name || 'Unidade'}.`}
                </div>
              </div>
              <span className="badge badge-navy">{selectedUnitId === 'all' ? 'Consolidado' : 'Individual'}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10 }}>
              <div className="kpi-card" style={{ minHeight: 110, padding: 12 }}>
                <div style={{ fontSize: 11, color: 'var(--text-3)' }}>Produtos</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--navy)' }}>{selectedUnitId === 'all' ? totalProducts : selectedTotalProducts}</div>
              </div>
              <div className="kpi-card" style={{ minHeight: 110, padding: 12 }}>
                <div style={{ fontSize: 11, color: 'var(--text-3)' }}>Em estoque</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--green)' }}>{selectedUnitId === 'all' ? totalItemsInStock : selectedTotalItemsInStock}</div>
              </div>
              <div className="kpi-card" style={{ minHeight: 110, padding: 12 }}>
                <div style={{ fontSize: 11, color: 'var(--text-3)' }}>Estoque baixo</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: '#D97706' }}>{selectedUnitId === 'all' ? criticalCount : selectedCriticalCount}</div>
              </div>
              <div className="kpi-card" style={{ minHeight: 110, padding: 12 }}>
                <div style={{ fontSize: 11, color: 'var(--text-3)' }}>Sem estoque</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: '#DC2626' }}>{selectedUnitId === 'all' ? outOfStockCount : selectedOutOfStockCount}</div>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* ── Charts Row ──────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 320px', gap: 20 }} className="fade-in d-3 chart-grid">

        {/* Bar Chart */}
        <div className="card" style={{ padding: '20px 20px 12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-1)' }}>Estoque por Categoria de EPI</div>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>Unidades distribuídas por tipo de proteção.</div>
            </div>
            <span className="badge badge-navy">
              <CheckCircle2 size={10} /> {epis.length} tipos
            </span>
          </div>
          <div style={{ height: 220, width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={selectedUnitId === 'all' ? categoryChartData : selectedCategoryChartData} margin={{ top: 4, right: 4, left: -20, bottom: 24 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="category" tick={{ fontSize: 10, fill: '#64748B' }} angle={-12} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="quantidade" name="Estoque" fill="url(#barGrad)" radius={[6, 6, 0, 0]} />
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor="#0F2C59" />
                    <stop offset="100%" stopColor="#2B52A0" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-1)', marginBottom: 4 }}>Saúde do Estoque</div>
          <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 8 }}>Proporção do status atual dos produtos.</div>

          <div style={{ height: 180, width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={selectedUnitId === 'all' ? statusPieData : selectedStatusPieData} cx="50%" cy="50%" innerRadius={52} outerRadius={78} paddingAngle={4} dataKey="value">
                  {(selectedUnitId === 'all' ? statusPieData : selectedStatusPieData).map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
            {[
              { label: 'Normal',       count: selectedNormalCount,    color: '#059669' },
              { label: 'Estoque Baixo',count: selectedCriticalCount,  color: '#D97706' },
              { label: 'Sem Estoque',  count: selectedOutOfStockCount,color: '#DC2626' },
            ].map(({ label, count, color }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-2)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <span style={{ width: 9, height: 9, borderRadius: '50%', background: color, display: 'inline-block' }} />
                  {label}
                </span>
                <span style={{ fontWeight: 700 }}>{count} itens</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Movement Trend Chart ─────────────────── */}
      {movementTrend.length > 0 && (
        <div className="card fade-in d-4" style={{ padding: '20px 20px 12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-1)' }}>Tendência de Movimentações</div>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>Volume de entradas e saídas recentes.</div>
            </div>
            <button id="view-all-movements-btn" onClick={() => setActiveTab('movements')} className="btn btn-outline btn-sm">
              Ver Todas <ChevronRight size={13} />
            </button>
          </div>
          <div style={{ height: 180, width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={movementTrend} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradEntrada" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#059669" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gradSaida" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#0F2C59" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#0F2C59" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="Entradas" stroke="#059669" fill="url(#gradEntrada)" strokeWidth={2} dot={false} />
                <Area type="monotone" dataKey="Saídas"   stroke="#0F2C59" fill="url(#gradSaida)"   strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ── Bottom: Movements table + Top EPIs ──── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 280px', gap: 20 }} className="fade-in d-5 chart-grid">

        {/* Recent Movements */}
        <div className="card">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Clock size={15} style={{ color: 'var(--navy)' }} />
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-1)' }}>Últimas Movimentações</div>
            </div>
            <button onClick={() => setActiveTab('movements')} className="btn btn-outline btn-sm">
              Ver Todas <ChevronRight size={13} />
            </button>
          </div>
          <div className="table-wrap" style={{ border: 'none', borderRadius: 0, boxShadow: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>EPI / Código</th>
                  <th>Qtd</th>
                  <th className="hide-mobile">Responsável</th>
                  <th className="hide-mobile">Data / Hora</th>
                </tr>
              </thead>
              <tbody>
                {recentMovements.map((m) => {
                  const isEntrada = m.type === 'entrada';
                  return (
                    <tr key={m.id}>
                      <td>
                        <span className={`badge ${isEntrada ? 'badge-green' : 'badge-warning'}`}>
                          {isEntrada ? <ArrowDownLeft size={10} /> : <ArrowUpRight size={10} />}
                          {isEntrada ? 'ENTRADA' : 'SAÍDA'}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: 12 }}>{m.epiName}</div>
                        <div style={{ fontSize: 10, color: 'var(--text-3)' }}>{m.epiCode}</div>
                      </td>
                      <td>
                        <span style={{ fontWeight: 800, color: isEntrada ? 'var(--green-dark)' : 'var(--navy)', fontSize: 13 }}>
                          {isEntrada ? `+${m.quantity}` : `-${m.quantity}`}
                        </span>
                      </td>
                      <td className="hide-mobile">
                        <div style={{ fontSize: 12, fontWeight: 500 }}>{m.responsibleName.split('(')[0].trim()}</div>
                        <div style={{ fontSize: 10, color: 'var(--text-3)' }}>{m.reason}</div>
                      </td>
                      <td className="hide-mobile" style={{ fontSize: 11, color: 'var(--text-3)', whiteSpace: 'nowrap' }}>
                        {new Date(m.date).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Used EPIs */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <TrendingUp size={15} style={{ color: 'var(--navy)' }} />
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-1)' }}>EPIs Mais Solicitados</div>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 16 }}>
            Equipamentos com maior volume de saídas.
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {topUsed.map((item, idx) => (
              <div key={item.code} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 12px', borderRadius: 10,
                background: idx === 0 ? 'var(--navy-pale)' : 'var(--bg)',
                border: `1px solid ${idx === 0 ? 'rgba(15,44,89,0.12)' : 'var(--border)'}`,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 26, height: 26, borderRadius: 8, flexShrink: 0,
                    background: idx === 0 ? 'var(--navy)' : 'var(--green)',
                    color: '#fff', fontWeight: 800, fontSize: 11,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    #{idx + 1}
                  </div>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-1)', maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-3)' }}>{item.code}</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 900, color: idx === 0 ? 'var(--navy)' : 'var(--green-dark)' }}>{item.qty}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-3)' }}>saídas</div>
                </div>
              </div>
            ))}
            {topUsed.length === 0 && (
              <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-4)', fontSize: 12 }}>
                Nenhuma saída registrada ainda.
              </div>
            )}
          </div>

          <div style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid var(--border)', fontSize: 11, color: 'var(--text-4)', textAlign: 'center' }}>
            Planeje o estoque mínimo com base no consumo recorrente.
          </div>
        </div>
      </div>
    </div>
  );
};
