import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { Cheque, Retencion } from '../types';
import { X, Wallet, Plus, Trash2, ShieldAlert } from 'lucide-react';

interface NuevoPagoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NuevoPagoModal: React.FC<NuevoPagoModalProps> = ({ isOpen, onClose }) => {
  const { proveedores, facturasCompra, cheques, registrarPago, pagos } = useERP();

  const nextOPNro = 'OP-' + (pagos.length + 501).toString().padStart(6, '0');

  const [proveedorId, setProveedorId] = useState(proveedores[0]?.id || '');
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
  const [numeroOrdenPago, setNumeroOrdenPago] = useState(nextOPNro);
  const [observaciones, setObservaciones] = useState('Pago a cuenta de facturas de proveedor');

  // Payment methods
  const [efectivo, setEfectivo] = useState(0);
  const [transferenciaMonto, setTransferenciaMonto] = useState(0);
  const [transferenciaBancoOrigen, setTransferenciaBancoOrigen] = useState('Banco Galicia Cta Cte');
  const [cbuDestino, setCbuDestino] = useState('');

  // Endorsed Third Party Cheques from Portfolio
  const chequesEnCartera = cheques.filter(c => c.estado === 'En Cartera');
  const [selectedChequesTercerosIds, setSelectedChequesTercerosIds] = useState<string[]>([]);

  // Own Cheques Issued
  const [chequesPropiosList, setChequesPropiosList] = useState<Omit<Cheque, 'id' | 'estado' | 'origen'>[]>([]);

  // Retenciones Emitidas
  const [retencionesEmitidasList, setRetencionesEmitidasList] = useState<Omit<Retencion, 'id'>[]>([]);

  if (!isOpen) return null;

  const proveedorSeleccionado = proveedores.find(p => p.id === proveedorId) || proveedores[0];

  // Open purchase invoices for this supplier
  const facturasPendientesProveedor = facturasCompra.filter(
    f => f.proveedorId === proveedorId && f.saldoPendiente > 0
  );

  const totalChequesTerceros = chequesEnCartera
    .filter(ch => selectedChequesTercerosIds.includes(ch.id))
    .reduce((s, ch) => s + ch.monto, 0);

  const totalChequesPropios = chequesPropiosList.reduce((s, ch) => s + Number(ch.monto), 0);
  const totalRetencionesEmitidas = retencionesEmitidasList.reduce((s, r) => s + Number(r.monto), 0);

  const totalPagado =
    Number(efectivo) +
    Number(transferenciaMonto) +
    totalChequesTerceros +
    totalChequesPropios +
    totalRetencionesEmitidas;

  const handleToggleChequeTercero = (id: string) => {
    if (selectedChequesTercerosIds.includes(id)) {
      setSelectedChequesTercerosIds(selectedChequesTercerosIds.filter(i => i !== id));
    } else {
      setSelectedChequesTercerosIds([...selectedChequesTercerosIds, id]);
    }
  };

  const handleAddChequePropio = () => {
    setChequesPropiosList([
      ...chequesPropiosList,
      {
        numero: Math.floor(80000000 + Math.random() * 10000000).toString(),
        banco: 'Banco Galicia (Cta 1042-9)',
        cuitEmisor: '30-71234567-8', // Empresa CUIT
        librador: 'Distribuidora San Martín S.A.',
        fechaEmision: fecha,
        fechaCobro: fecha,
        monto: 100000,
        entregadoAProveedorId: proveedorSeleccionado?.id
      }
    ]);
  };

