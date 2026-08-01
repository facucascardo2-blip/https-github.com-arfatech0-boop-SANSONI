import {
  Cliente,
  Proveedor,
  FacturaVenta,
  FacturaCompra,
  MovimientoCtaCte,
  Cheque,
  Cobro,
  Pago,
  ComprobanteARCA,
  MovimientoBancoInterno,
  ExtractoBancarioRow
} from '../types';

export const INITIAL_CLIENTES: Cliente[] = [
  {
    id: 'cli-1',
    razonSocial: 'Supermercados El Norte S.R.L.',
    cuit: '30-68945123-4',
    condicionIVA: 'Responsable Inscripto',
    direccion: 'Av. Libertador 4500, CABA',
    email: 'compras@elnorte.com.ar',
    telefono: '011-4789-1234',
    limiteCredito: 5000000,
    saldoActual: 1815000,
  },
  {
    id: 'cli-2',
    razonSocial: 'Estilo Urbano S.A.',
    cuit: '30-71122334-5',
    condicionIVA: 'Responsable Inscripto',
    direccion: 'Calle Florida 850, CABA',
    email: 'finanzas@estilourbano.com',
    telefono: '011-4321-9876',
    limiteCredito: 3000000,
    saldoActual: 605000,
  },
  {
    id: 'cli-3',
    razonSocial: 'Boutique Gourmet San Isidro (Juan Carlos Pérez)',
    cuit: '20-28495011-8',
    condicionIVA: 'Monotributo',
    direccion: 'Belgrano 340, San Isidro',
    email: 'jcperez@gourmet.com',
    telefono: '011-4743-1122',
    limiteCredito: 1000000,
    saldoActual: 0,
  },
  {
    id: 'cli-4',
    razonSocial: 'Fundación Educación y Salud',
    cuit: '30-54123987-9',
    condicionIVA: 'Exento',
    direccion: 'Córdoba 1240, Rosario',
    email: 'administracion@fundacion.org',
    telefono: '0341-425-6789',
    limiteCredito: 2000000,
    saldoActual: 350000,
  }
];

export const INITIAL_PROVEEDORES: Proveedor[] = [
  {
    id: 'prov-1',
    razonSocial: 'Logística e Industrial Argentina S.A.',
    cuit: '30-55443322-1',
    condicionIVA: 'Responsable Inscripto',
    direccion: 'Parque Industrial Pilar Lote 42',
    email: 'facturacion@logisticalia.com.ar',
    telefono: '0230-449-8000',
    cbuAlias: 'LOGISTICA.ARG.BANCO',
    alicuotaRetencionIIBB: 2.5,
    alicuotaRetencionGanancias: 2.0,
    saldoActual: 1452000,
  },
  {
    id: 'prov-2',
    razonSocial: 'Papelera & Insumos Central S.H.',
    cuit: '30-61239876-3',
    condicionIVA: 'Responsable Inscripto',
    direccion: 'Av. Corrientes 2450, CABA',
    email: 'ventas@papeleracentral.com',
    telefono: '011-4952-3300',
    cbuAlias: 'PAPELERA.CENTRAL.MP',
    alicuotaRetencionIIBB: 1.5,
    alicuotaRetencionGanancias: 2.0,
    saldoActual: 363000,
  },
  {
    id: 'prov-3',
    razonSocial: 'Servicios Tecnológicos Soluciones IT',
    cuit: '27-33112244-9',
    condicionIVA: 'Monotributo',
    direccion: 'Mitre 550, Córdoba',
    email: 'contacto@solucionesit.ar',
    telefono: '0351-422-9900',
    cbuAlias: 'IT.SOLUCIONES.CBA',
    alicuotaRetencionIIBB: 0,
    alicuotaRetencionGanancias: 0,
    saldoActual: 0,
  }
];

