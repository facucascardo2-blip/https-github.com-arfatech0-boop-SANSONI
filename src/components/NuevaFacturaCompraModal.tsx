import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { TipoComprobante } from '../types';
import { X, ShoppingBag } from 'lucide-react';

interface NuevaFacturaCompraModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NuevaFacturaCompraModal: React.FC<NuevaFacturaCompraModalProps> = ({ isOpen, onClose }) => {
  const { proveedores, registrarFacturaCompra } = useERP();

  const [proveedorId, setProveedorId] = useState(proveedores[0]?.id || '');
  const [tipoComprobante, setTipoComprobante] = useState<TipoComprobante>('Factura A');
  const [puntoVenta, setPuntoVenta] = useState(1);
  const [numeroComprobante, setNumeroComprobante] = useState(1001);
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
  const [concepto, setConcepto] = useState('Insumos y servicios generales');

  const [netoGravado21, setNetoGravado21] = useState(100000);
  const [netoGravado105, setNetoGravado105] = useState(0);
  const [exento, setExento] = useState(0);
  const [percepcionIVA, setPercepcionIVA] = useState(0);
  const [percepcionIIBB, setPercepcionIIBB] = useState(0);
  const [impuestosInternos, setImpuestosInternos] = useState(0);

  if (!isOpen) return null;

  const proveedorSeleccionado = proveedores.find(p => p.id === proveedorId) || proveedores[0];

  const iva21 = (Number(netoGravado21) * 21) / 100;
  const iva105 = (Number(netoGravado105) * 10.5) / 100;
  const total =
    Number(netoGravado21) +
    Number(netoGravado105) +
    Number(exento) +
    iva21 +
    iva105 +
    Number(percepcionIVA) +
    Number(percepcionIIBB) +
    Number(impuestosInternos);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proveedorSeleccionado) {
      alert('Por favor seleccione un proveedor');
      return;
    }

    registrarFacturaCompra({
      fecha,
      puntoVenta,
      numeroComprobante,
      tipoComprobante,
      proveedorId: proveedorSeleccionado.id,
      proveedorRazonSocial: proveedorSeleccionado.razonSocial,
      proveedorCuit: proveedorSeleccionado.cuit,
      concepto,
      netoGravado21: Number(netoGravado21),
      netoGravado105: Number(netoGravado105),
      exento: Number(exento),
      iva21,
      iva105,
      percepcionIVA: Number(percepcionIVA),
      percepcionIIBB: Number(percepcionIIBB),
      impuestosInternos: Number(impuestosInternos),
      total,
      estado: 'Emitida',
      periodoImpositivo: fecha.substring(0, 7)
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-800">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white dark:bg-slate-900 z-10">
          <h3 className="text-base font-bold flex items-center space-x-2">
            <ShoppingBag className="w-5 h-5 text-indigo-600" />
            <span>Carga de Factura de Compra / Proveedor</span>
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Proveedor
              </label>
              <select
                value={proveedorId}
                onChange={e => setProveedorId(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium"
              >
                {proveedores.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.razonSocial} (CUIT: {p.cuit})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Tipo de Comprobante
              </label>
              <select
                value={tipoComprobante}
                onChange={e => setTipoComprobante(e.target.value as TipoComprobante)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium"
              >
                <option value="Factura A">Factura A</option>
                <option value="Factura B">Factura B</option>
                <option value="Factura C">Factura C</option>
                <option value="Nota de Crédito A">Nota de Crédito A</option>
                <option value="Nota de Crédito B">Nota de Crédito B</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Fecha de Emisión
              </label>
              <input
                type="date"
                value={fecha}
                onChange={e => setFecha(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Pto. Venta
                </label>
                <input
                  type="number"
                  value={puntoVenta}
                  onChange={e => setPuntoVenta(Number(e.target.value))}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Número
                </label>
                <input
                  type="number"
                  value={numeroComprobante}
                  onChange={e => setNumeroComprobante(Number(e.target.value))}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Concepto / Descripción
              </label>
              <input
                type="text"
                value={concepto}
                onChange={e => setConcepto(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium"
              />
            </div>
          </div>

          {/* Impositivo Breakdown Inputs */}
          <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-700 pb-2">
              Desglose Impositivo (Subdiario IVA Compras)
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">Neto Gravado 21%</label>
                <input
                  type="number"
                  value={netoGravado21}
                  onChange={e => setNetoGravado21(Number(e.target.value))}
                  className="w-full p-2 mt-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">Neto Gravado 10.5%</label>
                <input
                  type="number"
                  value={netoGravado105}
                  onChange={e => setNetoGravado105(Number(e.target.value))}
                  className="w-full p-2 mt-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">Exento / No Gravado</label>
                <input
                  type="number"
                  value={exento}
                  onChange={e => setExento(Number(e.target.value))}
                  className="w-full p-2 mt-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">IVA 21% (Calculado)</label>
                <div className="p-2 mt-1 bg-slate-200 dark:bg-slate-700 rounded-lg font-bold">
                  ${iva21.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">IVA 10.5% (Calculado)</label>
                <div className="p-2 mt-1 bg-slate-200 dark:bg-slate-700 rounded-lg font-bold">
                  ${iva105.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">Percepción IVA</label>
                <input
                  type="number"
                  value={percepcionIVA}
                  onChange={e => setPercepcionIVA(Number(e.target.value))}
                  className="w-full p-2 mt-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">Percepción IIBB</label>
                <input
                  type="number"
                  value={percepcionIIBB}
                  onChange={e => setPercepcionIIBB(Number(e.target.value))}
                  className="w-full p-2 mt-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">Impuestos Internos</label>
                <input
                  type="number"
                  value={impuestosInternos}
                  onChange={e => setImpuestosInternos(Number(e.target.value))}
                  className="w-full p-2 mt-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                />
              </div>
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-slate-200 dark:border-slate-700 text-sm font-black">
              <span>TOTAL FACTURA COMPRA:</span>
              <span className="text-indigo-600 dark:text-indigo-400 text-base">
                ${total.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-md"
            >
              Registrar Compra en Cta Cte e IVA
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
