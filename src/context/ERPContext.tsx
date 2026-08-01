import React, { createContext, useContext, useState, useEffect } from 'react';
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
  ExtractoBancarioRow,
  ResultadoCotejoARCA
} from '../types';
import {
  INITIAL_CLIENTES,
  INITIAL_PROVEEDORES,
  INITIAL_FACTURAS_VENTA,
  INITIAL_FACTURAS_COMPRA,
  INITIAL_MOVIMIENTOS_CTACTE,
  INITIAL_CHEQUES,
  INITIAL_COBROS,
  INITIAL_PAGOS,
  INITIAL_ARCA_COMPROBANTES,
  INITIAL_MOVIMIENTOS_BANCO,
  INITIAL_EXTRACTO_BANCARIO
} from '../data/initialData';

interface ERPContextType {
  clientes: Cliente[];
  proveedores: Proveedor[];
  facturasVenta: FacturaVenta[];
  facturasCompra: FacturaCompra[];
  movimientosCtaCte: MovimientoCtaCte[];
  cheques: Cheque[];
  cobros: Cobro[];
  pagos: Pago[];
  comprobantesArca: ComprobanteARCA[];
  movimientosBanco: MovimientoBancoInterno[];
  extractoBancario: ExtractoBancarioRow[];
  periodoFiltro: string; // YYYY-MM
  setPeriodoFiltro: (periodo: string) => void;

  // Actions
  addCliente: (cliente: Omit<Cliente, 'id' | 'saldoActual'>) => void;
  addProveedor: (proveedor: Omit<Proveedor, 'id' | 'saldoActual'>) => void;
  emitirFacturaVenta: (data: Omit<FacturaVenta, 'id' | 'cae' | 'vencimientoCAE' | 'saldoPendiente'>) => FacturaVenta;
  registrarFacturaCompra: (data: Omit<FacturaCompra, 'id' | 'saldoPendiente'>) => FacturaCompra;
  registrarCobro: (cobroData: Omit<Cobro, 'id'>) => void;
  registrarPago: (pagoData: Omit<Pago, 'id'>) => void;
  
  // ARCA & AFIP
  agregarComprobantesArca: (records: Omit<ComprobanteARCA, 'id'>[]) => void;
  getCotejoARCA: () => ResultadoCotejoARCA[];
  importarFacturaArcaASistema: (arca: ComprobanteARCA) => void;

  // Bank Reconciliation
  importarExtractoBancario: (rows: Omit<ExtractoBancarioRow, 'id' | 'conciliado'>[]) => void;
  conciliarMovimiento: (movInternoId: string, extractoRowId: string) => void;
  desconciliarMovimiento: (movInternoId: string, extractoRowId: string) => void;
  autoConciliarBanco: () => number;

  // Cheques
  actualizarEstadoCheque: (chequeId: string, nuevoEstado: Cheque['estado']) => void;

  // Reset
  resetData: () => void;
}

const STORAGE_KEY = 'ERP_ARGENTINA_STATE_V1';

const ERPContext = createContext<ERPContextType | undefined>(undefined);

