import React from 'react';
import { FacturaVenta } from '../types';
import { X, Printer, Download } from 'lucide-react';

interface FacturaPrintModalProps {
  factura: FacturaVenta | null;
  onClose: () => void;
}

export const FacturaPrintModal: React.FC<FacturaPrintModalProps> = ({ factura, onClose }) => {
  if (!factura) return null;

  const handlePrint = () => {
    window.print();
  };

  const letraComprobante = factura.tipoComprobante.includes('A')
    ? 'A'
    : factura.tipoComprobante.includes('B')
    ? 'B'
    : 'C';

  const codigoComprobante = letraComprobante === 'A' ? 'COD. 001' : letraComprobante === 'B' ? 'COD. 006' : 'COD. 011';

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white text-slate-900 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-slate-200">
        {/* Modal Controls Bar (Hidden during window.print) */}
        <div className="sticky top-0 bg-slate-900 text-white p-4 flex items-center justify-between border-b border-slate-800 print:hidden z-10">
          <h3 className="text-sm font-bold flex items-center space-x-2">
            <span>Vista Previa de Comprobante AFIP / ARCA</span>
          </h3>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors shadow"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Page Canvas */}
        <div className="p-8 space-y-6 print:p-0 print:m-0 text-xs">
          {/* Top Invoice Header Box */}
          <div className="border-2 border-slate-900 rounded-lg p-5 relative">
            {/* Letra A / B / C Badge Box */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 bg-white border-2 border-slate-900 flex flex-col items-center justify-center font-black">
              <span className="text-2xl leading-none">{letraComprobante}</span>
              <span className="text-[9px] text-slate-600 font-bold">{codigoComprobante}</span>
            </div>

            <div className="grid grid-cols-2 gap-8 pt-2">
              {/* Company Info Left */}
              <div className="border-r border-slate-300 pr-4 space-y-1">
                <h1 className="text-base font-black uppercase text-slate-900">Distribuidora San Martín S.A.</h1>
                <p className="font-semibold text-slate-700">Razón Social: Distribuidora San Martín S.A.</p>
                <p className="text-slate-600">Domicilio Comercial: Av. San Martín 1250, CABA</p>
                <p className="text-slate-600">Condición frente al IVA: <span className="font-bold">IVA Responsable Inscripto</span></p>
              </div>

              {/* Invoice Number & Date Right */}
              <div className="pl-4 space-y-1">
                <h2 className="text-lg font-black uppercase tracking-tight text-slate-900">
                  {factura.tipoComprobante}
                </h2>
                <p className="text-sm font-bold">
                  Pto. Vta: {factura.puntoVenta.toString().padStart(4, '0')} &nbsp; Comp. Nro: {factura.numeroComprobante.toString().padStart(8, '0')}
                </p>
                <p className="font-medium text-slate-700">Fecha de Emisión: <span className="font-bold">{factura.fecha}</span></p>
                <p className="font-medium text-slate-700">CUIT: <span className="font-bold">30-71234567-8</span></p>
                <p className="font-medium text-slate-700">Ingresos Brutos: <span className="font-bold">901-71234567-8</span></p>
                <p className="font-medium text-slate-700">Inicio de Actividades: <span className="font-bold">01/03/2015</span></p>
              </div>
            </div>
          </div>

          {/* Client Info Box */}
          <div className="border-2 border-slate-900 rounded-lg p-4 space-y-2 bg-slate-50">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p><span className="font-bold">CUIT / CUIL:</span> {factura.clienteCuit}</p>
                <p><span className="font-bold">Apellido y Nombre / Razón Social:</span> {factura.clienteRazonSocial}</p>
                <p><span className="font-bold">Condición de Venta:</span> Cuenta Corriente (30 días)</p>
              </div>
              <div>
                <p><span className="font-bold">Condición frente al IVA:</span> {factura.clienteCondicionIVA}</p>
                <p><span className="font-bold">Domicilio:</span> CABA / Provincia de Buenos Aires</p>
                <p><span className="font-bold">Concepto:</span> {factura.concepto}</p>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="border-2 border-slate-900 rounded-lg overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-white uppercase font-bold text-[10px]">
                <tr>
                  <th className="px-3 py-2">Código/Desc.</th>
                  <th className="px-3 py-2 text-center">Cant.</th>
                  <th className="px-3 py-2 text-right">U. Medida</th>
                  <th className="px-3 py-2 text-right">Precio Unit.</th>
                  <th className="px-3 py-2 text-center">% IVA</th>
                  <th className="px-3 py-2 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300">
                {factura.items.map((item, index) => (
                  <tr key={index}>
                    <td className="px-3 py-2.5 font-medium">{item.descripcion}</td>
                    <td className="px-3 py-2.5 text-center font-bold">{item.cantidad}</td>
                    <td className="px-3 py-2.5 text-right">unidades</td>
                    <td className="px-3 py-2.5 text-right">${item.precioUnitario.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</td>
                    <td className="px-3 py-2.5 text-center font-semibold">{item.alicuotaIVA}%</td>
                    <td className="px-3 py-2.5 text-right font-bold">${item.subtotalNeto.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tax Breakdown & Totals */}
          <div className="grid grid-cols-2 gap-6 pt-2">
            {/* Notes & Observation */}
            <div className="border border-slate-300 rounded-lg p-3 text-[10px] space-y-1 bg-slate-50">
              <p className="font-bold text-slate-800">Observaciones Comprobante:</p>
              <p className="text-slate-600">Comprobante emitido de acuerdo a normas de la Administración Federal de Ingresos Públicos (AFIP / ARCA).</p>
            </div>

            {/* Tax Sum Totals */}
            <div className="space-y-1.5 text-xs text-right">
              <div className="flex justify-between">
                <span className="text-slate-600">Importe Neto Gravado (21%):</span>
                <span className="font-semibold">${factura.subtotalNeto21.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
              </div>
              {factura.subtotalNeto105 > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-600">Importe Neto Gravado (10.5%):</span>
                  <span className="font-semibold">${factura.subtotalNeto105.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-600">IVA 21%:</span>
                <span className="font-semibold">${factura.iva21.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
              </div>
              {factura.iva105 > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-600">IVA 10.5%:</span>
                  <span className="font-semibold">${factura.iva105.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
                </div>
              )}
              {factura.percepcionIIBB > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-600">Percepción IIBB:</span>
                  <span className="font-semibold">${factura.percepcionIIBB.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
                </div>
              )}
              <div className="flex justify-between border-t-2 border-slate-900 pt-2 text-sm font-black text-slate-900">
                <span>Importe Total:</span>
                <span>${factura.total.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>

          {/* Footer CAE & Barcode AFIP */}
          <div className="border-t-2 border-slate-900 pt-4 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-[11px] font-bold text-slate-900">CAE N°: {factura.cae}</p>
              <p className="text-[10px] text-slate-600">Fecha de Vencimiento de CAE: {factura.vencimientoCAE}</p>
              {/* AFIP Barcode simulation */}
              <div className="font-mono text-[9px] bg-slate-100 px-3 py-1.5 border border-slate-300 rounded tracking-widest text-slate-700">
                || | |||| | |||||| || | || ||||| | ||| |||| 30712345678010001{factura.cae}20260715
              </div>
            </div>

            <div className="text-center space-y-1">
              <div className="w-16 h-16 bg-slate-900 text-white font-mono text-[8px] flex items-center justify-center p-1 rounded">
                [QR AFIP / ARCA]
              </div>
              <span className="text-[8px] text-slate-500 font-bold block">ARCA AFIP VALID</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