export const INITIAL_FACTURAS_VENTA: FacturaVenta[] = [
  {
    id: 'fv-001',
    fecha: '2026-07-05',
    puntoVenta: 1,
    numeroComprobante: 1042,
    tipoComprobante: 'Factura A',
    clienteId: 'cli-1',
    clienteRazonSocial: 'Supermercados El Norte S.R.L.',
    clienteCuit: '30-68945123-4',
    clienteCondicionIVA: 'Responsable Inscripto',
    concepto: 'Mercadería lote de mercaderías secas',
    items: [
      {
        id: 'item-1',
        descripcion: 'Mercadería Seca Envasada Lote A',
        cantidad: 1000,
        precioUnitario: 1500,
        alicuotaIVA: 21,
        subtotalNeto: 1500000,
        montoIVA: 315000
      }
    ],
    subtotalNeto21: 1500000,
    subtotalNeto105: 0,
    subtotalExento: 0,
    iva21: 315000,
    iva105: 0,
    percepcionIIBB: 0,
    percepcionIVA: 0,
    total: 1815000,
    cae: '74291823901928',
    vencimientoCAE: '2026-07-15',
    estado: 'Emitida',
    saldoPendiente: 1815000,
    periodoImpositivo: '2026-07'
  },
  {
    id: 'fv-002',
    fecha: '2026-07-12',
    puntoVenta: 1,
    numeroComprobante: 1043,
    tipoComprobante: 'Factura A',
    clienteId: 'cli-2',
    clienteRazonSocial: 'Estilo Urbano S.A.',
    clienteCuit: '30-71122334-5',
    clienteCondicionIVA: 'Responsable Inscripto',
    concepto: 'Provisión insumos indumentaria corporativa',
    items: [
      {
        id: 'item-2',
        descripcion: 'Uniformes corporativos edición invierno',
        cantidad: 50,
        precioUnitario: 10000,
        alicuotaIVA: 21,
        subtotalNeto: 500000,
        montoIVA: 105000
      }
    ],
    subtotalNeto21: 500000,
    subtotalNeto105: 0,
    subtotalExento: 0,
    iva21: 105000,
    iva105: 0,
    percepcionIIBB: 0,
    percepcionIVA: 0,
    total: 605000,
    cae: '74291823901999',
    vencimientoCAE: '2026-07-22',
    estado: 'Emitida',
    saldoPendiente: 605000,
    periodoImpositivo: '2026-07'
  },
  {
    id: 'fv-003',
    fecha: '2026-07-18',
    puntoVenta: 1,
    numeroComprobante: 1044,
    tipoComprobante: 'Factura B',
    clienteId: 'cli-3',
    clienteRazonSocial: 'Boutique Gourmet San Isidro (Juan Carlos Pérez)',
    clienteCuit: '20-28495011-8',
    clienteCondicionIVA: 'Monotributo',
    concepto: 'Insumos de cafetería fina y especialidad',
    items: [
      {
        id: 'item-3',
        descripcion: 'Café en grano selección especial 1kg',
        cantidad: 20,
        precioUnitario: 12000,
        alicuotaIVA: 21,
        subtotalNeto: 240000,
        montoIVA: 50400
      }
    ],
    subtotalNeto21: 240000,
    subtotalNeto105: 0,
    subtotalExento: 0,
    iva21: 50400,
    iva105: 0,
    percepcionIIBB: 0,
    percepcionIVA: 0,
    total: 290400,
    cae: '74291823902044',
    vencimientoCAE: '2026-07-28',
    estado: 'Pagada',
    saldoPendiente: 0,
    periodoImpositivo: '2026-07'
  }
];

export const INITIAL_FACTURAS_COMPRA: FacturaCompra[] = [
  {
    id: 'fc-001',
    fecha: '2026-07-02',
    puntoVenta: 3,
    numeroComprobante: 8840,
    tipoComprobante: 'Factura A',
    proveedorId: 'prov-1',
    proveedorRazonSocial: 'Logística e Industrial Argentina S.A.',
    proveedorCuit: '30-55443322-1',
    concepto: 'Servicio de flete interjurisdiccional palletizado',
    netoGravado21: 1200000,
    netoGravado105: 0,
    exento: 0,
    iva21: 252000,
    iva105: 0,
    percepcionIVA: 0,
    percepcionIIBB: 0,
    impuestosInternos: 0,
    total: 1452000,
    estado: 'Emitida',
    saldoPendiente: 1452000,
    periodoImpositivo: '2026-07'
  },
  {
    id: 'fc-002',
    fecha: '2026-07-10',
    puntoVenta: 1,
    numeroComprobante: 3201,
    tipoComprobante: 'Factura A',
    proveedorId: 'prov-2',
    proveedorRazonSocial: 'Papelera & Insumos Central S.H.',
    proveedorCuit: '30-61239876-3',
    concepto: 'Cajas de cartón corrugado y embalaje',
    netoGravado21: 300000,
    netoGravado105: 0,
    exento: 0,
    iva21: 63000,
    iva105: 0,
    percepcionIVA: 0,
    percepcionIIBB: 0,
    impuestosInternos: 0,
    total: 363000,
    estado: 'Emitida',
    saldoPendiente: 363000,
    periodoImpositivo: '2026-07'
  }
];

