import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { Cliente, Proveedor, MovimientoCtaCte } from '../types';
import { Users, Search, FileText, ArrowUpRight, ArrowDownLeft, Printer } from 'lucide-react';

export const CuentasCorrientesModule: React.FC = () => {
  const { clientes, proveedores, movimientosCtaCte } = useERP();
  const [activeTab, setActiveTab] = useState<'clientes' | 'proveedores'>('clientes');
  const [selectedEntidadId, setSelectedEntidadId] = useState<string | null>(clientes[0]?.id || null);
  const [searchTerm, setSearchTerm] = useState('');

  const clientesFiltrados = clientes.filter(c =>
    c.razonSocial.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.cuit.includes(searchTerm)
  );

  const proveedoresFiltrados = proveedores.filter(p =>
    p.razonSocial.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.cuit.includes(searchTerm)
  );

  const totalDeudaClientes = clientes.reduce((s, c) => s + c.saldoActual, 0);
  const totalDeudaProveedores = proveedores.reduce((s, p) => s + p.saldoActual, 0);

  // Selected Entity details
  const clienteSeleccionado = clientes.find(c => c.id === selectedEntidadId);
  const proveedorSeleccionado = proveedores.find(p => p.id === selectedEntidadId);

  // Filter ledger movements for selected entity & compute running balance
  const movimientosEntidad = movimientosCtaCte
    .filter(m => m.entidadId === selectedEntidadId)
    .sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());

  let acumulado = 0;
  const movimientosConSaldo = movimientosEntidad.map(m => {
    if (m.entidadTipo === 'CLIENTE') {
      acumulado += m.debe - m.haber;
    } else {
      acumulado += m.haber - m.debe;
    }
    return { ...m, saldoResultante: acumulado };
  });

  return (
    <div className="space-y-6">
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Users className="w-5 h-5 text-blue-600" />
            <span>Módulo de Cuentas Corrientes</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Estado de deuda de Clientes (Cobrar) y Proveedores (Pagar) con ficha de movimientos en tiempo real
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shrink-0">
          <button
            onClick={() => {
              setActiveTab('clientes');
              setSelectedEntidadId(clientes[0]?.id || null);
            }}
            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'clientes'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Cta Cte Clientes (${totalDeudaClientes.toLocaleString('es-AR')})
          </button>
          <button
            onClick={() => {
              setActiveTab('proveedores');
              setSelectedEntidadId(proveedores[0]?.id || null);
            }}
            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'proveedores'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Cta Cte Proveedores (${totalDeudaProveedores.toLocaleString('es-AR')})
          </button>
        </div>
      </div>

      {/* Main Grid: Left List of Entities, Right Ledger Statement */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Entity List Sidebar */}
        <div className="lg:col-span-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder={`Buscar ${activeTab === 'clientes' ? 'cliente' : 'proveedor'}...`}
              className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 max-h-[600px] overflow-y-auto">
            {activeTab === 'clientes' ? (
              clientesFiltrados.map(c => {
                const isSelected = c.id === selectedEntidadId;
                return (
                  <button
                    key={c.id}
                    onClick={() => setSelectedEntidadId(c.id)}
                    className={`w-full text-left p-3.5 transition-colors flex items-center justify-between ${
                      isSelected ? 'bg-blue-50/80 dark:bg-blue-950/40 border-l-4 border-blue-600' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">{c.razonSocial}</div>
                      <div className="text-[10px] text-slate-500">CUIT: {c.cuit}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-black text-blue-600 dark:text-blue-400">
                        ${c.saldoActual.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                      </div>
                      <div className="text-[9px] text-slate-400">Saldo pendiente</div>
                    </div>
                  </button>
                );
              })
            ) : (
              proveedoresFiltrados.map(p => {
                const isSelected = p.id === selectedEntidadId;
                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedEntidadId(p.id)}
                    className={`w-full text-left p-3.5 transition-colors flex items-center justify-between ${
                      isSelected ? 'bg-rose-50/80 dark:bg-rose-950/40 border-l-4 border-rose-600' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">{p.razonSocial}</div>
                      <div className="text-[10px] text-slate-500">CUIT: {p.cuit}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-black text-rose-600 dark:text-rose-400">
                        ${p.saldoActual.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                      </div>
                      <div className="text-[9px] text-slate-400">A pagar</div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Ledger Statement Panel */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col justify-between">
          <div>
            {/* Entity Summary Header */}
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  Ficha Histórica Cta Cte: {activeTab === 'clientes' ? clienteSeleccionado?.razonSocial : proveedorSeleccionado?.razonSocial}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  CUIT: {activeTab === 'clientes' ? clienteSeleccionado?.cuit : proveedorSeleccionado?.cuit} • {activeTab === 'clientes' ? clienteSeleccionado?.condicionIVA : proveedorSeleccionado?.condicionIVA}
                </p>
              </div>

              <div className="text-right">
                <span className="text-xs text-slate-500 block">Saldo Actual Acumulado:</span>
                <span className={`text-xl font-black ${activeTab === 'clientes' ? 'text-blue-600 dark:text-blue-400' : 'text-rose-600 dark:text-rose-400'}`}>
                  ${(activeTab === 'clientes' ? clienteSeleccionado?.saldoActual : proveedorSeleccionado?.saldoActual)?.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Movements Ledger Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-slate-800 text-slate-500 uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Fecha</th>
                    <th className="px-4 py-3">Operación & Comprobante</th>
                    <th className="px-4 py-3">Detalle</th>
                    <th className="px-4 py-3 text-right">Debe</th>
                    <th className="px-4 py-3 text-right">Haber</th>
                    <th className="px-4 py-3 text-right">Saldo Resultante</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {movimientosConSaldo.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                        No hay movimientos registrados para esta cuenta corriente.
                      </td>
                    </tr>
                  ) : (
                    movimientosConSaldo.map(m => (
                      <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3 font-medium">{m.fecha}</td>
                        <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                          <div>{m.comprobanteReferencia}</div>
                          <div className="text-[10px] text-slate-400">{m.tipoOperacion}</div>
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{m.observaciones}</td>
                        <td className="px-4 py-3 text-right font-medium">
                          {m.debe > 0 ? `$${m.debe.toLocaleString('es-AR', { minimumFractionDigits: 2 })}` : '-'}
                        </td>
                        <td className="px-4 py-3 text-right font-medium">
                          {m.haber > 0 ? `$${m.haber.toLocaleString('es-AR', { minimumFractionDigits: 2 })}` : '-'}
                        </td>
                        <td className="px-4 py-3 text-right font-black text-slate-900 dark:text-white">
                          ${m.saldoResultante.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
