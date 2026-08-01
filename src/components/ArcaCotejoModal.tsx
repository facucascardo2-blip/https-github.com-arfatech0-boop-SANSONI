import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { X, Upload, FileText, CheckCircle2 } from 'lucide-react';

interface ArcaCotejoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ArcaCotejoModal: React.FC<ArcaCotejoModalProps> = ({ isOpen, onClose }) => {
  const { agregarComprobantesArca } = useERP();
  const [modulo, setModulo] = useState<'VENTA' | 'COMPRA'>('VENTA');
  const [rawCsvText, setRawCsvText] = useState('');
  const [processedCount, setProcessedCount] = useState<number | null>(null);

  if (!isOpen) return null;

  const handleProcessCsv = () => {
    if (!rawCsvText.trim()) return;

    // Parse CSV lines or CSV exported from ARCA "Mis Comprobantes"
    // Expected simple CSV format: Fecha,TipoComprobante,PuntoVenta,Numero,CUIT,RazonSocial,Neto,IVA,Total
    const lines = rawCsvText.trim().split('\n');
    const records: any[] = [];

    lines.forEach((line, index) => {
      // skip header if present
      if (index === 0 && (line.toLowerCase().includes('fecha') || line.toLowerCase().includes('cuit'))) {
        return;
      }

      const cols = line.split(/[,;\t]/).map(c => c.trim().replace(/^"/, '').replace(/"$/, ''));
      if (cols.length >= 7) {
        const fecha = cols[0] || new Date().toISOString().split('T')[0];
        const tipoComprobante = cols[1] || 'Factura A';
        const puntoVenta = Number(cols[2]) || 1;
        const numeroComprobante = Number(cols[3]) || (1050 + index);
        const cuitEmisorReceptor = cols[4] || '30-11111111-9';
        const razonSocialEmisorReceptor = cols[5] || 'Empresa CUIT ' + cuitEmisorReceptor;
        const impNeto = Number(cols[6].replace(/\./g, '').replace(',', '.')) || 10000;
        const impIVA = Number(cols[7]?.replace(/\./g, '').replace(',', '.')) || impNeto * 0.21;
        const impTotal = Number(cols[8]?.replace(/\./g, '').replace(',', '.')) || impNeto + impIVA;

        records.push({
          fecha,
          tipoComprobante,
          puntoVenta,
          numeroComprobante,
          cuitEmisorReceptor,
          razonSocialEmisorReceptor,
          impNeto,
          impIVA,
          impTotal,
          cae: '74291' + Math.floor(100000000 + Math.random() * 900000000),
          tipoModulo: modulo
        });
      }
    });

    if (records.length > 0) {
      agregarComprobantesArca(records);
      setProcessedCount(records.length);
      setTimeout(() => {
        onClose();
        setRawCsvText('');
        setProcessedCount(null);
      }, 1500);
    } else {
      alert('No se pudieron detectar registros válidos en el texto pegado. Verifique el formato.');
    }
  };

  const handleCargarEjemploPendiente = () => {
    // Inject a quick sample unrecorded ARCA invoice to test immediately
    agregarComprobantesArca([
      {
        fecha: new Date().toISOString().split('T')[0],
        tipoComprobante: 'Factura A',
        puntoVenta: 1,
        numeroComprobante: 1088,
        cuitEmisorReceptor: '30-71122334-5',
        razonSocialEmisorReceptor: 'Estilo Urbano S.A.',
        impNeto: 1200000,
        impIVA: 252000,
        impTotal: 1452000,
        cae: '74291823903333',
        tipoModulo: 'VENTA'
      }
    ]);
    setProcessedCount(1);
    setTimeout(() => {
      onClose();
      setProcessedCount(null);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl shadow-2xl max-w-xl w-full border border-slate-200 dark:border-slate-800">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-base font-bold flex items-center space-x-2">
            <Upload className="w-5 h-5 text-amber-500" />
            <span>Cargar Datos Exportados de ARCA / AFIP ("Mis Comprobantes")</span>
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Seleccionar Módulo ARCA:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setModulo('VENTA')}
                className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                  modulo === 'VENTA'
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                }`}
              >
                Mis Comprobantes Emitidos (Ventas)
              </button>
              <button
                type="button"
                onClick={() => setModulo('COMPRA')}
                className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                  modulo === 'COMPRA'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                }`}
              >
                Mis Comprobantes Recibidos (Compras)
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Pegar contenido CSV / TXT descargado de AFIP / ARCA:
              </label>
              <button
                type="button"
                onClick={handleCargarEjemploPendiente}
                className="text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline"
              >
                + Cargar Comprobante Demo
              </button>
            </div>
            <textarea
              rows={6}
              value={rawCsvText}
              onChange={e => setRawCsvText(e.target.value)}
              placeholder={`Fecha,TipoComprobante,PuntoVenta,Numero,CUIT,RazonSocial,Neto,IVA,Total\n2026-07-28,Factura A,1,1050,30689451234,Supermercados El Norte,1000000,210000,1210000`}
              className="w-full text-xs font-mono p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
            />
            <p className="text-[10px] text-slate-500 mt-1">
              Formatos soportados: CSV separado por comas o tabuladores descargado de AFIP Mis Comprobantes.
            </p>
          </div>

          {processedCount !== null && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold rounded-xl flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>¡{processedCount} comprobante(s) de ARCA importado(s) exitosamente! Ejecutando cotejo...</span>
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-2">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold"
            >
              Cancelar
            </button>
            <button
              onClick={handleProcessCsv}
              className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-xs shadow-md transition-all"
            >
              Procesar e Importar para Cotejo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
