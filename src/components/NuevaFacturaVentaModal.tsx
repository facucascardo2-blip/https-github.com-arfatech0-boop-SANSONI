import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { TipoComprobante, ItemFactura } from '../types';
import { X, Plus, Trash2, ShoppingCart } from 'lucide-react';

interface NuevaFacturaVentaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NuevaFacturaVentaModal: React.FC<NuevaFacturaVentaModalProps> = ({ isOpen, onClose }) => {
  const { clientes, emitirFacturaVenta, facturasVenta } = useERP();

  // Next default number calculation
  const maxNumero = facturasVenta.reduce((max, f) => Math.max(max, f.numeroComprobante), 1044);
  const nextNumero = maxNumero + 1;

  const [clienteId, setClienteId] = useState(clientes[0]?.id || '');
  const [tipoComprobante, setTipoComprobante] = useState<TipoComprobante>('Factura A');
  const [puntoVenta, setPuntoVenta] = useState(1);
  const [numeroComprobante, setNumeroComprobante] = useState(nextNumero);
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
  const [concepto, setConcepto] = useState('Provisión de mercadería y servicios');
  const [percepcionIIBB, setPercepcionIIBB] = useState(0);

  const [items, setItems] = useState<ItemFactura[]>([
    {
      id: 'item-new-1',
      descripcion: 'Producto / Servicio A',
      cantidad: 1,
      precioUnitario: 10000,
      alicuotaIVA: 21,
      subtotalNeto: 10000,
      montoIVA: 2100
    }
  ]);

  if (!isOpen) return null;

  const clienteSeleccionado = clientes.find(c => c.id === clienteId) || clientes[0];

  const handleAddItem = () => {
    setItems([
      ...items,
      {
        id: 'item-new-' + Date.now(),
        descripcion: 'Nuevo ítem',
        cantidad: 1,
        precioUnitario: 5000,
        alicuotaIVA: 21,
        subtotalNeto: 5000,
        montoIVA: 1050
      }
    ]);
  };

