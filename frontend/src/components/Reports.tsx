import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { FormulaMovementItem, FormulaRetiradaItem } from '../types';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import {
  FileText, FileSpreadsheet, Download, Package, ArrowDownUp,
  AlertTriangle, XCircle, CheckCircle2
} from 'lucide-react';

type ReportType = 'full_stock' | 'low_stock' | 'out_of_stock' | 'all_movements' | 'entradas' | 'saidas'
  | 'formula_stock' | 'formula_movements' | 'formula_entradas' | 'formula_saidas';

export const Reports: React.FC<{ domain?: 'epi' | 'formula' }> = ({ domain = 'epi' }) => {
  const { epis, movements } = useAuth();
  const [formulas, setFormulas] = useState<FormulaRetiradaItem[]>([]);
  const [formulaMovements, setFormulaMovements] = useState<FormulaMovementItem[]>([]);
  const [reportType, setReportType] = useState<ReportType>(domain === 'formula' ? 'formula_stock' : 'full_stock');

  useEffect(() => {
    if (domain !== 'formula') return;
    Promise.all([api.getFormulaRetiradas(), api.getFormulaMovements()])
      .then(([formulaData, movementData]) => { setFormulas(formulaData); setFormulaMovements(movementData); })
      .catch((error) => console.error('Erro ao carregar dados de relatórios de matérias-primas:', error));
  }, [domain]);

  // Export PDF Handler
  const exportPDF = () => {
    const doc = new jsPDF();
    const dateStr = new Date().toLocaleString('pt-BR');

    // Branding Header
    doc.setFillColor(15, 44, 89); // Navy header
    doc.rect(0, 0, 210, 25, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(domain === 'formula' ? 'FORMULA EPI - Relatório de Matérias-primas' : 'FORMULA EPI - Relatório Gerencial', 14, 15);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`Gerado em: ${dateStr}`, 140, 15);

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');

    let tableHead: string[][] = [];
    let tableBody: (string | number)[][] = [];
    let titleText = '';

    if (domain === 'formula' && reportType === 'formula_stock') {
      titleText = 'Estoque Completo de Matérias-primas';
      tableHead = [['Matéria-prima', 'Fabricante', 'Estoque', 'Local', 'Status']];
      tableBody = formulas.map((formula) => [formula.name, formula.manufacturer || '-', formula.currentQty, formula.location, formula.currentQty <= 0 ? 'Esgotada' : 'Normal']);
    } else if (domain === 'formula') {
      const filteredFormulaMovements = formulaMovements.filter((movement) => {
        if (reportType === 'formula_entradas') return movement.type === 'entrada';
        if (reportType === 'formula_saidas') return movement.type === 'saida';
        return true;
      });
      titleText = reportType === 'formula_entradas' ? 'Entradas de Matérias-primas' : reportType === 'formula_saidas' ? 'Retiradas de Matérias-primas' : 'Movimentações de Matérias-primas';
      tableHead = [['Tipo', 'Matéria-prima', 'Qtd', 'Responsável', 'Destino / Motivo', 'Data']];
      tableBody = filteredFormulaMovements.map((movement) => [movement.type.toUpperCase(), movement.formulaName, movement.quantity, movement.responsibleName, movement.recipient || movement.reason || '-', new Date(movement.date).toLocaleString('pt-BR')]);
    } else if (reportType === 'full_stock') {
      titleText = 'Relatório de Estoque Completo de EPIs';
      tableHead = [['Código', 'Nome do EPI', 'Categoria', 'Estoque', 'Mínimo', 'Status', 'Local']];
      tableBody = epis.map((e) => [
        e.code,
        e.name,
        e.category,
        `${e.currentQty} ${e.unit}`,
        `${e.minQty} ${e.unit}`,
        e.status === 'normal' ? 'Normal' : e.status === 'low' ? 'Estoque Baixo' : 'Sem Estoque',
        e.location,
      ]);
    } else if (reportType === 'low_stock') {
      titleText = 'Relatório de Produtos em Estoque Baixo (Abaixo do Mínimo)';
      tableHead = [['Código', 'Nome do EPI', 'Categoria', 'Atual', 'Mínimo', 'Diferença', 'Local']];
      tableBody = epis
        .filter((e) => e.status === 'low')
        .map((e) => [
          e.code,
          e.name,
          e.category,
          `${e.currentQty} ${e.unit}`,
          `${e.minQty} ${e.unit}`,
          `-${e.minQty - e.currentQty} ${e.unit}`,
          e.location,
        ]);
    } else if (reportType === 'out_of_stock') {
      titleText = 'Relatório de Produtos Esgotados (Sem Estoque)';
      tableHead = [['Código', 'Nome do EPI', 'Categoria', 'Mínimo Necessário', 'Local', 'Fabricante']];
      tableBody = epis
        .filter((e) => e.status === 'out_of_stock')
        .map((e) => [
          e.code,
          e.name,
          e.category,
          `${e.minQty} ${e.unit}`,
          e.location,
          e.manufacturer || '-',
        ]);
    } else {
      const filteredMovs = movements.filter((m) => {
        if (reportType === 'entradas') return m.type === 'entrada';
        if (reportType === 'saidas') return m.type === 'saida';
        return true;
      });

      titleText =
        reportType === 'entradas'
          ? 'Relatório de Entradas de Estoque'
          : reportType === 'saidas'
          ? 'Relatório de Saídas de Estoque'
          : 'Relatório Completo de Movimentações';

      tableHead = [['Tipo', 'Código', 'Item', 'Qtd', 'Responsável', 'Destinatário/Motivo', 'Data']];
      tableBody = filteredMovs.map((m) => [
        m.type.toUpperCase(),
        m.epiCode,
        m.epiName,
        m.quantity,
        m.responsibleName,
        m.recipient || m.reason,
        new Date(m.date).toLocaleString('pt-BR'),
      ]);
    }

    doc.text(titleText, 14, 35);

    autoTable(doc, {
      startY: 40,
      head: tableHead,
      body: tableBody,
      theme: 'grid',
      headStyles: { fillColor: [15, 44, 89], textColor: [255, 255, 255], fontStyle: 'bold' },
      styles: { fontSize: 8, cellPadding: 2.5 },
    });

    doc.save(`FORMULA_EPI_${domain === 'formula' ? 'Formulas' : 'Relatorio'}_${reportType}_${Date.now()}.pdf`);
  };

  // Export Excel Handler
  const exportExcel = () => {
    let exportData: Record<string, any>[] = [];
    let fileName = `FORMULA_EPI_${domain === 'formula' ? 'Formulas' : ''}${reportType}_${Date.now()}`;

    if (domain === 'formula' && reportType === 'formula_stock') {
      exportData = formulas.map((formula) => ({
        'Matéria-prima': formula.name,
        Fabricante: formula.manufacturer || '',
        'Estoque Atual': formula.currentQty,
        Localização: formula.location,
        Status: formula.currentQty <= 0 ? 'Esgotada' : 'Normal',
      }));
    } else if (domain === 'formula') {
      const targetFormulaMovements = formulaMovements.filter((movement) => {
        if (reportType === 'formula_entradas') return movement.type === 'entrada';
        if (reportType === 'formula_saidas') return movement.type === 'saida';
        return true;
      });
      exportData = targetFormulaMovements.map((movement) => ({
        Tipo: movement.type.toUpperCase(), 'Matéria-prima': movement.formulaName, Quantidade: movement.quantity,
        Responsável: movement.responsibleName, 'Destino / Motivo': movement.recipient || movement.reason || '',
        'Data e Hora': new Date(movement.date).toLocaleString('pt-BR'),
      }));
    } else if (reportType === 'full_stock' || reportType === 'low_stock' || reportType === 'out_of_stock') {
      const targetItems = epis.filter((e) => {
        if (reportType === 'low_stock') return e.status === 'low';
        if (reportType === 'out_of_stock') return e.status === 'out_of_stock';
        return true;
      });

      exportData = targetItems.map((e) => ({
        Código: e.code,
        'Nome do EPI': e.name,
        Categoria: e.category,
        'Estoque Atual': e.currentQty,
        'Estoque Mínimo': e.minQty,
        Unidade: e.unit,
        Status: e.status === 'normal' ? 'Normal' : e.status === 'low' ? 'Estoque Baixo' : 'Sem Estoque',
        Localização: e.location,
        Fabricante: e.manufacturer || '',
        Observações: e.notes || '',
      }));
    } else {
      const targetMovs = movements.filter((m) => {
        if (reportType === 'entradas') return m.type === 'entrada';
        if (reportType === 'saidas') return m.type === 'saida';
        return true;
      });

      exportData = targetMovs.map((m) => ({
        ID: m.id,
        Tipo: m.type.toUpperCase(),
        'Código EPI': m.epiCode,
        'Nome EPI': m.epiName,
        Quantidade: m.quantity,
        Responsável: m.responsibleName,
        'Destinatário / Origem': m.recipient || '',
        'Motivo / Justificativa': m.reason,
        'Data e Hora': new Date(m.date).toLocaleString('pt-BR'),
      }));
    }

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Relatorio');
    XLSX.writeFile(workbook, `${fileName}.xlsx`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header Banner */}
      <div className="dash-banner fade-in">
        <h1 style={{ fontSize: 22, fontWeight: 900, color: '#fff', letterSpacing: '-0.02em', margin: '0 0 6px' }}>
          {domain === 'formula' ? 'Relatórios de Matérias-primas' : 'Central de Relatórios & Exportações'}
        </h1>
        <p style={{ fontSize: 13, color: 'rgba(203,213,225,0.75)', margin: 0 }}>
          {domain === 'formula' ? 'Exporte estoques e movimentações de matérias-primas em PDF ou Excel.' : 'Gere planilhas em Excel e relatórios executivos em PDF com um clique para auditorias e controle gerencial.'}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
        {/* Selector Card */}
        <div className="card fade-in d-1" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 800, margin: '0 0 16px' }}>Selecione o Tipo de Relatório</h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              ...(domain === 'formula' ? [
                { id: 'formula_stock', label: 'Estoque completo de matérias-primas', desc: 'Lista matérias-primas, saldos e armazenamento' },
                { id: 'formula_movements', label: 'Histórico de movimentações', desc: 'Entradas e retiradas registradas' },
                { id: 'formula_entradas', label: 'Entradas de matérias-primas', desc: 'Reposições registradas' },
                { id: 'formula_saidas', label: 'Retiradas de matérias-primas', desc: 'Saídas e destinatários' },
              ] : [
              { id: 'full_stock', label: 'Catálogo de Estoque Completo', desc: 'Lista todos os itens e saldos físicos' },
              { id: 'low_stock', label: 'Itens em Estoque Baixo', desc: 'Produtos que atingiram o limite mínimo' },
              { id: 'out_of_stock', label: 'Itens Totalmente Esgotados', desc: 'Falta crítica no almoxarifado' },
              { id: 'all_movements', label: 'Histórico Geral de Movimentações', desc: 'Registros completos de entrada e saída' },
              { id: 'entradas', label: 'Apenas Registros de Entradas', desc: 'Recebimentos e NF de fornecedores' },
              { id: 'saidas', label: 'Apenas Registros de Saídas', desc: 'Entregas para operadores e setores' },
              ]),
            ].map((opt) => {
              const isSelected = reportType === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => setReportType(opt.id as ReportType)}
                  style={{
                    display: 'flex', flexDirection: 'column', textAlign: 'left',
                    padding: '12px 14px', borderRadius: 12, border: 'none', cursor: 'pointer',
                    background: isSelected ? 'var(--navy-pale)' : 'var(--bg)',
                    borderLeft: `4px solid ${isSelected ? 'var(--navy)' : 'transparent'}`,
                    transition: 'all 200ms ease',
                  }}
                >
                  <span style={{ fontSize: 13, fontWeight: isSelected ? 800 : 600, color: isSelected ? 'var(--navy)' : 'var(--text-1)' }}>
                    {opt.label}
                  </span>
                  <span style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>{opt.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action & Preview Card */}
        <div className="card fade-in d-2" style={{ padding: 24, display: 'flex', flexDirection: 'column', justifyBetween: 'space-between' }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 800, margin: '0 0 8px' }}>Opções de Exportação</h3>
            <p style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 20 }}>
              Escolha o formato desejado para salvar o relatório selecionado.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
              <button onClick={exportPDF} className="btn btn-primary btn-lg" style={{ width: '100%', borderRadius: 14 }}>
                <FileText size={18} /> Exportar PDF
              </button>
              <button onClick={exportExcel} className="btn btn-green btn-lg" style={{ width: '100%', borderRadius: 14 }}>
                <FileSpreadsheet size={18} /> Exportar Excel
              </button>
            </div>
          </div>

          <div style={{ padding: 16, borderRadius: 12, background: 'var(--bg)', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-3)', marginBottom: 6 }}>
              Resumo dos Dados do Relatório
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-1)', fontWeight: 600 }}>
              {domain === 'formula' && reportType === 'formula_stock' && `${formulas.length} matérias-primas cadastradas no sistema.`}
              {domain === 'formula' && reportType === 'formula_movements' && `${formulaMovements.length} movimentações no histórico.`}
              {domain === 'formula' && reportType === 'formula_entradas' && `${formulaMovements.filter((movement) => movement.type === 'entrada').length} entradas registradas.`}
              {domain === 'formula' && reportType === 'formula_saidas' && `${formulaMovements.filter((movement) => movement.type === 'saida').length} retiradas registradas.`}
              {domain === 'epi' && reportType === 'full_stock' && `${epis.length} produtos cadastrados no sistema.`}
              {domain === 'epi' && reportType === 'low_stock' && `${epis.filter((e) => e.status === 'low').length} produtos abaixo do estoque mínimo.`}
              {domain === 'epi' && reportType === 'out_of_stock' && `${epis.filter((e) => e.status === 'out_of_stock').length} produtos esgotados.`}
              {domain === 'epi' && reportType === 'all_movements' && `${movements.length} movimentações no histórico.`}
              {domain === 'epi' && reportType === 'entradas' && `${movements.filter((m) => m.type === 'entrada').length} lançamentos de entrada.`}
              {domain === 'epi' && reportType === 'saidas' && `${movements.filter((m) => m.type === 'saida').length} lançamentos de saída.`}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
