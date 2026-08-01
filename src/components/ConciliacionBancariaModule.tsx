import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { Landmark, CheckCircle2, AlertCircle, RefreshCw, Upload, Plus, Link, Unlink } from 'lucide-react';

export const ConciliacionBancariaModule: React.FC = () => {
  const {
    movimientosBanco,
    extractoBancario,
    conciliarMovimiento,
    desconciliarMovimiento,
    autoConciliarBanco,
    importarExtractoBancario
  } = useERP();

  const [rawExtractoText, setRawExtractoText] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);
  const [selectedMovInternoId, setSelectedMovInternoId] = useState<string | null>(null);

  // Calculations for Reconciliation Status
  const totalLibroBanco = movimientosBanco.reduce((s, m) => {
    return m.tipo === 'CREDITO' ? s + m.monto : s - m.monto;
  }, 1500000); // base initial balance

  const pendientesLibro = movimientosBanco.filter(m => !m.conciliado);
  const pendientesExtracto = extractoBancario.filter(e => !e.conciliado);

  const saldoUltimoExtracto = extractoBancario.length > 0
    ? extractoBancario[extractoBancario.length - 1].saldo
    : totalLibroBanco;

  const debitosPendientesAcreditar = pendientesLibro
    .filter(m => m.tipo === 'DEBITO')
    .reduce((s, m) => s + m.monto, 0);

  const creditosPendientesAcreditar = pendientesLibro
    .filter(m => m.tipo === 'CREDITO')
    .reduce((s, m) => s + m.monto, 0);

  // Calculated Reconciled Balance
  const saldoCalculadoConciliado = totalLibroBanco - debitosPendientesAcreditar + creditosPendientesAcreditar;
  const diferenciaConciliacion = Math.abs(saldoCalculadoConciliado - saldoUltimoExtracto);
  const estaConciliado = diferenciaConciliacion < 1; // less than 1 peso diff

  const handleAutoMatch = () => {
    const count = autoConciliarBanco();
    alert(`Se conciliaron automáticamente ${count} movimiento(s) con el resumen bancario.`);
  };

  const handleManualPairMatch = (extractoRowId: string) => {
    if (selectedMovInternoId) {
      conciliarMovimiento(selectedMovInternoId, extractoRowId);
      setSelectedMovInternoId(null);
    }
  };

  const handleImportExtracto = () => {
    if (!rawExtractoText.trim()) return;

    const lines = rawExtractoText.trim().split('\n');
    const rows: any[] = [];

    lines.forEach((line, index) => {
      if (index === 0 && line.toLowerCase().includes('fecha')) return;
      const cols = line.split(/[,;\t]/).map(c => c.trim());
      if (cols.length >= 4) {
        const fecha = cols[0] || new Date().toISOString().split('T')[0];
        const concepto = cols[1] || 'MOVIMIENTO BANCARIO';
        const debito = Number(cols[2]) || 0;
        const credito = Number(cols[3]) || 0;
        const saldo = Number(cols[4]) || 1500000;
        rows.push({
          fecha,
          concepto,
          referencia: 'EXT-' + Math.floor(1000 + Math.random() * 9000),
          debito,
          credito,
          saldo
        });
      }
    });

    if (rows.length > 0) {
      importarExtractoBancario(rows);
      setRawExtractoText('');
      setShowImportModal(false);
    } else {
      alert('Formato de resumen no válido.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Landmark className="w-5 h-5 text-indigo-600" />
            <span>Módulo de Conciliación Bancaria Mensual</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Cotejo entre Movimientos de Tesorería (Libro Banco) vs. Resumen Bancario oficial
          </p>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={handleAutoMatch}
            className="flex items-center space-x-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition-all shadow-md"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Auto-Conciliar Algoritmo</span>
          </button>
          <button
            onClick={() => setShowImportModal(true)}
            className="flex items-center space-x-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs transition-all border border-slate-700"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Cargar Resumen Bancario</span>
          </button>
        </div>
      </div>

      {/* Reconciliation KPI Status Card */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span className="text-xs text-slate-500 block">Saldo según Libro Banco:</span>
            <span className="text-lg font-black text-slate-900 dark:text-white">
              ${totalLibroBanco.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Movimientos Pendientes Libro:</span>
            <span className="text-lg font-bold text-amber-600">
              {pendientesLibro.length} registros
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Saldo según Resumen Bancario:</span>
            <span className="text-lg font-black text-slate-900 dark:text-white">
              ${saldoUltimoExtracto.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Estado Conciliación:</span>
            {estaConciliado ? (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                CONCILIADO OK
              </span>
            ) : (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-black bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                <AlertCircle className="w-3.5 h-3.5 mr-1" />
                Diferencia: ${diferenciaConciliacion.toFixed(2)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Side-by-side Matching Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Libro Banco Interno */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900 dark:text-white">
              1. Libro Banco Interno (Tesorería)
            </span>
            <span className="text-[10px] text-slate-500">Seleccione un ítem para matchear</span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-96 overflow-y-auto">
            {movimientosBanco.map(m => {
              const isSelected = selectedMovInternoId === m.id;
              return (
                <div
                  key={m.id}
                  onClick={() => !m.conciliado && setSelectedMovInternoId(m.id)}
                  className={`p-3 text-xs transition-colors cursor-pointer flex items-center justify-between ${
                    m.conciliado
                      ? 'bg-emerald-500/5 opacity-70'
                      : isSelected
                      ? 'bg-blue-500/20 border-l-4 border-blue-600'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">{m.concepto}</div>
                    <div className="text-[10px] text-slate-400">{m.fecha} • Ref: {m.referencia}</div>
                  </div>
                  <div className="text-right">
                    <div className={`font-black ${m.tipo === 'CREDITO' ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {m.tipo === 'CREDITO' ? '+' : '-'}${m.monto.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </div>
                    {m.conciliado ? (
                      <span className="text-[9px] font-bold text-emerald-600 flex items-center justify-end mt-0.5">
                        <CheckCircle2 className="w-3 h-3 mr-0.5" /> Conciliado
                      </span>
                    ) : (
                      <span className="text-[9px] text-amber-600 font-semibold">Pendiente</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Resumen Bancario Real (Extracto) */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900 dark:text-white">
              2. Extracto / Resumen Bancario
            </span>
            <span className="text-[10px] text-slate-500">Haga clic en el extracto para aparear</span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-96 overflow-y-auto">
            {extractoBancario.map(e => (
              <div
                key={e.id}
                onClick={() => !e.conciliado && handleManualPairMatch(e.id)}
                className={`p-3 text-xs transition-colors flex items-center justify-between ${
                  e.conciliado ? 'bg-emerald-500/5 opacity-70' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer'
                }`}
              >
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">{e.concepto}</div>
                  <div className="text-[10px] text-slate-400">{e.fecha} • Ref: {e.referencia}</div>
                </div>
                <div className="text-right">
                  <div className="font-black text-slate-900 dark:text-white">
                    {e.credito > 0 ? `+$${e.credito.toLocaleString('es-AR')}` : `-$${e.debito.toLocaleString('es-AR')}`}
                  </div>
                  {e.conciliado ? (
                    <button
                      onClick={(eStop) => {
                        eStop.stopPropagation();
                        desconciliarMovimiento(e.movimientoInternoId || '', e.id);
                      }}
                      className="text-[9px] text-rose-500 font-bold hover:underline inline-flex items-center mt-0.5"
                    >
                      <Unlink className="w-3 h-3 mr-0.5" /> Desconciliar
                    </button>
                  ) : (
                    <span className="text-[9px] text-slate-400">Clic para emparejar</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal for Importing Bank Statement Text */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 dark:border-slate-800 space-y-4 text-xs">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Cargar Filas del Resumen Bancario
            </h3>
            <p className="text-slate-500">
              Pegue las columnas del extracto bancario en formato: Fecha, Concepto, Débito, Crédito, Saldo
            </p>
            <textarea
              rows={5}
              value={rawExtractoText}
              onChange={e => setRawExtractoText(e.target.value)}
              placeholder={`2026-07-30,COMISION MANTENIMIENTO BANCARIO,1850,0,1500000`}
              className="w-full p-3 font-mono border rounded-xl bg-slate-50 dark:bg-slate-950 dark:border-slate-700"
            />
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowImportModal(false)}
                className="px-4 py-2 border rounded-xl"
              >
                Cancelar
              </button>
              <button
                onClick={handleImportExtracto}
                className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-xl"
              >
                Importar al Extracto
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
