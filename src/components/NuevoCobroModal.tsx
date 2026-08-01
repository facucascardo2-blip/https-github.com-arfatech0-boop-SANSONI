import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { Cheque, Retencion } from '../types';
import { X, Wallet, Plus, Trash2 } from 'lucide-react';

interface NuevoCobroModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NuevoCobroModal: React.FC<NuevoCobroModalProps> = ({ isOpen, onClose }) => {
  const { clientes, facturasVenta, registrarCobro, cobros } = useERP();

  const nextReciboNro = 'REC-' + (cobros.length + 103).toString().padStart(6, '0');

  const [clienteId, setClienteId] = useState(clientes[0]?.id || '');
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
  const [numeroRecibo, setNumeroRecibo] = useState(nextReciboNro);
  const [observaciones, setObservaciones] = useState('Cobro por cuenta corriente');

  // Tender forms state
  const [efectivo, setEfectivo] = useState(0);
  const [transferenciaMonto, setTransferenciaMonto] = useState(0);
  const [transferenciaBanco, setTransferenciaBanco] = useState('Banco Galicia');
  const [transferenciaComprobante, setTransferenciaComprobante] = useState('TR-' + Math.floor(100000 + Math.random() * 900000));

  // Cheques
  const [chequesList, setChequesList] = useState<Omit<Cheque, 'id' | 'estado' | 'origen'>[]>([]);

  // Retenciones
  const [retencionesList, setRetencionesList] = useState<Omit<Retencion, 'id'>[]>([]);

  if (!isOpen) return null;

  const clienteSeleccionado = clientes.find(c => c.id === clienteId) || clientes[0];

  // Pending open invoices for this client
  const facturasPendientesCliente = facturasVenta.filter(
    f => f.clienteId === clienteId && f.saldoPendiente > 0
  );

  const totalCheques = chequesList.reduce((s, c) => s + Number(c.monto), 0);
  const totalRetenciones = retencionesList.reduce((s, r) => s + Number(r.monto), 0);
  const totalCobrado = Number(efectivo) + Number(transferenciaMonto) + totalCheques + totalRetenciones;

  const handleAddCheque = () => {
    setChequesList([
      ...chequesList,
      {
        numero: Math.floor(10000000 + Math.random() * 90000000).toString(),
        banco: 'Banco Nación',
        cuitEmisor: clienteSeleccionado?.cuit || '30-00000000-0',
        librador: clienteSeleccionado?.razonSocial || 'Cliente',
        fechaEmision: fecha,
        fechaCobro: fecha,
        monto: 100000,
        recibidoDeClienteId: clienteSeleccionado?.id
      }
    ]);
  };