export const INITIAL_MOVIMIENTOS_CTACTE: MovimientoCtaCte[] = [
  {
    id: 'mct-1',
    entidadId: 'cli-1',
    entidadTipo: 'CLIENTE',
    entidadNombre: 'Supermercados El Norte S.R.L.',
    fecha: '2026-07-05',
    tipoOperacion: 'FACTURA_VENTA',
    comprobanteReferencia: 'Factura A 0001-00001042',
    debe: 1815000,
    haber: 0,
    saldoResultante: 1815000,
    observaciones: 'Emisión de Factura A'
  },
  {
    id: 'mct-2',
    entidadId: 'cli-2',
    entidadTipo: 'CLIENTE',
    entidadNombre: 'Estilo Urbano S.A.',
    fecha: '2026-07-12',
    tipoOperacion: 'FACTURA_VENTA',
    comprobanteReferencia: 'Factura A 0001-00001043',
    debe: 605000,
    haber: 0,
    saldoResultante: 605000,
    observaciones: 'Emisión de Factura A'
  },
  {
    id: 'mct-3',
    entidadId: 'cli-3',
    entidadTipo: 'CLIENTE',
    entidadNombre: 'Boutique Gourmet San Isidro',
    fecha: '2026-07-18',
    tipoOperacion: 'FACTURA_VENTA',
    comprobanteReferencia: 'Factura B 0001-00001044',
    debe: 290400,
    haber: 0,
    saldoResultante: 290400,
    observaciones: 'Emisión Factura B'
  },
  {
    id: 'mct-4',
    entidadId: 'cli-3',
    entidadTipo: 'CLIENTE',
    entidadNombre: 'Boutique Gourmet San Isidro',
    fecha: '2026-07-18',
    tipoOperacion: 'COBRO',
    comprobanteReferencia: 'Recibo REC-000102',
    debe: 0,
    haber: 290400,
    saldoResultante: 0,
    observaciones: 'Cobro contado efectivo / transferencia'
  },
  {
    id: 'mct-5',
    entidadId: 'prov-1',
    entidadTipo: 'PROVEEDOR',
    entidadNombre: 'Logística e Industrial Argentina S.A.',
    fecha: '2026-07-02',
    tipoOperacion: 'FACTURA_COMPRA',
    comprobanteReferencia: 'Factura A 0003-00008840',
    debe: 0,
    haber: 1452000,
    saldoResultante: 1452000,
    observaciones: 'Carga de comprobante de servicio de flete'
  },
  {
    id: 'mct-6',
    entidadId: 'prov-2',
    entidadTipo: 'PROVEEDOR',
    entidadNombre: 'Papelera & Insumos Central S.H.',
    fecha: '2026-07-10',
    tipoOperacion: 'FACTURA_COMPRA',
    comprobanteReferencia: 'Factura A 0001-00003201',
    debe: 0,
    haber: 363000,
    saldoResultante: 363000,
    observaciones: 'Carga de comprobante cajas de cartón'
  }
];

export const INITIAL_CHEQUES: Cheque[] = [
  {
    id: 'chq-101',
    numero: '48910293',
    banco: 'Banco Galicia',
    cuitEmisor: '30-71122334-5',
    librador: 'Estilo Urbano S.A.',
    fechaEmision: '2026-07-15',
    fechaCobro: '2026-08-15',
    monto: 250000,
    estado: 'En Cartera',
    recibidoDeClienteId: 'cli-2',
    origen: 'TERCEROS'
  },
  {
    id: 'chq-102',
    numero: '10928374',
    banco: 'Banco Santander',
    cuitEmisor: '30-68945123-4',
    librador: 'Supermercados El Norte S.R.L.',
    fechaEmision: '2026-07-20',
    fechaCobro: '2026-08-20',
    monto: 500000,
    estado: 'En Cartera',
    recibidoDeClienteId: 'cli-1',
    origen: 'TERCEROS'
  }
];

export const INITIAL_COBROS: Cobro[] = [
  {
    id: 'cob-102',
    fecha: '2026-07-18',
    numeroRecibo: 'REC-000102',
    clienteId: 'cli-3',
    clienteRazonSocial: 'Boutique Gourmet San Isidro (Juan Carlos Pérez)',
    totalCobrado: 290400,
    imputaciones: [
      {
        facturaId: 'fv-003',
        numeroComprobante: 'Factura B 0001-00001044',
        montoImputado: 290400
      }
    ],
    formaPago: {
      efectivo: 90400,
      transferencia: {
        monto: 200000,
        banco: 'Banco Nación',
        comprobante: 'TR-998124'
      },
      cheques: [],
      retenciones: []
    },
    observaciones: 'Cobro de venta de café'
  }
];

export const INITIAL_PAGOS: Pago[] = [];