  const handleAddRetencionEmitida = (tipo: Retencion['tipo']) => {
    // Auto-calculate sample retention based on supplier rate
    const alicuota = tipo === 'IIBB' ? proveedorSeleccionado?.alicuotaRetencionIIBB || 2.5 : 2.0;
    const netoBase = facturasPendientesProveedor[0]?.netoGravado21 || 100000;
    const montoCalculado = Math.round((netoBase * alicuota) / 100);

    setRetencionesEmitidasList([
      ...retencionesEmitidasList,
      {
        tipo,
        numeroCertificado: `CERT-${tipo}-${Math.floor(10000 + Math.random() * 90000)}`,
        fecha,
        monto: montoCalculado,
        alicuota,
        jurisdiccion: 'ARBA / AGIP'
      }
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (totalPagado <= 0) {
      alert('Ingrese un monto válido a pagar');
      return;
    }

    let saldoPorImputar = totalPagado;
    const imputaciones = [];

    for (const f of facturasPendientesProveedor) {
      if (saldoPorImputar <= 0) break;
      const montoAImputar = Math.min(f.saldoPendiente, saldoPorImputar);
      imputaciones.push({
        facturaId: f.id,
        numeroComprobante: `${f.tipoComprobante} ${f.puntoVenta.toString().padStart(4, '0')}-${f.numeroComprobante.toString().padStart(8, '0')}`,
        montoImputado: montoAImputar
      });
      saldoPorImputar -= montoAImputar;
    }

    const formattedChequesPropios: Cheque[] = chequesPropiosList.map((ch, idx) => ({
      ...ch,
      id: 'chq-prop-' + Date.now() + '-' + idx,
      estado: 'Entregado a Proveedor',
      origen: 'PROPIO'
    }));

    const formattedRetenciones: Retencion[] = retencionesEmitidasList.map((ret, idx) => ({
      ...ret,
      id: 'ret-emit-' + Date.now() + '-' + idx
    }));

    registrarPago({
      fecha,
      numeroOrdenPago,
      proveedorId: proveedorSeleccionado.id,
      proveedorRazonSocial: proveedorSeleccionado.razonSocial,
      totalPagado,
      imputaciones,
      formaPago: {
        efectivo: Number(efectivo),
        transferencia: {
          monto: Number(transferenciaMonto),
          bancoOrigen: transferenciaBancoOrigen,
          cbuDestino: cbuDestino || proveedorSeleccionado.cbuAlias || '',
          comprobante: 'TR-OP-' + Math.floor(100000 + Math.random() * 900000)
        },
        chequesPropios: formattedChequesPropios,
        chequesTercerosIds: selectedChequesTercerosIds,
        retencionesEmitidas: formattedRetenciones
      },
      observaciones
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-800">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white dark:bg-slate-900 z-10">
          <h3 className="text-base font-bold flex items-center space-x-2">
            <Wallet className="w-5 h-5 text-rose-600" />
            <span>Emitir Orden de Pago & Certificados de Retención</span>
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Proveedor
              </label>
              <select
                value={proveedorId}
                onChange={e => setProveedorId(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold"
              >
                {proveedores.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.razonSocial} (Saldo a Pagar: ${p.saldoActual.toLocaleString('es-AR')})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Fecha Orden de Pago
              </label>
              <input
                type="date"
                value={fecha}
                onChange={e => setFecha(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                N° Orden de Pago
              </label>
              <input
                type="text"
                value={numeroOrdenPago}
                onChange={e => setNumeroOrdenPago(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold text-rose-600 dark:text-rose-400"
              />
            </div>
          </div>

          {/* Pending Purchase Invoices */}
          <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
            <span className="font-bold block text-slate-800 dark:text-slate-200 mb-1">
              Comprobantes de Compra Pendientes de Pago ({facturasPendientesProveedor.length}):
            </span>
            {facturasPendientesProveedor.length === 0 ? (
              <p className="text-slate-500 italic">No hay facturas pendientes con este proveedor.</p>
            ) : (
              <div className="space-y-1">
                {facturasPendientesProveedor.map(f => (
                  <div key={f.id} className="flex justify-between items-center text-[11px] text-slate-600 dark:text-slate-400">
                    <span>{f.tipoComprobante} {f.puntoVenta.toString().padStart(4, '0')}-{f.numeroComprobante.toString().padStart(8, '0')} ({f.fecha})</span>
                    <span className="font-bold text-slate-900 dark:text-white">${f.saldoPendiente.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Payment Tender Forms */}
          <div className="space-y-4">
            <h4 className="font-bold uppercase tracking-wider text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-700 pb-1">
              Medios de Pago
            </h4>

            {/* Efectivo & Transferencia */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-2">
                <label className="font-bold block text-slate-800 dark:text-slate-200">1. Efectivo ($)</label>
                <input
                  type="number"
                  value={efectivo}
                  onChange={e => setEfectivo(Number(e.target.value))}
                  className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold"
                />
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-2">
                <label className="font-bold block text-slate-800 dark:text-slate-200">2. Transferencia Bancaria ($)</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    value={transferenciaMonto}
                    onChange={e => setTransferenciaMonto(Number(e.target.value))}
                    className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold"
                    placeholder="Monto"
                  />
                  <input
                    type="text"
                    value={cbuDestino}
                    onChange={e => setCbuDestino(e.target.value)}
                    className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                    placeholder="CBU / Alias Proveedor"
                  />
                </div>
              </div>
            </div>

            {/* Endorsing Third Party Checks from Portfolio */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-2">
              <label className="font-bold block text-slate-800 dark:text-slate-200">
                3. Endosar Cheques de Terceros en Cartera ({chequesEnCartera.length} disponibles)
              </label>
              {chequesEnCartera.length === 0 ? (
                <p className="text-slate-400 italic">No hay cheques de terceros en cartera para entregar.</p>
              ) : (
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {chequesEnCartera.map(ch => {
                    const isChecked = selectedChequesTercerosIds.includes(ch.id);
                    return (
                      <label key={ch.id} className="flex items-center justify-between p-2 bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-700 cursor-pointer">
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleChequeTercero(ch.id)}
                            className="rounded border-slate-300"
                          />
                          <span>Cheque N° {ch.numero} - {ch.banco} (Venc: {ch.fechaCobro})</span>
                        </div>
                        <span className="font-bold">${ch.monto.toLocaleString('es-AR')}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Cheques Propios Section */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-bold text-slate-800 dark:text-slate-200">4. Emisión de Cheques Propios</label>
                <button
                  type="button"
                  onClick={handleAddChequePropio}
                  className="flex items-center space-x-1 px-2 py-1 bg-rose-600 text-white rounded font-bold"
                >
                  <Plus className="w-3 h-3" />
                  <span>Emitir Cheque Propio</span>
                </button>
              </div>

              {chequesPropiosList.map((ch, idx) => (
                <div key={idx} className="grid grid-cols-4 gap-2 items-center bg-white dark:bg-slate-900 p-2 rounded border border-slate-200 dark:border-slate-700">
                  <input
                    type="text"
                    value={ch.numero}
                    onChange={e => {
                      const copy = [...chequesPropiosList];
                      copy[idx].numero = e.target.value;
                      setChequesPropiosList(copy);
                    }}
                    placeholder="N° Cheque Propio"
                    className="p-1.5 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800"
                  />
                  <input
                    type="date"
                    value={ch.fechaCobro}
                    onChange={e => {
                      const copy = [...chequesPropiosList];
                      copy[idx].fechaCobro = e.target.value;
                      setChequesPropiosList(copy);
                    }}
                    className="p-1.5 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800"
                  />
                  <input
                    type="number"
                    value={ch.monto}
                    onChange={e => {
                      const copy = [...chequesPropiosList];
                      copy[idx].monto = Number(e.target.value);
                      setChequesPropiosList(copy);
                    }}
                    placeholder="Monto ($)"
                    className="p-1.5 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800 font-semibold text-right"
                  />
                  <button
                    type="button"
                    onClick={() => setChequesPropiosList(chequesPropiosList.filter((_, i) => i !== idx))}
                    className="text-rose-500 hover:text-rose-700 text-right pr-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Retenciones Emitidas Section */}
            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-bold text-amber-900 dark:text-amber-300 flex items-center space-x-1">
                  <ShieldAlert className="w-4 h-4 text-amber-500" />
                  <span>5. Retenciones Impositivas a Practicar al Proveedor</span>
                </label>
                <div className="flex space-x-1">
                  <button
                    type="button"
                    onClick={() => handleAddRetencionEmitida('IIBB')}
                    className="px-2 py-0.5 bg-amber-500 text-slate-950 rounded text-[10px] font-bold"
                  >
                    + Ret. IIBB ({proveedorSeleccionado?.alicuotaRetencionIIBB || 2.5}%)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddRetencionEmitida('Ganancias')}
                    className="px-2 py-0.5 bg-amber-600 text-white rounded text-[10px] font-bold"
                  >
                    + Ret. Ganancias (2%)
                  </button>
                </div>
              </div>

              {retencionesEmitidasList.map((ret, idx) => (
                <div key={idx} className="grid grid-cols-4 gap-2 items-center bg-white dark:bg-slate-900 p-2 rounded border border-slate-200 dark:border-slate-700">
                  <span className="font-bold text-amber-600">{ret.tipo} (Cert: {ret.numeroCertificado})</span>
                  <input
                    type="number"
                    value={ret.monto}
                    onChange={e => {
                      const copy = [...retencionesEmitidasList];
                      copy[idx].monto = Number(e.target.value);
                      setRetencionesEmitidasList(copy);
                    }}
                    placeholder="Monto Retención ($)"
                    className="p-1.5 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800 font-semibold text-right"
                  />
                  <span className="text-[10px] text-slate-400">Alícuota: {ret.alicuota}%</span>
                  <button
                    type="button"
                    onClick={() => setRetencionesEmitidasList(retencionesEmitidasList.filter((_, i) => i !== idx))}
                    className="text-rose-500 hover:text-rose-700 text-right pr-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Total Summary */}
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center justify-between text-sm font-black text-rose-700 dark:text-rose-400">
            <span>TOTAL ORDEN DE PAGO:</span>
            <span className="text-base">${totalPagado.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
          </div>

          <div className="flex justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-md transition-all"
            >
              Emitir Orden de Pago & Certificados
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