  const handleRemoveItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter(i => i.id !== id));
    }
  };

  const handleItemChange = (id: string, field: keyof ItemFactura, value: any) => {
    setItems(items.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        const cantidad = Number(updated.cantidad) || 0;
        const precio = Number(updated.precioUnitario) || 0;
        const subtotal = cantidad * precio;
        const alicuota = Number(updated.alicuotaIVA) || 0;
        const iva = (subtotal * alicuota) / 100;
        return {
          ...updated,
          subtotalNeto: subtotal,
          montoIVA: iva
        };
      }
      return item;
    }));
  };

  // Totals calculations
  let subtotalNeto21 = 0;
  let subtotalNeto105 = 0;
  let subtotalExento = 0;
  let iva21 = 0;
  let iva105 = 0;

  items.forEach(i => {
    if (i.alicuotaIVA === 21) {
      subtotalNeto21 += i.subtotalNeto;
      iva21 += i.montoIVA;
    } else if (i.alicuotaIVA === 10.5) {
      subtotalNeto105 += i.subtotalNeto;
      iva105 += i.montoIVA;
    } else {
      subtotalExento += i.subtotalNeto;
    }
  });

  const total = subtotalNeto21 + subtotalNeto105 + subtotalExento + iva21 + iva105 + Number(percepcionIIBB);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clienteSeleccionado) {
      alert('Por favor seleccione un cliente');
      return;
    }

    emitirFacturaVenta({
      fecha,
      puntoVenta,
      numeroComprobante,
      tipoComprobante,
      clienteId: clienteSeleccionado.id,
      clienteRazonSocial: clienteSeleccionado.razonSocial,
      clienteCuit: clienteSeleccionado.cuit,
      clienteCondicionIVA: clienteSeleccionado.condicionIVA,
      concepto,
      items,
      subtotalNeto21,
      subtotalNeto105,
      subtotalExento,
      iva21,
      iva105,
      percepcionIIBB: Number(percepcionIIBB),
      percepcionIVA: 0,
      total,
      estado: 'Emitida',
      periodoImpositivo: fecha.substring(0, 7)
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-800">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white dark:bg-slate-900 z-10">
          <h3 className="text-base font-bold flex items-center space-x-2">
            <ShoppingCart className="w-5 h-5 text-blue-600" />
            <span>Emitir Nueva Factura de Venta / Nota de Crédito</span>
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Top Form Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Cliente
              </label>
              <select
                value={clienteId}
                onChange={e => setClienteId(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium"
              >
                {clientes.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.razonSocial} (CUIT: {c.cuit})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Tipo de Comprobante AFIP
              </label>
              <select
                value={tipoComprobante}
                onChange={e => setTipoComprobante(e.target.value as TipoComprobante)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium"
              >
                <option value="Factura A">Factura A</option>
                <option value="Factura B">Factura B</option>
                <option value="Factura C">Factura C</option>
                <option value="Nota de Crédito A">Nota de Crédito A</option>
                <option value="Nota de Crédito B">Nota de Crédito B</option>
                <option value="Nota de Débito A">Nota de Débito A</option>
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
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Punto de Venta
              </label>
              <input
                type="number"
                value={puntoVenta}
                onChange={e => setPuntoVenta(Number(e.target.value))}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Número de Comprobante
              </label>
              <input
                type="number"
                value={numeroComprobante}
                onChange={e => setNumeroComprobante(Number(e.target.value))}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Concepto / Referencia
              </label>
              <input
                type="text"
                value={concepto}
                onChange={e => setConcepto(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium"
                placeholder="Descripción general..."
              />
            </div>
          </div>

          {/* Items Section */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Ítems de Factura
              </h4>
              <button
                type="button"
                onClick={handleAddItem}
                className="flex items-center space-x-1 px-2.5 py-1 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 text-xs font-semibold rounded-lg hover:bg-blue-100 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar Ítem</span>
              </button>
            </div>

            <div className="space-y-2">
              {items.map((item, idx) => (
                <div key={item.id} className="grid grid-cols-12 gap-2 items-center bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
                  <div className="col-span-5">
                    <input
                      type="text"
                      value={item.descripcion}
                      onChange={e => handleItemChange(item.id, 'descripcion', e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                      placeholder="Descripción del ítem..."
                    />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      min="1"
                      value={item.cantidad}
                      onChange={e => handleItemChange(item.id, 'cantidad', Number(e.target.value))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-center"
                      placeholder="Cant."
                    />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      value={item.precioUnitario}
                      onChange={e => handleItemChange(item.id, 'precioUnitario', Number(e.target.value))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-right font-medium"
                      placeholder="Precio Unit."
                    />
                  </div>
                  <div className="col-span-2">
                    <select
                      value={item.alicuotaIVA}
                      onChange={e => handleItemChange(item.id, 'alicuotaIVA', Number(e.target.value))}
                      className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-center"
                    >
                      <option value={21}>IVA 21%</option>
                      <option value={10.5}>IVA 10.5%</option>
                      <option value={0}>Exento 0%</option>
                    </select>
                  </div>
                  <div className="col-span-1 flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      className="p-1.5 text-rose-500 hover:text-rose-700 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Subtotals & Taxes Summary Box */}
          <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl space-y-2 text-xs">
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Subtotal Neto (21%):</span>
              <span className="font-semibold text-slate-900 dark:text-white">${subtotalNeto21.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
            </div>
            {subtotalNeto105 > 0 && (
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Subtotal Neto (10.5%):</span>
                <span className="font-semibold text-slate-900 dark:text-white">${subtotalNeto105.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Débito Fiscal IVA 21%:</span>
              <span className="font-semibold text-slate-900 dark:text-white">${iva21.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
            </div>
            {iva105 > 0 && (
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Débito Fiscal IVA 10.5%:</span>
                <span className="font-semibold text-slate-900 dark:text-white">${iva105.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
              </div>
            )}
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 pt-1">
              <span>Percepción IIBB (opcional):</span>
              <input
                type="number"
                value={percepcionIIBB}
                onChange={e => setPercepcionIIBB(Number(e.target.value))}
                className="w-32 p-1 text-right border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded text-xs"
              />
            </div>
            <div className="flex justify-between text-sm font-black text-slate-900 dark:text-white border-t border-slate-200 dark:border-slate-700 pt-2">
              <span>TOTAL COMPROBANTE:</span>
              <span className="text-blue-600 dark:text-blue-400">${total.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-md"
            >
              Emitir Comprobante (Generar CAE)
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