// Sample ARCA download (e.g. from Mis Comprobantes AFIP)
// Contains 1 invoice that is missing in system to allow user to test the Cotejo ARCA tool immediately!
export const INITIAL_ARCA_COMPROBANTES: ComprobanteARCA[] = [
  {
    id: 'arca-1',
    fecha: '2026-07-05',
    tipoComprobante: 'Factura A',
    puntoVenta: 1,
    numeroComprobante: 1042,
    cuitEmisorReceptor: '30-68945123-4',
    razonSocialEmisorReceptor: 'Supermercados El Norte S.R.L.',
    impNeto: 1500000,
    impIVA: 315000,
    impTotal: 1815000,
    cae: '74291823901928',
    tipoModulo: 'VENTA'
  },
  {
    id: 'arca-2',
    fecha: '2026-07-12',
    tipoComprobante: 'Factura A',
    puntoVenta: 1,
    numeroComprobante: 1043,
    cuitEmisorReceptor: '30-71122334-5',
    razonSocialEmisorReceptor: 'Estilo Urbano S.A.',
    impNeto: 500000,
    impIVA: 105000,
    impTotal: 605000,
    cae: '74291823901999',
    tipoModulo: 'VENTA'
  },
  {
    id: 'arca-3',
    fecha: '2026-07-25',
    tipoComprobante: 'Factura A',
    puntoVenta: 1,
    numeroComprobante: 1045,
    cuitEmisorReceptor: '30-68945123-4',
    razonSocialEmisorReceptor: 'Supermercados El Norte S.R.L.',
    impNeto: 800000,
    impIVA: 168000,
    impTotal: 968000,
    cae: '74291823902111',
    tipoModulo: 'VENTA' // PENDIENTE EN SISTEMA!
  },
  {
    id: 'arca-4',
    fecha: '2026-07-02',
    tipoComprobante: 'Factura A',
    puntoVenta: 3,
    numeroComprobante: 8840,
    cuitEmisorReceptor: '30-55443322-1',
    razonSocialEmisorReceptor: 'Logística e Industrial Argentina S.A.',
    impNeto: 1200000,
    impIVA: 252000,
    impTotal: 1452000,
    cae: '84910293849120',
    tipoModulo: 'COMPRA'
  },
  {
    id: 'arca-5',
    fecha: '2026-07-22',
    tipoComprobante: 'Factura A',
    puntoVenta: 1,
    numeroComprobante: 4099,
    cuitEmisorReceptor: '27-33112244-9',
    razonSocialEmisorReceptor: 'Servicios Tecnológicos Soluciones IT',
    impNeto: 150000,
    impIVA: 31500,
    impTotal: 181500,
    cae: '84910293849999',
    tipoModulo: 'COMPRA' // PENDIENTE EN SISTEMA COMPRAS!
  }
];

// Initial Bank Ledger (Sistema)
export const INITIAL_MOVIMIENTOS_BANCO: MovimientoBancoInterno[] = [
  {
    id: 'mb-1',
    fecha: '2026-07-18',
    concepto: 'Cobro de Venta Recibo REC-000102 - Boutique Gourmet',
    origen: 'COBRO',
    referencia: 'TR-998124',
    tipo: 'CREDITO',
    monto: 200000,
    conciliado: true,
    extractoRowId: 'ext-1'
  },
  {
    id: 'mb-2',
    fecha: '2026-07-28',
    concepto: 'Transferencia emitida a Logística e Industrial (Anticipo)',
    origen: 'PAGO',
    referencia: 'TR-771239',
    tipo: 'DEBITO',
    monto: 300000,
    conciliado: false
  }
];

// Initial Bank Statement (Resumen Bancario)
export const INITIAL_EXTRACTO_BANCARIO: ExtractoBancarioRow[] = [
  {
    id: 'ext-1',
    fecha: '2026-07-18',
    concepto: 'TRANSF RECIBIDA BOUTIQUE GOURMET CUIT 20284950118',
    referencia: 'TR-998124',
    debito: 0,
    credito: 200000,
    saldo: 1520000,
    conciliado: true,
    movimientoInternoId: 'mb-1'
  },
  {
    id: 'ext-2',
    fecha: '2026-07-29',
    concepto: 'IMPUESTO DEBITOS Y CREDITOS BANCARIOS LEY 25413',
    referencia: 'IMP-0726',
    debito: 1200,
    credito: 0,
    saldo: 1518800,
    conciliado: false
  },
  {
    id: 'ext-3',
    fecha: '2026-07-30',
    concepto: 'MANTENIMIENTO CUENTA CORRIENTE BANCARIA',
    referencia: 'MNT-0726',
    debito: 18500,
    credito: 0,
    saldo: 1500300,
    conciliado: false
  }
];
