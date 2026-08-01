import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { FacturaVenta } from '../types';
import { FacturaPrintModal } from './FacturaPrintModal';
import {
  Plus,
  Search,
  Eye,
  FileCheck,
  CheckCircle2,
  Clock,
  Download
} from 'lucide-react';

interface VentasModuleProps {
  onOpenNuevaFactura: () => void;
}

export const VentasModule: React.FC<VentasModuleProps> = ({ onOpenNuevaFactura }) => {
  const { facturasVenta, periodoFiltro, setPeriodoFiltro } = useERP();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFacturaPrint, setSelectedFacturaPrint] = useState<FacturaVenta | null>(null);

  const facturasFiltradas = facturasVenta.filter(f => {
    const matchesPeriod = periodoFiltro === 'TODOS' || f.periodoImpositivo === periodoFiltro;
    const matchesSearch =
      f.clienteRazonSocial.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.clienteCuit.includes(searchTerm) ||
      f.numeroComprobante.toString().includes(searchTerm) ||
      f.cae.includes(searchTerm);
    return matchesPeriod && matchesSearch;
  });

  const totalVentasFiltradas = facturasFiltradas.reduce((sum, f) => sum + f.total, 0);

  return (
    <div className="space-y-6">
      {/* Module Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <FileCheck className="w-5 h-5 text-blue-600" />
            <span>Módulo de Ventas & Facturación Electrónica</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Registro y emisión de Facturas A, B, C y Notas de Crédito con CAE AFIP / ARCA
          </p>
        </div>

        <button
          onClick={onOpenNuevaFactura}
          className="flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition-all shadow-md shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva Factura de Venta</span>
        </button>
      </div>

      {/* Filter and Search Controls */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Buscar por cliente, CUIT, comprobante..."
            className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
          />
        </div>

        <div className="flex items-center space-x-3 w-full md:w-auto justify-end">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 whitespace-nowrap">
            Período Fiscal:
          </label>
          <select
            value={periodoFiltro}
            onChange={e => setPeriodoFiltro(e.target.value)}
            className="text-xs p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
          >
            <option value="2026-07">Julio 2026</option>
            <option value="2026-06">Junio 2026</option>
            <option value="2026-05">Mayo 2026</option>
            <option value="TODOS">Ver Todos los Períodos</option>
          </select>
        </div>
      </div>

      {/* Sales Invoices Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
          <span className="font-bold text-slate-700 dark:text-slate-300">
            Total Facturado en Período ({facturasFiltradas.length} comprobantes):
          </span>
          <span className="text-base font-black text-blue-600 dark:text-blue-400">
            ${totalVentasFiltradas.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Tipo & Número</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Neto Gravado</th>
                <th className="px-4 py-3">IVA 21% / 10.5%</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">CAE AFIP</th>
                <th className="px-4 py-3 text-center">Estado</th>
                <th className="px-4 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {facturasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-slate-400">
                    No se encontraron facturas de venta para los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                facturasFiltradas.map(f => (
                  <tr key={f.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3.5 font-medium text-slate-600 dark:text-slate-300">{f.fecha}</td>
                    <td className="px-4 py-3.5 font-bold text-slate-900 dark:text-white">
                      <div>{f.tipoComprobante}</div>
                      <div className="text-[10px] text-blue-600 dark:text-blue-400 font-mono">
                        {f.puntoVenta.toString().padStart(4, '0')}-{f.numeroComprobante.toString().padStart(8, '0')}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-slate-900 dark:text-white">{f.clienteRazonSocial}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">CUIT: {f.clienteCuit}</div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                      ${(f.subtotalNeto21 + f.subtotalNeto105 + f.subtotalExento).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                      ${(f.iva21 + f.iva105).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3.5 font-black text-slate-900 dark:text-white">
                      ${f.total.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                      <div>{f.cae}</div>
                      <div className="text-[9px] text-slate-400">Venc: {f.vencimientoCAE}</div>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          f.estado === 'Pagada'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : f.estado === 'Parcialmente Pagada'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                        }`}
                      >
                        {f.estado === 'Pagada' && <CheckCircle2 className="w-3 h-3 mr-1" />}
                        {f.estado === 'Parcialmente Pagada' && <Clock className="w-3 h-3 mr-1" />}
                        {f.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        onClick={() => setSelectedFacturaPrint(f)}
                        className="p-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg transition-colors inline-flex items-center space-x-1"
                        title="Ver Comprobante Imprimible AFIP"
                      >
                        <Eye className="w-4 h-4 text-blue-600" />
                        <span className="text-[10px] font-bold">Ver / PDF</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Print View Modal */}
      <FacturaPrintModal
        factura={selectedFacturaPrint}
        onClose={() => setSelectedFacturaPrint(null)}
      />
    </div>
  );
};
