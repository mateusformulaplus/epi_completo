import { BusinessUnit, EPIItem } from '../types';

export interface BusinessUnitSummary {
  id: string;
  name: string;
  type: BusinessUnit['type'];
  totalProducts: number;
  totalItemsInStock: number;
  lowStockCount: number;
  outOfStockCount: number;
}

export function getBusinessUnitSummary(epis: EPIItem[], businessUnits: BusinessUnit[]): BusinessUnitSummary[] {
  const normalizedUnits = businessUnits.filter((unit) => unit.active);
  const unitsById = new Map(normalizedUnits.map((unit) => [unit.id, unit]));

  const summaries = normalizedUnits.map((unit) => {
    const unitEpis = epis.filter((epi) => epi.businessUnitId === unit.id);

    return {
      id: unit.id,
      name: unit.name,
      type: unit.type,
      totalProducts: unitEpis.length,
      totalItemsInStock: unitEpis.reduce((sum, epi) => sum + epi.currentQty, 0),
      lowStockCount: unitEpis.filter((epi) => epi.status === 'low').length,
      outOfStockCount: unitEpis.filter((epi) => epi.status === 'out_of_stock').length,
    };
  });
  // Any EPI without a businessUnitId will be considered part of the Matriz.
  const fallback = epis.filter((epi) => !epi.businessUnitId || !unitsById.has(epi.businessUnitId));
  const fallbackTotals = {
    totalProducts: fallback.length,
    totalItemsInStock: fallback.reduce((sum, epi) => sum + epi.currentQty, 0),
    lowStockCount: fallback.filter((epi) => epi.status === 'low').length,
    outOfStockCount: fallback.filter((epi) => epi.status === 'out_of_stock').length,
  };

  const matrizIndex = summaries.findIndex((s) => s.type === 'matriz' || s.id === 'matriz' || s.id === 'bu-matriz');
  if (matrizIndex >= 0) {
    // Merge fallback into existing Matriz summary
    summaries[matrizIndex] = {
      ...summaries[matrizIndex],
      totalProducts: summaries[matrizIndex].totalProducts + fallbackTotals.totalProducts,
      totalItemsInStock: summaries[matrizIndex].totalItemsInStock + fallbackTotals.totalItemsInStock,
      lowStockCount: summaries[matrizIndex].lowStockCount + fallbackTotals.lowStockCount,
      outOfStockCount: summaries[matrizIndex].outOfStockCount + fallbackTotals.outOfStockCount,
    };
  } else {
    // If no Matriz unit exists, create one and prepend it
    summaries.unshift({
      id: 'bu-matriz',
      name: 'Matriz',
      type: 'matriz',
      totalProducts: fallbackTotals.totalProducts,
      totalItemsInStock: fallbackTotals.totalItemsInStock,
      lowStockCount: fallbackTotals.lowStockCount,
      outOfStockCount: fallbackTotals.outOfStockCount,
    });
  }

  return summaries;
}
