export type CondicionIVA = 
  | 'Responsable Inscripto'
  | 'Monotributo'
  | 'Exento'
  | 'Consumidor Final';

export type TipoComprobante = 
  | 'Factura A'
  | 'Factura B'
  | 'Factura C'
  | 'Nota de Crédito A'
  | 'Nota de Crédito B'
  | 'Nota de Crédito C'
  | 'Nota de Débito A'
  | 'Nota de Débito B';

export type EstadoFactura = 'Emitida' | 'Pagada' | 'Parcialmente Pagada' | 'Anulada';

export interface Cliente {
  id: string;
  razonSocial: string;
  cuit: string;
  condicionIVA: CondicionIVA;
  direccion: string;
  email: string;
  telefono: string;
  limiteCredito: number;
  saldoActual: number; // Positivo = nos debe, Negativo = a favor del cliente
}

export interface Proveedor {
  id: string;
  razonSocial: string;
  cuit: string;
  condicionIVA: CondicionIVA;
  direccion: string;
  email: string;
  telefono: string;
  cbuAlias?: string;
  alicuotaRetencionIIBB: number; // Porcentaje e.g. 2.5%
  alicuotaRetencionGanancias: number; // Porcentaje e.g. 2%
  saldoActual: number; // Positivo = le debemos al proveedor
}

export interface ItemFactura {
  id: string;
  descripcion: string;
  cantidad: number;
  precioUnitario: number;
  alicuotaIVA: 21 | 10.5 | 0;
  subtotalNeto: number;
  montoIVA: number;
}

export interface FacturaVenta {
  id: string;
  fecha: string;
  puntoVenta: number; // e.g. 1
  numeroComprobante: number;
  tipoComprobante: TipoComprobante;
  clienteId: string;
  clienteRazonSocial: string;
  clienteCuit: string;
  clienteCondicionIVA: CondicionIVA;
  concepto: string;
  items: ItemFactura[];
  subtotalNeto21: number;
  subtotalNeto105: number;
  subtotalExento: number;
  iva21: number;
  iva105: number;
  percepcionIIBB: number;
  percepcionIVA: number;
  total: number;
  cae: string;
  vencimientoCAE: string;
  estado: EstadoFactura;
  saldoPendiente: number;
  periodoImpositivo: string; // YYYY-MM
}

export interface FacturaCompra {
  id: string;
  fecha: string;
  puntoVenta: number;
  numeroComprobante: number;
  tipoComprobante: TipoComprobante;
  proveedorId: string;
  proveedorRazonSocial: string;
  proveedorCuit: string;
  concepto: string;
  netoGravado21: number;
  netoGravado105: number;
  exento: number;
  iva21: number;
  iva105: number;
  percepcionIVA: number;
  percepcionIIBB: number;
  impuestosInternos: number;
  total: number;
  estado: EstadoFactura;
  saldoPendiente: number;
  periodoImpositivo: string; // YYYY-MM
}

export interface MovimientoCtaCte {
  id: string;
  entidadId: string;
  entidadTipo: 'CLIENTE' | 'PROVEEDOR';
  entidadNombre: string;
  fecha: string;
  tipoOperacion: 'FACTURA_VENTA' | 'NOTA_CREDITO_VENTA' | 'COBRO' | 'FACTURA_COMPRA' | 'NOTA_CREDITO_COMPRA' | 'PAGO';
  comprobanteReferencia: string;
  debe: number; // Incrementa deuda cliente / disminuye deuda proveedor
  haber: number; // Disminuye deuda cliente / incrementa deuda proveedor
  saldoResultante: number;
  observaciones: string;
}

export type EstadoCheque = 'En Cartera' | 'Depositado' | 'Entregado a Proveedor' | 'Cobrado' | 'Rechazado';

export interface Cheque {
  id: string;
  numero: string;
  banco: string;
  cuitEmisor: string;
  librador: string;
  fechaEmision: string;
  fechaCobro: string;
  monto: number;
  estado: EstadoCheque;
  recibidoDeClienteId?: string;
  entregadoAProveedorId?: string;
  origen: 'TERCEROS' | 'PROPIO';
}

export interface Retencion {
  id: string;
  tipo: 'IIBB' | 'Ganancias' | 'SUSS' | 'IVA';
  numeroCertificado: string;
  fecha: string;
  monto: number;
  alicuota?: number;
  jurisdiccion?: string; // e.g. "ARBA", "AGIP"
}

export interface ImputacionFactura {
  facturaId: string;
  numeroComprobante: string;
  montoImputado: number;
}

export interface Cobro {
  id: string;
  fecha: string;
  numeroRecibo: string;
  clienteId: string;
  clienteRazonSocial: string;
  totalCobrado: number;
  imputaciones: ImputacionFactura[];
  formaPago: {
    efectivo: number;
    transferencia: {
      monto: number;
      banco: string;
      comprobante: string;
    };
    cheques: Cheque[];
    retenciones: Retencion[];
  };
  observaciones: string;
}

export interface Pago {
  id: string;
  fecha: string;
  numeroOrdenPago: string;
  proveedorId: string;
  proveedorRazonSocial: string;
  totalPagado: number;
  imputaciones: ImputacionFactura[];
  formaPago: {
    efectivo: number;
    transferencia: {
      monto: number;
      bancoOrigen: string;
      cbuDestino: string;
      comprobante: string;
    };
    chequesPropios: Cheque[];
    chequesTercerosIds: string[];
    retencionesEmitidas: Retencion[];
  };
  observaciones: string;
}

// ARCA / AFIP Comprobante struct for reconciliation
export interface ComprobanteARCA {
  id: string;
  fecha: string;
  tipoComprobante: TipoComprobante;
  puntoVenta: number;
  numeroComprobante: number;
  cuitEmisorReceptor: string;
  razonSocialEmisorReceptor: string;
  impNeto: number;
  impIVA: number;
  impTotal: number;
  cae?: string;
  tipoModulo: 'VENTA' | 'COMPRA';
}

export interface ResultadoCotejoARCA {
  arca: ComprobanteARCA;
  sistemaMatch?: FacturaVenta | FacturaCompra;
  estadoCotejo: 'COINCIDENCIA_EXACTA' | 'FALTA_EN_SISTEMA' | 'DIFERENCIA_MONTO' | 'FALTA_EN_ARCA';
  diferencia?: number;
}

// Conciliación Bancaria
export interface MovimientoBancoInterno {
  id: string;
  fecha: string;
  concepto: string;
  origen: 'COBRO' | 'PAGO' | 'TRANSFERENCIA' | 'AJUSTE';
  referencia: string;
  tipo: 'DEBITO' | 'CREDITO'; // Debito (salida de caja/banco) o Credito (ingreso)
  monto: number;
  conciliado: boolean;
  extractoRowId?: string;
}

export interface ExtractoBancarioRow {
  id: string;
  fecha: string;
  concepto: string;
  referencia: string;
  debito: number; // Salidas en banco
  credito: number; // Entradas en banco
  saldo: number;
  conciliado: boolean;
  movimientoInternoId?: string;
}
