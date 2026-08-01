import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { Wallet, Plus, FileText, CheckCircle2, ArrowUpRight, ArrowDownLeft, ShieldCheck } from 'lucide-react';

interface TesoreriaModuleProps {
  onOpenNuevoCobro: () => void;
  onOpenNuevoPago: () => void;
}

export const TesoreriaModule: React.FC<TesoreriaModuleProps> = ({ onOpenNuevoCobro, onOpenNuevoPago }) => {
  const { cobros, pagos, cheques, actualizarEstadoCheque } = useERP();
  const [activeSubTab, setActiveSubTab] = useState<'cobros' | 'pagos' | 'cheques'>('cobros');

  const chequesEnCartera = cheques.filter(c => c.estado === 'En Cartera');
  const totalCartera = chequesEnCartera.reduce((s, c) => s + c.monto, 0);

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Wallet className="w-5 h-5 text-emerald-600" />
            <span>Módulo de Tesorería, Cobros, Pagos & Retenciones</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Gestión de ingresos/egresos que impactan en Cuentas Corrientes, Cartera de valores y Emisión de Retenciones
          </p>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={onOpenNuevoCobro}
            className="flex items-center space-x-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Registrar Cobro</span>
          </button>
          <button
            onClick={onOpenNuevoPago}
            className="flex items-center space-x-1.5 px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Emitir Orden de Pago</span>
          </button>
        </div>
      </div>

      {/* Sub-tab Switcher */}
      <div className="flex space-x-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveSubTab('cobros')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeSubTab === 'cobros'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Recibos de Cobro ({cobros.length})
        </button>
        <button
          onClick={() => setActiveSubTab('pagos')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeSubTab === 'pagos'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Ordenes de Pago & Retenciones ({pagos.length})
        </button>
        <button
          onClick={() => setActiveSubTab('cheques')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center space-x-1.5 ${
            activeSubTab === 'cheques'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <span>Cartera de Cheques</span>
          <span className="px-1.5 py-0.5 text-[10px] bg-slate-900 text-emerald-400 rounded-full font-black">
            ${totalCartera.toLocaleString('es-AR')}
          </span>
        </button>
      </div>

      {/* SUBTAB 1: COBROS */}
      {activeSubTab === 'cobros' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-500 uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">N° Recibo</th>
                  <th className="px-4 py-3">Cliente</th>
                  <th className="px-4 py-3">Efectivo / Transf.</th>
                  <th className="px-4 py-3">Cheques Recibidos</th>
                  <th className="px-4 py-3">Retenciones</th>
                  <th className="px-4 py-3 text-right">Total Cobrado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {cobros.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                      No hay cobros registrados aún.
                    </td>
                  </tr>
                ) : (
                  cobros.map(c => {
                    const totalChq = c.formaPago.cheques.reduce((s, ch) => s + ch.monto, 0);
                    const totalRet = c.formaPago.retenciones.reduce((s, r) => s + r.monto, 0);
                    return (
                      <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3 font-medium">{c.fecha}</td>
                        <td className="px-4 py-3 font-bold text-emerald-600 dark:text-emerald-400">{c.numeroRecibo}</td>
                        <td className="px-4 py-3 font-semibold">{c.clienteRazonSocial}</td>
                        <td className="px-4 py-3">
                          ${(c.formaPago.efectivo + c.formaPago.transferencia.monto).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="px-4 py-3">${totalChq.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</td>
                        <td className="px-4 py-3">${totalRet.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</td>
                        <td className="px-4 py-3 text-right font-black text-slate-900 dark:text-white">
                          ${c.totalCobrado.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB 2: PAGOS */}
      {activeSubTab === 'pagos' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-500 uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">N° Orden Pago</th>
                  <th className="px-4 py-3">Proveedor</th>
                  <th className="px-4 py-3">Efectivo / Transf.</th>
                  <th className="px-4 py-3">Cheques Entregados</th>
                  <th className="px-4 py-3">Retenciones Practicadas</th>
                  <th className="px-4 py-3 text-right">Total Pagado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {pagos.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                      No hay órdenes de pago registradas aún.
                    </td>
                  </tr>
                ) : (
                  pagos.map(p => {
                    const totalRet = p.formaPago.retencionesEmitidas.reduce((s, r) => s + r.monto, 0);
                    const totalChq = p.formaPago.chequesPropios.reduce((s, ch) => s + ch.monto, 0);
                    return (
                      <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3 font-medium">{p.fecha}</td>
                        <td className="px-4 py-3 font-bold text-rose-600 dark:text-rose-400">{p.numeroOrdenPago}</td>
                        <td className="px-4 py-3 font-semibold">{p.proveedorRazonSocial}</td>
                        <td className="px-4 py-3">
                          ${(p.formaPago.efectivo + p.formaPago.transferencia.monto).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="px-4 py-3">${totalChq.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</td>
                        <td className="px-4 py-3 font-semibold text-amber-600">${totalRet.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</td>
                        <td className="px-4 py-3 text-right font-black text-slate-900 dark:text-white">
                          ${p.totalPagado.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB 3: CARTERA DE CHEQUES */}
      {activeSubTab === 'cheques' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="font-bold text-slate-900 dark:text-white">
              Gestión de Cartera de Cheques ({cheques.length} valores)
            </span>
            <span className="font-extrabold text-blue-600 dark:text-blue-400">
              Total en Cartera: ${totalCartera.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-500 uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3">N° Cheque</th>
                  <th className="px-4 py-3">Banco & Librador</th>
                  <th className="px-4 py-3">Fecha Vencimiento</th>
                  <th className="px-4 py-3">Origen</th>
                  <th className="px-4 py-3">Monto</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3 text-right">Cambiar Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {cheques.map(ch => (
                  <tr key={ch.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white">{ch.numero}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{ch.librador}</div>
                      <div className="text-[10px] text-slate-400">{ch.banco} (CUIT: {ch.cuitEmisor})</div>
                    </td>
                    <td className="px-4 py-3 font-medium">{ch.fechaCobro}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {ch.origen}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-black text-slate-900 dark:text-white">
                      ${ch.monto.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          ch.estado === 'En Cartera'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : ch.estado === 'Depositado'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                            : 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300'
                        }`}
                      >
                        {ch.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1">
                      {ch.estado === 'En Cartera' && (
                        <>
                          <button
                            onClick={() => actualizarEstadoCheque(ch.id, 'Depositado')}
                            className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] rounded transition-colors"
                          >
                            Depositar
                          </button>
                          <button
                            onClick={() => actualizarEstadoCheque(ch.id, 'Cobrado')}
                            className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] rounded transition-colors"
                          >
                            Cobrar por Ventanilla
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
