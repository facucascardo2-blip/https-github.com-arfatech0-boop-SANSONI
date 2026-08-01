import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { ShoppingBag, Plus, Search, CheckCircle2, Clock } from 'lucide-react';

interface ComprasModuleProps {
  onOpenNuevaCompra: () => void;
}

export const ComprasModule: React.FC<ComprasModuleProps> = ({ onOpenNuevaCompra }) => {
  const { facturasCompra, periodoFiltro, setPeriodoFiltro } = useERP();
  const [searchTerm, setSearchTerm] = useState('');

  const comprasFiltradas = facturasCompra.filter(f => {
    const matchesPeriod = periodoFiltro === 'TODOS' || f.periodoImpositivo === periodoFiltro;
    const matchesSearch =
      f.proveedorRazonSocial.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.proveedorCuit.includes(searchTerm) ||
      f.numeroComprobante.toString().includes(searchTerm);
    return matchesPeriod && matchesSearch;
  });

  const totalCompras = comprasFiltradas.reduce((sum, f) => sum + f.total, 0);

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <ShoppingBag className="w-5 h-5 text-indigo-600" />
            <span>Módulo de Compras & Proveedores</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Registro de comprobantes de proveedores, imputación en Cta Cte e IVA Compras
          </p>
        </div>

        <button
          onClick={onOpenNuevaCompra}
          className="flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition-all shadow-md shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Compra</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Buscar por proveedor, CUIT, nro de comprobante..."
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
            className="text-xs p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold"
          >
            <option value="2026-07">Julio 2026</option>
            <option value="2026-06">Junio 2026</option>
            <option value="TODOS">Ver Todos los Períodos</option>
          </select>
        </div>
      </div>

      {/* Purchases Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
          <span className="font-bold text-slate-700 dark:text-slate-300">
            Total Compras en Período ({comprasFiltradas.length} comprobantes):
          </span>
          <span className="text-base font-black text-indigo-600 dark:text-indigo-400">
            ${totalCompras.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Tipo & Número</th>
                <th className="px-4 py-3">Proveedor</th>
                <th className="px-4 py-3">Neto Gravado</th>
                <th className="px-4 py-3">IVA (Crédito Fiscal)</th>
                <th className="px-4 py-3">Percepciones</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3 text-right">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {comprasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                    No se encontraron comprobantes de compra cargados.
                  </td>
                </tr>
              ) : (
                comprasFiltradas.map(f => (
                  <tr key={f.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3.5 font-medium text-slate-600 dark:text-slate-300">{f.fecha}</td>
                    <td className="px-4 py-3.5 font-bold text-slate-900 dark:text-white">
                      <div>{f.tipoComprobante}</div>
                      <div className="text-[10px] text-indigo-600 dark:text-indigo-400 font-mono">
                        {f.puntoVenta.toString().padStart(4, '0')}-{f.numeroComprobante.toString().padStart(8, '0')}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-slate-900 dark:text-white">{f.proveedorRazonSocial}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">CUIT: {f.proveedorCuit}</div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                      ${(f.netoGravado21 + f.netoGravado105 + f.exento).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                      ${(f.iva21 + f.iva105).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                      ${(f.percepcionIVA + f.percepcionIIBB).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3.5 font-black text-slate-900 dark:text-white">
                      ${f.total.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          f.estado === 'Pagada'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                        }`}
                      >
                        {f.estado === 'Pagada' ? <CheckCircle2 className="w-3 h-3 mr-1" /> : <Clock className="w-3 h-3 mr-1" />}
                        {f.estado}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