export const ERPProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [clientes, setClientes] = useState<Cliente[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved).clientes || INITIAL_CLIENTES;
      } catch (e) {
        return INITIAL_CLIENTES;
      }
    }
    return INITIAL_CLIENTES;
  });

  const [proveedores, setProveedores] = useState<Proveedor[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { return JSON.parse(saved).proveedores || INITIAL_PROVEEDORES; } catch (e) { return INITIAL_PROVEEDORES; }
    }
    return INITIAL_PROVEEDORES;
  });

  const [facturasVenta, setFacturasVenta] = useState<FacturaVenta[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { return JSON.parse(saved).facturasVenta || INITIAL_FACTURAS_VENTA; } catch (e) { return INITIAL_FACTURAS_VENTA; }
    }
    return INITIAL_FACTURAS_VENTA;
  });

  const [facturasCompra, setFacturasCompra] = useState<FacturaCompra[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { return JSON.parse(saved).facturasCompra || INITIAL_FACTURAS_COMPRA; } catch (e) { return INITIAL_FACTURAS_COMPRA; }
    }
    return INITIAL_FACTURAS_COMPRA;
  });

  const [movimientosCtaCte, setMovimientosCtaCte] = useState<MovimientoCtaCte[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { return JSON.parse(saved).movimientosCtaCte || INITIAL_MOVIMIENTOS_CTACTE; } catch (e) { return INITIAL_MOVIMIENTOS_CTACTE; }
    }
    return INITIAL_MOVIMIENTOS_CTACTE;
  });

  const [cheques, setCheques] = useState<Cheque[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { return JSON.parse(saved).cheques || INITIAL_CHEQUES; } catch (e) { return INITIAL_CHEQUES; }
    }
    return INITIAL_CHEQUES;
  });

  const [cobros, setCobros] = useState<Cobro[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { return JSON.parse(saved).cobros || INITIAL_COBROS; } catch (e) { return INITIAL_COBROS; }
    }
    return INITIAL_COBROS;
  });

  const [pagos, setPagos] = useState<Pago[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { return JSON.parse(saved).pagos || INITIAL_PAGOS; } catch (e) { return INITIAL_PAGOS; }
    }
    return INITIAL_PAGOS;
  });

  const [comprobantesArca, setComprobantesArca] = useState<ComprobanteARCA[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { return JSON.parse(saved).comprobantesArca || INITIAL_ARCA_COMPROBANTES; } catch (e) { return INITIAL_ARCA_COMPROBANTES; }
    }
    return INITIAL_ARCA_COMPROBANTES;
  });

  const [movimientosBanco, setMovimientosBanco] = useState<MovimientoBancoInterno[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { return JSON.parse(saved).movimientosBanco || INITIAL_MOVIMIENTOS_BANCO; } catch (e) { return INITIAL_MOVIMIENTOS_BANCO; }
    }
    return INITIAL_MOVIMIENTOS_BANCO;
  });

  const [extractoBancario, setExtractoBancario] = useState<ExtractoBancarioRow[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { return JSON.parse(saved).extractoBancario || INITIAL_EXTRACTO_BANCARIO; } catch (e) { return INITIAL_EXTRACTO_BANCARIO; }
    }
    return INITIAL_EXTRACTO_BANCARIO;
  });

  const [periodoFiltro, setPeriodoFiltro] = useState<string>('2026-07');

  // Save state to localStorage whenever it changes
  useEffect(() => {
    const stateToSave = {
      clientes,
      proveedores,
      facturasVenta,
      facturasCompra,
      movimientosCtaCte,
      cheques,
      cobros,
      pagos,
      comprobantesArca,
      movimientosBanco,
      extractoBancario
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
  }, [
    clientes,
    proveedores,
    facturasVenta,
    facturasCompra,
    movimientosCtaCte,
    cheques,
    cobros,
    pagos,
    comprobantesArca,
    movimientosBanco,
    extractoBancario
  ]);

  const addCliente = (clienteData: Omit<Cliente, 'id' | 'saldoActual'>) => {
    const newCliente: Cliente = {
      ...clienteData,
      id: 'cli-' + Date.now(),
      saldoActual: 0
    };
    setClientes(prev => [...prev, newCliente]);
  };

  const addProveedor = (proveedorData: Omit<Proveedor, 'id' | 'saldoActual'>) => {
    const newProveedor: Proveedor = {
      ...proveedorData,
      id: 'prov-' + Date.now(),
      saldoActual: 0
    };
    setProveedores(prev => [...prev, newProveedor]);
  };

  const emitirFacturaVenta = (data: Omit<FacturaVenta, 'id' | 'cae' | 'vencimientoCAE' | 'saldoPendiente'>): FacturaVenta => {
    // Generate realistic CAE (14 digits) and CAE Expiration date
    const randomCAE = Math.floor(10000000000000 + Math.random() * 90000000000000).toString();
    const fechaObj = new Date(data.fecha);
    fechaObj.setDate(fechaObj.getDate() + 10);
    const vencimientoCAE = fechaObj.toISOString().split('T')[0];

    const isNotaCredito = data.tipoComprobante.includes('Nota de Crédito');
    const esSumaDeuda = !isNotaCredito; // Facturas y N/D aumentan saldo cliente (+), N/C disminuyen (-)
    const saldoPendiente = isNotaCredito ? 0 : data.total;

    const newFactura: FacturaVenta = {
      ...data,
      id: 'fv-' + Date.now(),
      cae: randomCAE,
      vencimientoCAE,
      saldoPendiente
    };

    setFacturasVenta(prev => [newFactura, ...prev]);

    // Update Cliente Saldo
    setClientes(prev => prev.map(c => {
      if (c.id === data.clienteId) {
        const nuevoSaldo = esSumaDeuda ? c.saldoActual + data.total : c.saldoActual - data.total;
        return { ...c, saldoActual: nuevoSaldo };
      }
      return c;
    }));

    // Register Movimiento Cta Cte
    const numFormateado = `${data.tipoComprobante} ${data.puntoVenta.toString().padStart(4, '0')}-${data.numeroComprobante.toString().padStart(8, '0')}`;
    const newMovCtaCte: MovimientoCtaCte = {
      id: 'mct-' + Date.now(),
      entidadId: data.clienteId,
      entidadTipo: 'CLIENTE',
      entidadNombre: data.clienteRazonSocial,
      fecha: data.fecha,
      tipoOperacion: isNotaCredito ? 'NOTA_CREDITO_VENTA' : 'FACTURA_VENTA',
      comprobanteReferencia: numFormateado,
      debe: esSumaDeuda ? data.total : 0,
      haber: isNotaCredito ? data.total : 0,
      saldoResultante: 0, // Calculated dynamically in ledger views
      observaciones: `Emisión de ${data.tipoComprobante} - Concepto: ${data.concepto}`
    };
    setMovimientosCtaCte(prev => [newMovCtaCte, ...prev]);

    return newFactura;
  };

  const registrarFacturaCompra = (data: Omit<FacturaCompra, 'id' | 'saldoPendiente'>): FacturaCompra => {
    const isNotaCredito = data.tipoComprobante.includes('Nota de Crédito');
    const esSumaDeudaProv = !isNotaCredito;
    const saldoPendiente = isNotaCredito ? 0 : data.total;

    const newFactura: FacturaCompra = {
      ...data,
      id: 'fc-' + Date.now(),
      saldoPendiente
    };

    setFacturasCompra(prev => [newFactura, ...prev]);

    // Update Proveedor Saldo
    setProveedores(prev => prev.map(p => {
      if (p.id === data.proveedorId) {
        const nuevoSaldo = esSumaDeudaProv ? p.saldoActual + data.total : p.saldoActual - data.total;
        return { ...p, saldoActual: nuevoSaldo };
      }
      return p;
    }));

    // Register Movimiento Cta Cte
    const numFormateado = `${data.tipoComprobante} ${data.puntoVenta.toString().padStart(4, '0')}-${data.numeroComprobante.toString().padStart(8, '0')}`;
    const newMovCtaCte: MovimientoCtaCte = {
      id: 'mct-' + Date.now(),
      entidadId: data.proveedorId,
      entidadTipo: 'PROVEEDOR',
      entidadNombre: data.proveedorRazonSocial,
      fecha: data.fecha,
      tipoOperacion: isNotaCredito ? 'NOTA_CREDITO_COMPRA' : 'FACTURA_COMPRA',
      comprobanteReferencia: numFormateado,
      debe: isNotaCredito ? data.total : 0,
      haber: esSumaDeudaProv ? data.total : 0,
      saldoResultante: 0,
      observaciones: `Registro Factura Compra de Proveedor - ${data.concepto}`
    };
    setMovimientosCtaCte(prev => [newMovCtaCte, ...prev]);

    return newFactura;
  };

  const registrarCobro = (cobroData: Omit<Cobro, 'id'>) => {
    const cobroId = 'cob-' + Date.now();
    const newCobro: Cobro = {
      ...cobroData,
      id: cobroId
    };

    setCobros(prev => [newCobro, ...prev]);

    // Lower customer balance
    setClientes(prev => prev.map(c => {
      if (c.id === cobroData.clienteId) {
        return { ...c, saldoActual: Math.max(0, c.saldoActual - cobroData.totalCobrado) };
      }
      return c;
    }));

    // Lower open invoices pending balances
    if (cobroData.imputaciones && cobroData.imputaciones.length > 0) {
      setFacturasVenta(prev => prev.map(fv => {
        const imp = cobroData.imputaciones.find(i => i.facturaId === fv.id);
        if (imp) {
          const nuevoSaldo = Math.max(0, fv.saldoPendiente - imp.montoImputado);
          return {
            ...fv,
            saldoPendiente: nuevoSaldo,
            estado: nuevoSaldo === 0 ? 'Pagada' : 'Parcialmente Pagada'
          };
        }
        return fv;
      }));
    }

    // Add Cta Cte entry
    const newMovCtaCte: MovimientoCtaCte = {
      id: 'mct-' + Date.now(),
      entidadId: cobroData.clienteId,
      entidadTipo: 'CLIENTE',
      entidadNombre: cobroData.clienteRazonSocial,
      fecha: cobroData.fecha,
      tipoOperacion: 'COBRO',
      comprobanteReferencia: `Recibo ${cobroData.numeroRecibo}`,
      debe: 0,
      haber: cobroData.totalCobrado,
      saldoResultante: 0,
      observaciones: `Cobro a cliente - ${cobroData.observaciones || 'Imputación a facturas'}`
    };
    setMovimientosCtaCte(prev => [newMovCtaCte, ...prev]);

    // Handle new checks added to portfolio
    if (cobroData.formaPago.cheques && cobroData.formaPago.cheques.length > 0) {
      setCheques(prev => [...cobroData.formaPago.cheques, ...prev]);
    }

    // Handle bank transfer movement
    if (cobroData.formaPago.transferencia && cobroData.formaPago.transferencia.monto > 0) {
      const newBankMov: MovimientoBancoInterno = {
        id: 'mb-' + Date.now(),
        fecha: cobroData.fecha,
        concepto: `Cobro Recibo ${cobroData.numeroRecibo} - ${cobroData.clienteRazonSocial}`,
        origen: 'COBRO',
        referencia: cobroData.formaPago.transferencia.comprobante || cobroData.numeroRecibo,
        tipo: 'CREDITO',
        monto: cobroData.formaPago.transferencia.monto,
        conciliado: false
      };
      setMovimientosBanco(prev => [newBankMov, ...prev]);
    }
  };

  const registrarPago = (pagoData: Omit<Pago, 'id'>) => {
    const pagoId = 'pago-' + Date.now();
    const newPago: Pago = {
      ...pagoData,
      id: pagoId
    };

    setPagos(prev => [newPago, ...prev]);

    // Lower supplier debt
    setProveedores(prev => prev.map(p => {
      if (p.id === pagoData.proveedorId) {
        return { ...p, saldoActual: Math.max(0, p.saldoActual - pagoData.totalPagado) };
      }
      return p;
    }));

    // Lower open purchase invoices pending balance
    if (pagoData.imputaciones && pagoData.imputaciones.length > 0) {
      setFacturasCompra(prev => prev.map(fc => {
        const imp = pagoData.imputaciones.find(i => i.facturaId === fc.id);
        if (imp) {
          const nuevoSaldo = Math.max(0, fc.saldoPendiente - imp.montoImputado);
          return {
            ...fc,
            saldoPendiente: nuevoSaldo,
            estado: nuevoSaldo === 0 ? 'Pagada' : 'Parcialmente Pagada'
          };
        }
        return fc;
      }));
    }

    // Add Cta Cte entry (Debe = Disminuye deuda con proveedor)
    const newMovCtaCte: MovimientoCtaCte = {
      id: 'mct-' + Date.now(),
      entidadId: pagoData.proveedorId,
      entidadTipo: 'PROVEEDOR',
      entidadNombre: pagoData.proveedorRazonSocial,
      fecha: pagoData.fecha,
      tipoOperacion: 'PAGO',
      comprobanteReferencia: `Orden Pago ${pagoData.numeroOrdenPago}`,
      debe: pagoData.totalPagado,
      haber: 0,
      saldoResultante: 0,
      observaciones: `Orden de pago a proveedor - ${pagoData.observaciones || ''}`
    };
    setMovimientosCtaCte(prev => [newMovCtaCte, ...prev]);

    // Mark third-party checks as delivered/endorsed to supplier
    if (pagoData.formaPago.chequesTercerosIds && pagoData.formaPago.chequesTercerosIds.length > 0) {
      setCheques(prev => prev.map(ch => {
        if (pagoData.formaPago.chequesTercerosIds.includes(ch.id)) {
          return {
            ...ch,
            estado: 'Entregado a Proveedor',
            entregadoAProveedorId: pagoData.proveedorId
          };
        }
        return ch;
      }));
    }

    // Add bank transfer debit
    if (pagoData.formaPago.transferencia && pagoData.formaPago.transferencia.monto > 0) {
      const newBankMov: MovimientoBancoInterno = {
        id: 'mb-' + Date.now(),
        fecha: pagoData.fecha,
        concepto: `Pago OP ${pagoData.numeroOrdenPago} - ${pagoData.proveedorRazonSocial}`,
        origen: 'PAGO',
        referencia: pagoData.formaPago.transferencia.comprobante || pagoData.numeroOrdenPago,
        tipo: 'DEBITO',
        monto: pagoData.formaPago.transferencia.monto,
        conciliado: false
      };
      setMovimientosBanco(prev => [newBankMov, ...prev]);
    }
  };

  const agregarComprobantesArca = (records: Omit<ComprobanteARCA, 'id'>[]) => {
    const formatted = records.map((r, i) => ({
      ...r,
      id: 'arca-' + Date.now() + '-' + i
    }));
    setComprobantesArca(prev => [...formatted, ...prev]);
  };

  // Cotejo ARCA / AFIP vs. Sistema
  const getCotejoARCA = (): ResultadoCotejoARCA[] => {
    const resultados: ResultadoCotejoARCA[] = [];

    comprobantesArca.forEach(arca => {
      let match: FacturaVenta | FacturaCompra | undefined;

      if (arca.tipoModulo === 'VENTA') {
        match = facturasVenta.find(fv => 
          fv.puntoVenta === arca.puntoVenta &&
          fv.numeroComprobante === arca.numeroComprobante &&
          fv.tipoComprobante === arca.tipoComprobante
        );
      } else {
        match = facturasCompra.find(fc => 
          fc.puntoVenta === arca.puntoVenta &&
          fc.numeroComprobante === arca.numeroComprobante &&
          fc.tipoComprobante === arca.tipoComprobante
        );
      }

      if (!match) {
        resultados.push({
          arca,
          estadoCotejo: 'FALTA_EN_SISTEMA'
        });
      } else {
        const diff = Math.abs(match.total - arca.impTotal);
        if (diff > 1) { // 1 peso threshold
          resultados.push({
            arca,
            sistemaMatch: match,
            estadoCotejo: 'DIFERENCIA_MONTO',
            diferencia: match.total - arca.impTotal
          });
        } else {
          resultados.push({
            arca,
            sistemaMatch: match,
            estadoCotejo: 'COINCIDENCIA_EXACTA'
          });
        }
      }
    });

    return resultados;
  };

  const importarFacturaArcaASistema = (arca: ComprobanteARCA) => {
    if (arca.tipoModulo === 'VENTA') {
      // Find or match client by CUIT
      let cliente = clientes.find(c => c.cuit.replace(/\D/g, '') === arca.cuitEmisorReceptor.replace(/\D/g, ''));
      if (!cliente) {
        cliente = {
          id: 'cli-' + Date.now(),
          razonSocial: arca.razonSocialEmisorReceptor || 'Cliente CUIT ' + arca.cuitEmisorReceptor,
          cuit: arca.cuitEmisorReceptor,
          condicionIVA: 'Responsable Inscripto',
          direccion: 'CABA',
          email: '',
          telefono: '',
          limiteCredito: 1000000,
          saldoActual: 0
        };
        setClientes(prev => [...prev, cliente!]);
      }

      emitirFacturaVenta({
        fecha: arca.fecha,
        puntoVenta: arca.puntoVenta,
        numeroComprobante: arca.numeroComprobante,
        tipoComprobante: arca.tipoComprobante,
        clienteId: cliente.id,
        clienteRazonSocial: cliente.razonSocial,
        clienteCuit: cliente.cuit,
        clienteCondicionIVA: cliente.condicionIVA,
        concepto: 'Importado desde Cotejo ARCA',
        items: [
          {
            id: 'item-1',
            descripcion: 'Venta según Registro ARCA',
            cantidad: 1,
            precioUnitario: arca.impNeto,
            alicuotaIVA: 21,
            subtotalNeto: arca.impNeto,
            montoIVA: arca.impIVA
          }
        ],
        subtotalNeto21: arca.impNeto,
        subtotalNeto105: 0,
        subtotalExento: 0,
        iva21: arca.impIVA,
        iva105: 0,
        percepcionIIBB: 0,
        percepcionIVA: 0,
        total: arca.impTotal,
        estado: 'Emitida',
        periodoImpositivo: arca.fecha.substring(0, 7)
      });
    } else {
      // Purchase invoice
      let prov = proveedores.find(p => p.cuit.replace(/\D/g, '') === arca.cuitEmisorReceptor.replace(/\D/g, ''));
      if (!prov) {
        prov = {
          id: 'prov-' + Date.now(),
          razonSocial: arca.razonSocialEmisorReceptor || 'Proveedor CUIT ' + arca.cuitEmisorReceptor,
          cuit: arca.cuitEmisorReceptor,
          condicionIVA: 'Responsable Inscripto',
          direccion: 'CABA',
          email: '',
          telefono: '',
          alicuotaRetencionIIBB: 0,
          alicuotaRetencionGanancias: 0,
          saldoActual: 0
        };
        setProveedores(prev => [...prev, prov!]);
      }

      registrarFacturaCompra({
        fecha: arca.fecha,
        puntoVenta: arca.puntoVenta,
        numeroComprobante: arca.numeroComprobante,
        tipoComprobante: arca.tipoComprobante,
        proveedorId: prov.id,
        proveedorRazonSocial: prov.razonSocial,
        proveedorCuit: prov.cuit,
        concepto: 'Importado desde Cotejo ARCA',
        netoGravado21: arca.impNeto,
        netoGravado105: 0,
        exento: 0,
        iva21: arca.impIVA,
        iva105: 0,
        percepcionIVA: 0,
        percepcionIIBB: 0,
        impuestosInternos: 0,
        total: arca.impTotal,
        estado: 'Emitida',
        periodoImpositivo: arca.fecha.substring(0, 7)
      });
    }
  };

  const importarExtractoBancario = (rows: Omit<ExtractoBancarioRow, 'id' | 'conciliado'>[]) => {
    const formatted = rows.map((r, index) => ({
      ...r,
      id: 'ext-' + Date.now() + '-' + index,
      conciliado: false
    }));
    setExtractoBancario(prev => [...formatted, ...prev]);
  };

  const conciliarMovimiento = (movInternoId: string, extractoRowId: string) => {
    setMovimientosBanco(prev => prev.map(m => {
      if (m.id === movInternoId) {
        return { ...m, conciliado: true, extractoRowId };
      }
      return m;
    }));
    setExtractoBancario(prev => prev.map(e => {
      if (e.id === extractoRowId) {
        return { ...e, conciliado: true, movimientoInternoId: movInternoId };
      }
      return e;
    }));
  };

  const desconciliarMovimiento = (movInternoId: string, extractoRowId: string) => {
    setMovimientosBanco(prev => prev.map(m => {
      if (m.id === movInternoId) {
        return { ...m, conciliado: false, extractoRowId: undefined };
      }
      return m;
    }));
    setExtractoBancario(prev => prev.map(e => {
      if (e.id === extractoRowId) {
        return { ...e, conciliado: false, movimientoInternoId: undefined };
      }
      return e;
    }));
  };

  const autoConciliarBanco = (): number => {
    let count = 0;
    const sinConciliarInternos = movimientosBanco.filter(m => !m.conciliado);
    const sinConciliarExtracto = extractoBancario.filter(e => !e.conciliado);

    sinConciliarInternos.forEach(m => {
      const match = sinConciliarExtracto.find(e => {
        if (e.conciliado) return false;
        const montoCoincide = m.tipo === 'CREDITO' ? Math.abs(e.credito - m.monto) < 0.01 : Math.abs(e.debito - m.monto) < 0.01;
        // Reference or close date matching
        const refMatch = e.referencia && m.referencia && (e.referencia.includes(m.referencia) || m.referencia.includes(e.referencia));
        return montoCoincide || refMatch;
      });

      if (match) {
        conciliarMovimiento(m.id, match.id);
        count++;
      }
    });

    return count;
  };

  const actualizarEstadoCheque = (chequeId: string, nuevoEstado: Cheque['estado']) => {
    setCheques(prev => prev.map(ch => ch.id === chequeId ? { ...ch, estado: nuevoEstado } : ch));
  };

  const resetData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setClientes(INITIAL_CLIENTES);
    setProveedores(INITIAL_PROVEEDORES);
    setFacturasVenta(INITIAL_FACTURAS_VENTA);
    setFacturasCompra(INITIAL_FACTURAS_COMPRA);
    setMovimientosCtaCte(INITIAL_MOVIMIENTOS_CTACTE);
    setCheques(INITIAL_CHEQUES);
    setCobros(INITIAL_COBROS);
    setPagos(INITIAL_PAGOS);
    setComprobantesArca(INITIAL_ARCA_COMPROBANTES);
    setMovimientosBanco(INITIAL_MOVIMIENTOS_BANCO);
    setExtractoBancario(INITIAL_EXTRACTO_BANCARIO);
  };

  return (
    <ERPContext.Provider
      value={{
        clientes,
        proveedores,
        facturasVenta,
        facturasCompra,
        movimientosCtaCte,
        cheques,
        cobros,
        pagos,
        comprobantesArca,
        movimientosBanco,
        extractoBancario,
        periodoFiltro,
        setPeriodoFiltro,
        addCliente,
        addProveedor,
        emitirFacturaVenta,
        registrarFacturaCompra,
        registrarCobro,
        registrarPago,
        agregarComprobantesArca,
        getCotejoARCA,
        importarFacturaArcaASistema,
        importarExtractoBancario,
        conciliarMovimiento,
        desconciliarMovimiento,
        autoConciliarBanco,
        actualizarEstadoCheque,
        resetData
      }}
    >
      {children}
    </ERPContext.Provider>
  );
};

export const useERP = () => {
  const context = useContext(ERPContext);
  if (!context) {
    throw new Error('useERP must be used within an ERPProvider');
  }
  return context;
};
