import React, { useState } from 'react';
import { ERPProvider } from './context/ERPContext';
import { Navbar, ActiveModule } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { VentasModule } from './components/VentasModule';
import { ComprasModule } from './components/ComprasModule';
import { ImpositivoModule } from './components/ImpositivoModule';
import { CuentasCorrientesModule } from './components/CuentasCorrientesModule';
import { TesoreriaModule } from './components/TesoreriaModule';
import { ConciliacionBancariaModule } from './components/ConciliacionBancariaModule';

import { NuevaFacturaVentaModal } from './components/NuevaFacturaVentaModal';
import { NuevaFacturaCompraModal } from './components/NuevaFacturaCompraModal';
import { NuevoCobroModal } from './components/NuevoCobroModal';
import { NuevoPagoModal } from './components/NuevoPagoModal';

export function ERPContent() {
  const [activeModule, setActiveModule] = useState<ActiveModule>('dashboard');

  // Modals state
  const [isNuevaVentaOpen, setIsNuevaVentaOpen] = useState(false);
  const [isNuevaCompraOpen, setIsNuevaCompraOpen] = useState(false);
  const [isNuevoCobroOpen, setIsNuevoCobroOpen] = useState(false);
  const [isNuevoPagoOpen, setIsNuevoPagoOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans antialiased flex flex-col">
      {/* Header & Main Navbar */}
      <Navbar activeModule={activeModule} setActiveModule={setActiveModule} />

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeModule === 'dashboard' && (
          <Dashboard
            setActiveModule={setActiveModule}
            onOpenNuevaFacturaVenta={() => setIsNuevaVentaOpen(true)}
            onOpenNuevaFacturaCompra={() => setIsNuevaCompraOpen(true)}
            onOpenNuevoCobro={() => setIsNuevoCobroOpen(true)}
            onOpenNuevoPago={() => setIsNuevoPagoOpen(true)}
          />
        )}

        {activeModule === 'ventas' && (
          <VentasModule onOpenNuevaFactura={() => setIsNuevaVentaOpen(true)} />
        )}

        {activeModule === 'compras' && (
          <ComprasModule onOpenNuevaCompra={() => setIsNuevaCompraOpen(true)} />
        )}

        {activeModule === 'impositivo' && <ImpositivoModule />}

        {activeModule === 'cuentas-corrientes' && <CuentasCorrientesModule />}

        {activeModule === 'tesoreria' && (
          <TesoreriaModule
            onOpenNuevoCobro={() => setIsNuevoCobroOpen(true)}
            onOpenNuevoPago={() => setIsNuevoPagoOpen(true)}
          />
        )}

        {activeModule === 'conciliacion' && <ConciliacionBancariaModule />}
      </main>

      {/* Global Modals */}
      <NuevaFacturaVentaModal
        isOpen={isNuevaVentaOpen}
        onClose={() => setIsNuevaVentaOpen(false)}
      />

      <NuevaFacturaCompraModal
        isOpen={isNuevaCompraOpen}
        onClose={() => setIsNuevaCompraOpen(false)}
      />

      <NuevoCobroModal
        isOpen={isNuevoCobroOpen}
        onClose={() => setIsNuevoCobroOpen(false)}
      />

      <NuevoPagoModal
        isOpen={isNuevoPagoOpen}
        onClose={() => setIsNuevoPagoOpen(false)}
      />

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Sistema ERP Contable, Ventas, ARCA/AFIP & Tesorería • República Argentina</span>
          <span className="font-semibold text-slate-400">Distribuidora San Martín S.A. (CUIT 30-71234567-8)</span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ERPProvider>
      <ERPContent />
    </ERPProvider>
  );
}
