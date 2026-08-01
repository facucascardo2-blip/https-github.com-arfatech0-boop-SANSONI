import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { ArcaCotejoModal } from './ArcaCotejoModal';
import {
  FileSpreadsheet,
  Download,
  Upload,
  AlertTriangle,
  CheckCircle2,
  FileText,
  RefreshCw,
  PlusCircle,
  HelpCircle
} from 'lucide-react';

export const ImpositivoModule: React.FC = () => {
  const {
    facturasVenta,
    facturasCompra,
    getCotejoARCA,
    importarFacturaArcaASistema,
    periodoFiltro,
    setPeriodoFiltro
  } = useERP();

  const [activeSubTab, setActiveSubTab] = useState<'iva-ventas' | 'iva-compras' | 'afip-export' | 'cotejo-arca'>('iva-ventas');
  const [isArcaModalOpen, setIsArcaModalOpen] = useState(false);

  // Filter Sales & Purchases for selected period
  const ventasPeriodo = facturasVenta.filter(f => periodoFiltro === 'TODOS' || f.periodoImpositivo === periodoFiltro);
  const comprasPeriodo = facturasCompra.filter(f => periodoFiltro === 'TODOS' || f.periodoImpositivo === periodoFiltro);

  // Totals Libro IVA Ventas
  const totalNeto21Ventas = ventasPeriodo.reduce((s, f) => s + f.subtotalNeto21, 0);
  const totalNeto105Ventas = ventasPeriodo.reduce((s, f) => s + f.subtotalNeto105, 0);
  const totalExentoVentas = ventasPeriodo.reduce((s, f) => s + f.subtotalExento, 0);
  const totalIva21Ventas = ventasPeriodo.reduce((s, f) => s + f.iva21, 0);
  const totalIva105Ventas = ventasPeriodo.reduce((s, f) => s + f.iva105, 0);
  const totalPercepcionVentas = ventasPeriodo.reduce((s, f) => s + f.percepcionIIBB, 0);
  const totalVentasGeneral = ventasPeriodo.reduce((s, f) => s + f.total, 0);

  // Totals Libro IVA Compras
  const totalNeto21Compras = comprasPeriodo.reduce((s, f) => s + f.netoGravado21, 0);
  const totalNeto105Compras = comprasPeriodo.reduce((s, f) => s + f.netoGravado105, 0);
  const totalExentoCompras = comprasPeriodo.reduce((s, f) => s + f.exento, 0);
  const totalIva21Compras = comprasPeriodo.reduce((s, f) => s + f.iva21, 0);
  const totalIva105Compras = comprasPeriodo.reduce((s, f) => s + f.iva105, 0);
  const totalPercepcionCompras = comprasPeriodo.reduce((s, f) => s + f.percepcionIVA + f.percepcionIIBB, 0);
  const totalComprasGeneral = comprasPeriodo.reduce((s, f) => s + f.total, 0);

  // Cotejo ARCA
  const arcaResultados = getCotejoARCA();
  const faltantesSistema = arcaResultados.filter(r => r.estadoCotejo === 'FALTA_EN_SISTEMA');

  // Helper to generate & download AFIP Digital Text files (RG 4597/2019)
  const downloadAfipFile = (type: 'VENTAS_CBTE' | 'VENTAS_ALICUOTAS' | 'COMPRAS_CBTE' | 'COMPRAS_ALICUOTAS') => {
    let content = '';
    let filename = '';

    if (type === 'VENTAS_CBTE') {
      filename = `LIBRO_IVA_DIGITAL_VENTAS_CBTE_${periodoFiltro}.txt`;
      // AFIP fixed-width format layout mock
      content = ventasPeriodo.map(f => {
        const fecha = f.fecha.replace(/-/g, '');
        const tipoNum = f.tipoComprobante.includes('A') ? '001' : f.tipoComprobante.includes('B') ? '006' : '011';
        const ptoVta = f.puntoVenta.toString().padStart(5, '0');
        const cbteNro = f.numeroComprobante.toString().padStart(20, '0');
        const cuitClean = f.clienteCuit.replace(/\D/g, '').padStart(20, '0');
        const razonSocialPadded = f.clienteRazonSocial.padEnd(30, ' ').substring(0, 30);
        const totalPadded = Math.round(f.total * 100).toString().padStart(15, '0');
        return `${fecha}${tipoNum}${ptoVta}${cbteNro}${cuitClean}${razonSocialPadded}${totalPadded}PES0001000000`;
      }).join('\n');
    } else if (type === 'VENTAS_ALICUOTAS') {
      filename = `LIBRO_IVA_DIGITAL_VENTAS_ALICUOTAS_${periodoFiltro}.txt`;
      content = ventasPeriodo.map(f => {
        const tipoNum = f.tipoComprobante.includes('A') ? '001' : f.tipoComprobante.includes('B') ? '006' : '011';
        const ptoVta = f.puntoVenta.toString().padStart(5, '0');
        const cbteNro = f.numeroComprobante.toString().padStart(20, '0');
        const netoPadded = Math.round((f.subtotalNeto21 + f.subtotalNeto105) * 100).toString().padStart(15, '0');
        const codigoAlicuota = '0005'; // 21%
        const ivaPadded = Math.round((f.iva21 + f.iva105) * 100).toString().padStart(15, '0');
        return `${tipoNum}${ptoVta}${cbteNro}${netoPadded}${codigoAlicuota}${ivaPadded}`;
      }).join('\n');
    } else if (type === 'COMPRAS_CBTE') {
      filename = `LIBRO_IVA_DIGITAL_COMPRAS_CBTE_${periodoFiltro}.txt`;
      content = comprasPeriodo.map(f => {
        const fecha = f.fecha.replace(/-/g, '');
        const tipoNum = f.tipoComprobante.includes('A') ? '001' : f.tipoComprobante.includes('B') ? '006' : '011';
        const ptoVta = f.puntoVenta.toString().padStart(5, '0');
        const cbteNro = f.numeroComprobante.toString().padStart(20, '0');
        const cuitClean = f.proveedorCuit.replace(/\D/g, '').padStart(20, '0');
        const totalPadded = Math.round(f.total * 100).toString().padStart(15, '0');
        return `${fecha}${tipoNum}${ptoVta}${cbteNro}${cuitClean}${totalPadded}`;
      }).join('\n');
    } else {
      filename = `LIBRO_IVA_DIGITAL_COMPRAS_ALICUOTAS_${periodoFiltro}.txt`;
      content = comprasPeriodo.map(f => {
        const tipoNum = f.tipoComprobante.includes('A') ? '001' : f.tipoComprobante.includes('B') ? '006' : '011';
        const ptoVta = f.puntoVenta.toString().padStart(5, '0');
        const cbteNro = f.numeroComprobante.toString().padStart(20, '0');
        const netoPadded = Math.round(f.netoGravado21 * 100).toString().padStart(15, '0');
        const ivaPadded = Math.round(f.iva21 * 100).toString().padStart(15, '0');
        return `${tipoNum}${ptoVta}${cbteNro}${netoPadded}0005${ivaPadded}`;
      }).join('\n');
    }

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <FileSpreadsheet className="w-5 h-5 text-amber-500" />
            <span>Módulo Impositivo, Libros IVA & Control ARCA / AFIP</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Emisión de Libro IVA Ventas/Compras, Archivos Digitales AFIP y Auditoría de comprobantes ARCA
          </p>
        </div>

        <div className="flex items-center space-x-3 shrink-0">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Período Fiscal:
          </label>
          <select
            value={periodoFiltro}
            onChange={e => setPeriodoFiltro(e.target.value)}
            className="text-xs p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-bold text-slate-900 dark:text-white"
          >
            <option value="2026-07">Julio 2026</option>
            <option value="2026-06">Junio 2026</option>
            <option value="TODOS">Todos los Períodos</option>
          </select>
        </div>
      </div>

      {/* Sub-tabs Navigation */}
      <div className="flex space-x-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveSubTab('iva-ventas')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeSubTab === 'iva-ventas'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Subdiario Libro IVA Ventas
        </button>
        <button
          onClick={() => setActiveSubTab('iva-compras')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeSubTab === 'iva-compras'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Subdiario Libro IVA Compras
        </button>
        <button
          onClick={() => setActiveSubTab('afip-export')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeSubTab === 'afip-export'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Archivos AFIP / Libro IVA Digital
        </button>
        <button
          onClick={() => setActiveSubTab('cotejo-arca')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center space-x-1.5 ${
            activeSubTab === 'cotejo-arca'
              ? 'bg-amber-500 text-slate-950 shadow-sm font-extrabold'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <span>Control & Cotejo ARCA / AFIP</span>
          {faltantesSistema.length > 0 && (
            <span className="px-1.5 py-0.5 text-[10px] bg-slate-950 text-amber-400 font-extrabold rounded-full">
              {faltantesSistema.length}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: LIBRO IVA VENTAS */}
      {activeSubTab === 'iva-ventas' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-slate-500 block text-[11px]">Neto Gravado (21% + 10.5%):</span>
              <span className="text-base font-black text-slate-900 dark:text-white">
                ${(totalNeto21Ventas + totalNeto105Ventas).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-slate-500 block text-[11px]">Débito Fiscal IVA Total:</span>
              <span className="text-base font-black text-blue-600 dark:text-blue-400">
                ${(totalIva21Ventas + totalIva105Ventas).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-slate-500 block text-[11px]">Percepciones IIBB:</span>
              <span className="text-base font-black text-slate-900 dark:text-white">
                ${totalPercepcionVentas.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-slate-500 block text-[11px]">Total Facturado Ventas:</span>
              <span className="text-base font-black text-emerald-600 dark:text-emerald-400">
                ${totalVentasGeneral.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                Libro Subdiario de IVA Ventas ({ventasPeriodo.length} registros)
              </span>
              <button
                onClick={() => downloadAfipFile('VENTAS_CBTE')}
                className="flex items-center space-x-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Exportar Reporte TXT</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-500 uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-3 py-2.5">Fecha</th>
                    <th className="px-3 py-2.5">Comprobante</th>
                    <th className="px-3 py-2.5">CUIT</th>
                    <th className="px-3 py-2.5">Cliente / Razón Social</th>
                    <th className="px-3 py-2.5">Cond. IVA</th>
                    <th className="px-3 py-2.5 text-right">Neto 21%</th>
                    <th className="px-3 py-2.5 text-right">IVA 21%</th>
                    <th className="px-3 py-2.5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {ventasPeriodo.map(v => (
                    <tr key={v.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-3 py-2 font-medium">{v.fecha}</td>
                      <td className="px-3 py-2 font-bold">{v.tipoComprobante} {v.puntoVenta.toString().padStart(4, '0')}-{v.numeroComprobante.toString().padStart(8, '0')}</td>
                      <td className="px-3 py-2 font-mono text-[11px]">{v.clienteCuit}</td>
                      <td className="px-3 py-2 font-semibold">{v.clienteRazonSocial}</td>
                      <td className="px-3 py-2 text-slate-500">{v.clienteCondicionIVA}</td>
                      <td className="px-3 py-2 text-right">${v.subtotalNeto21.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</td>
                      <td className="px-3 py-2 text-right font-bold text-blue-600 dark:text-blue-400">${v.iva21.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</td>
                      <td className="px-3 py-2 text-right font-black">${v.total.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LIBRO IVA COMPRAS */}
      {activeSubTab === 'iva-compras' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-slate-500 block text-[11px]">Neto Gravado Compras:</span>
              <span className="text-base font-black text-slate-900 dark:text-white">
                ${(totalNeto21Compras + totalNeto105Compras).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-slate-500 block text-[11px]">Crédito Fiscal IVA Total:</span>
              <span className="text-base font-black text-indigo-600 dark:text-indigo-400">
                ${(totalIva21Compras + totalIva105Compras).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-slate-500 block text-[11px]">Percepciones Cargas Tributarias:</span>
              <span className="text-base font-black text-slate-900 dark:text-white">
                ${totalPercepcionCompras.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-slate-500 block text-[11px]">Total Compras Registradas:</span>
              <span className="text-base font-black text-indigo-600 dark:text-indigo-400">
                ${totalComprasGeneral.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                Libro Subdiario de IVA Compras ({comprasPeriodo.length} registros)
              </span>
              <button
                onClick={() => downloadAfipFile('COMPRAS_CBTE')}
                className="flex items-center space-x-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Exportar Reporte TXT</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-500 uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-3 py-2.5">Fecha</th>
                    <th className="px-3 py-2.5">Comprobante</th>
                    <th className="px-3 py-2.5">CUIT</th>
                    <th className="px-3 py-2.5">Proveedor</th>
                    <th className="px-3 py-2.5 text-right">Neto 21%</th>
                    <th className="px-3 py-2.5 text-right">IVA 21%</th>
                    <th className="px-3 py-2.5 text-right">Percepciones</th>
                    <th className="px-3 py-2.5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {comprasPeriodo.map(c => (
                    <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-3 py-2 font-medium">{c.fecha}</td>
                      <td className="px-3 py-2 font-bold">{c.tipoComprobante} {c.puntoVenta.toString().padStart(4, '0')}-{c.numeroComprobante.toString().padStart(8, '0')}</td>
                      <td className="px-3 py-2 font-mono text-[11px]">{c.proveedorCuit}</td>
                      <td className="px-3 py-2 font-semibold">{c.proveedorRazonSocial}</td>
                      <td className="px-3 py-2 text-right">${c.netoGravado21.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</td>
                      <td className="px-3 py-2 text-right font-bold text-indigo-600 dark:text-indigo-400">${c.iva21.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</td>
                      <td className="px-3 py-2 text-right">${(c.percepcionIVA + c.percepcionIIBB).toLocaleString('es-AR', { minimumFractionDigits: 2 })}</td>
                      <td className="px-3 py-2 text-right font-black">${c.total.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: AFIP EXPORTS */}
      {activeSubTab === 'afip-export' && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <Download className="w-5 h-5 text-emerald-600" />
              <span>Generación de Archivos de Carga Masiva AFIP / ARCA (Libro IVA Digital - RG 4597/19)</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Descargue directamente los archivos .TXT reglamentarios con formato de ancho fijo listos para subir al servicio "Portal IVA Digital / CITI" de la AFIP.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Ventas Box */}
            <div className="p-5 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-2xl space-y-3">
              <h4 className="text-sm font-bold text-blue-900 dark:text-blue-300">
                1. Libro IVA Digital - Ventas ({ventasPeriodo.length} comprobantes)
              </h4>
              <p className="text-xs text-blue-700 dark:text-blue-400">
                Archivos correspondientes a los comprobantes de ventas emitidos en el período {periodoFiltro}.
              </p>
              <div className="space-y-2 pt-2">
                <button
                  onClick={() => downloadAfipFile('VENTAS_CBTE')}
                  className="w-full flex items-center justify-between p-3 bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-700 rounded-xl hover:bg-blue-50 transition-colors text-xs font-bold text-slate-800 dark:text-slate-100"
                >
                  <span>LIBRO_IVA_DIGITAL_VENTAS_CBTE.txt</span>
                  <Download className="w-4 h-4 text-blue-600" />
                </button>
                <button
                  onClick={() => downloadAfipFile('VENTAS_ALICUOTAS')}
                  className="w-full flex items-center justify-between p-3 bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-700 rounded-xl hover:bg-blue-50 transition-colors text-xs font-bold text-slate-800 dark:text-slate-100"
                >
                  <span>LIBRO_IVA_DIGITAL_VENTAS_ALICUOTAS.txt</span>
                  <Download className="w-4 h-4 text-blue-600" />
                </button>
              </div>
            </div>

            {/* Compras Box */}
            <div className="p-5 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-800 rounded-2xl space-y-3">
              <h4 className="text-sm font-bold text-indigo-900 dark:text-indigo-300">
                2. Libro IVA Digital - Compras ({comprasPeriodo.length} comprobantes)
              </h4>
              <p className="text-xs text-indigo-700 dark:text-indigo-400">
                Archivos correspondientes a las facturas de proveedores recibidas en el período {periodoFiltro}.
              </p>
              <div className="space-y-2 pt-2">
                <button
                  onClick={() => downloadAfipFile('COMPRAS_CBTE')}
                  className="w-full flex items-center justify-between p-3 bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700 rounded-xl hover:bg-indigo-50 transition-colors text-xs font-bold text-slate-800 dark:text-slate-100"
                >
                  <span>LIBRO_IVA_DIGITAL_COMPRAS_CBTE.txt</span>
                  <Download className="w-4 h-4 text-indigo-600" />
                </button>
                <button
                  onClick={() => downloadAfipFile('COMPRAS_ALICUOTAS')}
                  className="w-full flex items-center justify-between p-3 bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700 rounded-xl hover:bg-indigo-50 transition-colors text-xs font-bold text-slate-800 dark:text-slate-100"
                >
                  <span>LIBRO_IVA_DIGITAL_COMPRAS_ALICUOTAS.txt</span>
                  <Download className="w-4 h-4 text-indigo-600" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: COTEJO ARCA vs SISTEMA */}
      {activeSubTab === 'cotejo-arca' && (
        <div className="space-y-6">
          <div className="bg-amber-500/10 border border-amber-500/30 p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-amber-900 dark:text-amber-200 flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>Auditoría & Control AFIP / ARCA ("Mis Comprobantes" vs Sistema)</span>
              </h3>
              <p className="text-xs text-amber-800 dark:text-amber-300 mt-1">
                Compara automáticamente los registros oficializados en el portal de la ARCA contra la contabilidad de la empresa para detectar omisiones o diferencias de facturación.
              </p>
            </div>

            <button
              onClick={() => setIsArcaModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition-all shadow shrink-0"
            >
              <Upload className="w-4 h-4" />
              <span>Cargar CSV / Datos ARCA</span>
            </button>
          </div>

          {/* Results Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900 dark:text-white">
                Resultado del Cotejo ({arcaResultados.length} comprobantes verificados)
              </span>
              <span className="text-slate-500 text-[11px]">
                {faltantesSistema.length} comprobante(s) pendiente(s) de cargar en sistema
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-500 uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Fecha ARCA</th>
                    <th className="px-4 py-3">Comprobante</th>
                    <th className="px-4 py-3">CUIT & Razón Social</th>
                    <th className="px-4 py-3">Monto ARCA</th>
                    <th className="px-4 py-3">Monto Sistema</th>
                    <th className="px-4 py-3">Estado Cotejo</th>
                    <th className="px-4 py-3 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {arcaResultados.map((res, i) => (
                    <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3 font-medium">{res.arca.fecha}</td>
                      <td className="px-4 py-3 font-bold">
                        <div>{res.arca.tipoComprobante}</div>
                        <div className="text-[10px] text-slate-400">
                          {res.arca.puntoVenta.toString().padStart(4, '0')}-{res.arca.numeroComprobante.toString().padStart(8, '0')}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900 dark:text-white">{res.arca.razonSocialEmisorReceptor}</div>
                        <div className="text-[10px] text-slate-400">CUIT: {res.arca.cuitEmisorReceptor}</div>
                      </td>
                      <td className="px-4 py-3 font-bold">${res.arca.impTotal.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</td>
                      <td className="px-4 py-3 font-bold">
                        {res.sistemaMatch
                          ? `$${res.sistemaMatch.total.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`
                          : <span className="text-rose-500 italic">No registrado</span>}
                      </td>
                      <td className="px-4 py-3">
                        {res.estadoCotejo === 'COINCIDENCIA_EXACTA' && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            Coincidencia
                          </span>
                        )}
                        {res.estadoCotejo === 'FALTA_EN_SISTEMA' && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            Falta Cargar en Empresa
                          </span>
                        )}
                        {res.estadoCotejo === 'DIFERENCIA_MONTO' && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
                            Diferencia de Monto (${res.diferencia?.toFixed(2)})
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {res.estadoCotejo === 'FALTA_EN_SISTEMA' && (
                          <button
                            onClick={() => importarFacturaArcaASistema(res.arca)}
                            className="flex items-center space-x-1 px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] rounded-lg transition-all ml-auto"
                          >
                            <PlusCircle className="w-3.5 h-3.5" />
                            <span>Importar a Sistema</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Arca Import Modal */}
      <ArcaCotejoModal
        isOpen={isArcaModalOpen}
        onClose={() => setIsArcaModalOpen(false)}
      />
    </div>
  );
};