  const handleAddRetencion = () => {
    setRetencionesList([
      ...retencionesList,
      {
        tipo: 'IIBB',
        numeroCertificado: 'RET-IIBB-' + Math.floor(1000 + Math.random() * 9000),
        fecha,
        monto: 15000,
        jurisdiccion: 'ARBA'
      }
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (totalCobrado <= 0) {
      alert('Ingrese un monto válido a cobrar');
      return;
    }

    // Allocate payment to oldest pending invoices
    let saldoPorImputar = totalCobrado;
    const imputaciones = [];

    for (const f of facturasPendientesCliente) {
      if (saldoPorImputar <= 0) break;
      const montoAImputar = Math.min(f.saldoPendiente, saldoPorImputar);
      imputaciones.push({
        facturaId: f.id,
        numeroComprobante: `${f.tipoComprobante} ${f.puntoVenta.toString().padStart(4, '0')}-${f.numeroComprobante.toString().padStart(8, '0')}`,
        montoImputado: montoAImputar
      });
      saldoPorImputar -= montoAImputar;
    }

    // Format Cheques for storage
    const formattedCheques: Cheque[] = chequesList.map((ch, idx) => ({
      ...ch,
      id: 'chq-' + Date.now() + '-' + idx,
      estado: 'En Cartera',
      origen: 'TERCEROS'
    }));

    // Format Retenciones for storage
    const formattedRetenciones: Retencion[] = retencionesList.map((ret, idx) => ({
      ...ret,
      id: 'ret-' + Date.now() + '-' + idx
    }));

    registrarCobro({
      fecha,
      numeroRecibo,
      clienteId: clienteSeleccionado.id,
      clienteRazonSocial: clienteSeleccionado.razonSocial,
      totalCobrado,
      imputaciones,
      formaPago: {
        efectivo: Number(efectivo),
        transferencia: {
          monto: Number(transferenciaMonto),
          banco: transferenciaBanco,
          comprobante: transferenciaComprobante
        },
        cheques: formattedCheques,
        retenciones: formattedRetenciones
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
            <Wallet className="w-5 h-5 text-emerald-600" />
            <span>Registrar Recibo de Cobro a Cliente</span>
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs">
          {/* Top Form Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Cliente
              </label>
              <select
                value={clienteId}
                onChange={e => setClienteId(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold"
              >
                {clientes.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.razonSocial} (Deuda: ${c.saldoActual.toLocaleString('es-AR')})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Fecha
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
                Número Recibo
              </label>
              <input
                type="text"
                value={numeroRecibo}
                onChange={e => setNumeroRecibo(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold text-blue-600 dark:text-blue-400"
              />
            </div>
          </div>

          {/* Pending Invoices for Imputation Notice */}
          <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
            <span className="font-bold block text-slate-800 dark:text-slate-200 mb-1">
              Facturas Pendientes de Cobro ({facturasPendientesCliente.length}):
            </span>
            {facturasPendientesCliente.length === 0 ? (
              <p className="text-slate-500 italic">Este cliente no posee facturas pendientes de cobro.</p>
            ) : (
              <div className="space-y-1">
                {facturasPendientesCliente.map(f => (
                  <div key={f.id} className="flex justify-between items-center text-[11px] text-slate-600 dark:text-slate-400">
                    <span>{f.tipoComprobante} {f.puntoVenta.toString().padStart(4, '0')}-{f.numeroComprobante.toString().padStart(8, '0')} ({f.fecha})</span>
                    <span className="font-bold text-slate-900 dark:text-white">${f.saldoPendiente.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tender Types Form */}
          <div className="space-y-4">
            <h4 className="font-bold uppercase tracking-wider text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-700 pb-1">
              Medios de Cobro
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
                    value={transferenciaBanco}
                    onChange={e => setTransferenciaBanco(e.target.value)}
                    className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                    placeholder="Banco Destino"
                  />
                </div>
              </div>
            </div>

            {/* Cheques de Terceros Section */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-bold text-slate-800 dark:text-slate-200">3. Cheques de Terceros a Recibir</label>
                <button
                  type="button"
                  onClick={handleAddCheque}
                  className="flex items-center space-x-1 px-2 py-1 bg-emerald-600 text-white rounded font-bold"
                >
                  <Plus className="w-3 h-3" />
                  <span>Agregar Cheque</span>
                </button>
              </div>

              {chequesList.map((ch, idx) => (
                <div key={idx} className="grid grid-cols-5 gap-2 items-center bg-white dark:bg-slate-900 p-2 rounded border border-slate-200 dark:border-slate-700">
                  <input
                    type="text"
                    value={ch.numero}
                    onChange={e => {
                      const copy = [...chequesList];
                      copy[idx].numero = e.target.value;
                      setChequesList(copy);
                    }}
                    placeholder="N° Cheque"
                    className="p-1.5 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800"
                  />
                  <input
                    type="text"
                    value={ch.banco}
                    onChange={e => {
                      const copy = [...chequesList];
                      copy[idx].banco = e.target.value;
                      setChequesList(copy);
                    }}
                    placeholder="Banco"
                    className="p-1.5 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800"
                  />
                  <input
                    type="date"
                    value={ch.fechaCobro}
                    onChange={e => {
                      const copy = [...chequesList];
                      copy[idx].fechaCobro = e.target.value;
                      setChequesList(copy);
                    }}
                    className="p-1.5 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800"
                  />
                  <input
                    type="number"
                    value={ch.monto}
                    onChange={e => {
                      const copy = [...chequesList];
                      copy[idx].monto = Number(e.target.value);
                      setChequesList(copy);
                    }}
                    placeholder="Monto ($)"
                    className="p-1.5 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800 font-semibold text-right"
                  />
                  <button
                    type="button"
                    onClick={() => setChequesList(chequesList.filter((_, i) => i !== idx))}
                    className="text-rose-500 hover:text-rose-700 text-right pr-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Retenciones Recibidas Section */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-bold text-slate-800 dark:text-slate-200">4. Certificados de Retención Recibidos</label>
                <button
                  type="button"
                  onClick={handleAddRetencion}
                  className="flex items-center space-x-1 px-2 py-1 bg-amber-600 text-white rounded font-bold"
                >
                  <Plus className="w-3 h-3" />
                  <span>Agregar Retención</span>
                </button>
              </div>

              {retencionesList.map((ret, idx) => (
                <div key={idx} className="grid grid-cols-4 gap-2 items-center bg-white dark:bg-slate-900 p-2 rounded border border-slate-200 dark:border-slate-700">
                  <select
                    value={ret.tipo}
                    onChange={e => {
                      const copy = [...retencionesList];
                      copy[idx].tipo = e.target.value as any;
                      setRetencionesList(copy);
                    }}
                    className="p-1.5 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800"
                  >
                    <option value="IIBB">Retención IIBB</option>
                    <option value="Ganancias">Retención Ganancias</option>
                    <option value="SUSS">Retención SUSS</option>
                  </select>
                  <input
                    type="text"
                    value={ret.numeroCertificado}
                    onChange={e => {
                      const copy = [...retencionesList];
                      copy[idx].numeroCertificado = e.target.value;
                      setRetencionesList(copy);
                    }}
                    placeholder="N° Certificado"
                    className="p-1.5 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800"
                  />
                  <input
                    type="number"
                    value={ret.monto}
                    onChange={e => {
                      const copy = [...retencionesList];
                      copy[idx].monto = Number(e.target.value);
                      setRetencionesList(copy);
                    }}
                    placeholder="Monto ($)"
                    className="p-1.5 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800 font-semibold text-right"
                  />
                  <button
                    type="button"
                    onClick={() => setRetencionesList(retencionesList.filter((_, i) => i !== idx))}
                    className="text-rose-500 hover:text-rose-700 text-right pr-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Total Summary */}
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center justify-between text-sm font-black text-emerald-700 dark:text-emerald-400">
            <span>TOTAL RECIBO DE COBRO:</span>
            <span className="text-base">${totalCobrado.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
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
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md transition-all"
            >
              Confirmar Recibo e Imputar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
