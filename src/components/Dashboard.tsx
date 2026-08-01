import React from 'react';
import { useERP } from '../context/ERPContext';
import { ActiveModule } from './Navbar';
import {
  TrendingUp,
  TrendingDown,
  Clock,
  Wallet,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  ArrowRight,
  PlusCircle,
  FileText
} from 'lucide-react';

interface DashboardProps {
  setActiveModule: (module: ActiveModule) => void;
  onOpenNuevaFacturaVenta: () => void;
  onOpenNuevaFacturaCompra: () => void;
  onOpenNuevoCobro: () => void;
  onOpenNuevoPago: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  setActiveModule,
  onOpenNuevaFacturaVenta,
  onOpenNuevaFacturaCompra,
  onOpenNuevoCobro,
  onOpenNuevoPago
}) => {
  const {
    facturasVenta,
    facturasCompra,
    clientes,
    proveedores,
    cheques,
    getCotejoARCA,
    periodoFiltro
  } = useERP();

  // Calculations for current period (e.g., 2026-07)
  const ventasPeriodo = facturasVenta.filter(f => f.periodoImpositivo === periodoFiltro);
  const comprasPeriodo = facturasCompra.filter(f => f.periodoImpositivo === periodoFiltro);

  const totalVentasPeriodo = ventasPeriodo.reduce((sum, f) => sum + f.total, 0);
  const totalComprasPeriodo = comprasPeriodo.reduce((sum, f) => sum + f.total, 0);

  const debitoFiscalIVA = ventasPeriodo.reduce((sum, f) => sum + f.iva21 + f.iva105, 0);
  const creditoFiscalIVA = comprasPeriodo.reduce((sum, f) => sum + f.iva21 + f.iva105, 0);
  const posicionIVA = debitoFiscalIVA - creditoFiscalIVA; // Positivo = Saldo a Pagar a AFIP, Negativo = Saldo a Favor

  const totalPorCobrarClientes = clientes.reduce((sum, c) => sum + c.saldoActual, 0);
  const totalPorPagarProveedores = proveedores.reduce((sum, p) => sum + p.saldoActual, 0);

  const chequesEnCartera = cheques.filter(c => c.estado === 'En Cartera');
  const totalChequesCartera = chequesEnCartera.reduce((sum, c) => sum + c.monto, 0);

  // Cotejo ARCA Status
  const arcaResultados = getCotejoARCA();
  const faltantesSistema = arcaResultados.filter(r => r.estadoCotejo === 'FALTA_EN_SISTEMA');

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-sm border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Panel de Control & Resumen General</h2>
          <p className="text-xs text-slate-400 mt-1">
            Gestión de Ventas, Compras, Subdiarios IVA, Conciliación ARCA y Tesorería • Período actual: <span className="font-semibold text-blue-400">{periodoFiltro}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenNuevaFacturaVenta}
            className="flex items-center space-x-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold transition-all shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Nueva Venta</span>
          </button>
          <button
            onClick={onOpenNuevaFacturaCompra}
            className="flex items-center space-x-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition-all border border-slate-700"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Registrar Compra</span>
          </button>
          <button
            onClick={onOpenNuevoCobro}
            className="flex items-center space-x-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold transition-all"
          >
            <Wallet className="w-4 h-4" />
            <span>Cobrar</span>
          </button>
          <button
            onClick={onOpenNuevoPago}
            className="flex items-center space-x-1.5 px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-semibold transition-all"
          >
            <Wallet className="w-4 h-4" />
            <span>Pagar</span>
          </button>
        </div>
      </div>

      {/* ARCA Audit Alert Notification (If missing invoices detected) */}
      {faltantesSistema.length > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-xl flex items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-amber-500/20 text-amber-500 rounded-lg">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-amber-900 dark:text-amber-200">
                ¡Atención Impositiva! {faltantesSistema.length} comprobante(s) registrado(s) en ARCA / AFIP no figuran en el sistema
              </h3>
              <p className="text-xs text-amber-700 dark:text-amber-300 mt-0.5">
                Revise el módulo de Cotejo ARCA para importar las facturas faltantes y mantener la contabilidad al día.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveModule('impositivo')}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-amber-500 text-slate-950 font-bold rounded-lg text-xs hover:bg-amber-400 transition-colors shrink-0"
          >
            <span>Ir a Cotejo ARCA</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Key Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Ventas Mes */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Ventas del Mes</span>
            <div className="p-2 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-xl">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            ${totalVentasPeriodo.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {ventasPeriodo.length} comprobante(s) emitidos
          </p>
        </div>

        {/* Card 2: Compras Mes */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Compras del Mes</span>
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            ${totalComprasPeriodo.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {comprasPeriodo.length} comprobante(s) recibidos
          </p>
        </div>

        {/* Card 3: Saldo Cta Cte Clientes (Por Cobrar) */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Por Cobrar (Clientes)</span>
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
            ${totalPorCobrarClientes.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Saldo total en cuenta corriente
          </p>
        </div>

        {/* Card 4: Saldo Cta Cte Proveedores (Por Pagar) */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Por Pagar (Proveedores)</span>
            <div className="p-2 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-xl">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-rose-600 dark:text-rose-400">
            ${totalPorPagarProveedores.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Deuda total acumulada con proveedores
          </p>
        </div>
      </div>

      {/* Sub-section: IVA Position & Cheques en Cartera */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Fiscal Summary Card */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <FileCheck className="w-4 h-4 text-blue-500" />
                <span>Posición de IVA Estimada ({periodoFiltro})</span>
              </h3>
              <p className="text-xs text-slate-500">Resultado preliminar del Libro IVA Ventas vs Compras</p>
            </div>
            <button
              onClick={() => setActiveModule('impositivo')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center space-x-1"
            >
              <span>Libros IVA</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400">Débito Fiscal IVA (Ventas):</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                + ${debitoFiscalIVA.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400">Crédito Fiscal IVA (Compras):</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                - ${creditoFiscalIVA.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                {posicionIVA >= 0 ? 'Saldo a Pagar a AFIP / ARCA:' : 'Saldo a Favor Técnico:'}
              </span>
              <span className={`text-base font-black ${posicionIVA >= 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                ${Math.abs(posicionIVA).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>

        {/* Portfolio Checks Summary Card */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <FileText className="w-4 h-4 text-emerald-500" />
                <span>Cartera de Cheques de Terceros</span>
              </h3>
              <p className="text-xs text-slate-500">Valores a depositar o endosar a proveedores</p>
            </div>
            <button
              onClick={() => setActiveModule('tesoreria')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center space-x-1"
            >
              <span>Ver Cartera</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 block">Total en Cartera ({chequesEnCartera.length} cheques):</span>
              <span className="text-2xl font-black text-slate-900 dark:text-white">
                ${totalChequesCartera.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl text-emerald-600 dark:text-emerald-400 text-xs font-bold">
              Disponibles para Pago
            </div>
          </div>
        </div>
      </div>

      {/* Recent Invoices Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Últimas Facturas de Venta Emitidas</h3>
          <button
            onClick={() => setActiveModule('ventas')}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Ver todas las ventas ({facturasVenta.length})
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="px-5 py-3">Fecha</th>
                <th className="px-5 py-3">Comprobante</th>
                <th className="px-5 py-3">Cliente</th>
                <th className="px-5 py-3">Neto</th>
                <th className="px-5 py-3">IVA</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3 text-right">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {facturasVenta.slice(0, 5).map((f) => (
                <tr key={f.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-5 py-3.5 font-medium text-slate-600 dark:text-slate-300">{f.fecha}</td>
                  <td className="px-5 py-3.5 font-bold text-slate-900 dark:text-white">
                    {f.tipoComprobante} {f.puntoVenta.toString().padStart(4, '0')}-{f.numeroComprobante.toString().padStart(8, '0')}
                  </td>
                  <td className="px-5 py-3.5 text-slate-700 dark:text-slate-300">
                    <div className="font-semibold">{f.clienteRazonSocial}</div>
                    <div className="text-[10px] text-slate-400">CUIT: {f.clienteCuit}</div>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600 dark:text-slate-400">
                    ${(f.subtotalNeto21 + f.subtotalNeto105 + f.subtotalExento).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600 dark:text-slate-400">
                    ${(f.iva21 + f.iva105).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-5 py-3.5 font-black text-slate-900 dark:text-white">
                    ${f.total.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        f.estado === 'Pagada'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      }`}
                    >
                      {f.estado === 'Pagada' && <CheckCircle2 className="w-3 h-3 mr-1" />}
                      {f.estado}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
