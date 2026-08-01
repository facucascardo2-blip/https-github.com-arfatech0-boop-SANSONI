import React from 'react';
import {
  LayoutDashboard,
  ShoppingCart,
  ShoppingBag,
  FileSpreadsheet,
  Users,
  Wallet,
  Landmark,
  RefreshCw
} from 'lucide-react';
import { useERP } from '../context/ERPContext';

export type ActiveModule = 
  | 'dashboard'
  | 'ventas'
  | 'compras'
  | 'impositivo'
  | 'cuentas-corrientes'
  | 'tesoreria'
  | 'conciliacion';

interface NavbarProps {
  activeModule: ActiveModule;
  setActiveModule: (module: ActiveModule) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeModule, setActiveModule }) => {
  const { getCotejoARCA, resetData } = useERP();
  const arcaResultados = getCotejoARCA();
  const faltantesEnSistema = arcaResultados.filter(r => r.estadoCotejo === 'FALTA_EN_SISTEMA').length;

  const navItems = [
    { id: 'dashboard' as ActiveModule, label: 'Inicio', icon: LayoutDashboard },
    { id: 'ventas' as ActiveModule, label: 'Ventas & Facturación', icon: ShoppingCart },
    { id: 'compras' as ActiveModule, label: 'Compras & Insumos', icon: ShoppingBag },
    {
      id: 'impositivo' as ActiveModule,
      label: 'Impositivo & ARCA',
      icon: FileSpreadsheet,
      badge: faltantesEnSistema > 0 ? `${faltantesEnSistema} pendientes` : undefined
    },
    { id: 'cuentas-corrientes' as ActiveModule, label: 'Cuentas Corrientes', icon: Users },
    { id: 'tesoreria' as ActiveModule, label: 'Tesorería & Cobros/Pagos', icon: Wallet },
    { id: 'conciliacion' as ActiveModule, label: 'Conciliación Bancaria', icon: Landmark },
  ];

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Company Name */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center font-bold text-white shadow-inner">
              ERP
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-100 leading-tight">Distribuidora San Martín S.A.</h1>
              <p className="text-xs text-slate-400">CUIT: 30-71234567-8 • Resp. Inscripto</p>
            </div>
          </div>

          {/* Reset Demo Data Button */}
          <button
            onClick={() => {
              if (window.confirm('¿Desea restablecer los datos de demostración iniciales?')) {
                resetData();
              }
            }}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 hover:text-white rounded-lg transition-colors border border-slate-700"
            title="Restablecer datos demo"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Restablecer Demo</span>
          </button>
        </div>

        {/* Module Navigation Tabs */}
        <nav className="flex space-x-1 overflow-x-auto pb-2 scrollbar-none pt-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                id={`nav-btn-${item.id}`}
                onClick={() => setActiveModule(item.id)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm font-semibold'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
                {item.badge && (
                  <span className="ml-1.5 px-1.5 py-0.5 text-[10px] font-bold bg-amber-500 text-slate-950 rounded-full animate-pulse">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
