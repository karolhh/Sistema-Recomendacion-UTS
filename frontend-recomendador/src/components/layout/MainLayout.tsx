import { type ReactNode, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  MagnifyingGlassIcon, 
  UserGroupIcon, 
  Bars3Icon,
  XMarkIcon
} from '@heroicons/react/24/outline';

interface MainLayoutProps {
  children: ReactNode;
}

export const MainLayout = ({ children }: MainLayoutProps) => {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  const menuItems = [
    { path: '/', label: 'Asignar Trabajos', icon: MagnifyingGlassIcon },
    { path: '/docentes', label: 'Gestión Docentes', icon: UserGroupIcon },
  ];

  return (
    <div className="h-screen bg-gray-50 flex overflow-hidden">
      
      {/* ======================= MENÚ LATERAL ======================= */}
      <aside className={`hidden lg:flex m-4 mr-0 bg-white rounded-xl shadow-sm flex-col transition-all duration-300 ease-in-out ${isMenuOpen ? 'w-64' : 'w-20'}`}>
        <div className={`h-[70px] border-b flex items-center ${isMenuOpen ? 'justify-between px-4' : 'justify-center px-2'}`}>
          <img src="/logo-uts.png" alt="UTS" className={`transition-all duration-300 ${isMenuOpen ? 'h-10 w-auto opacity-100' : 'w-0 opacity-0 overflow-hidden'}`} />
          <button onClick={toggleMenu} className="text-gray-600 hover:text-[#9BC31C] focus:outline-none border border-gray-200 rounded-lg p-2 hover:bg-gray-50 transition-colors flex-shrink-0">
            <Bars3Icon className="h-6 w-6" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center rounded-lg transition-all duration-300 ${
                  isMenuOpen ? 'px-4 py-3 gap-3' : 'justify-center p-3'
                } ${
                  location.pathname === item.path
                    ? 'bg-[#9BC31C] text-white font-semibold shadow-sm'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
                title={!isMenuOpen ? item.label : ''}
              >
                <Icon className="h-6 w-6 flex-shrink-0" />
                <span className={`whitespace-nowrap transition-all duration-300 ${isMenuOpen ? 'opacity-100 block' : 'opacity-0 hidden'}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* ======================= MENÚ MÓVIL ======================= */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black bg-opacity-50" onClick={toggleMobileMenu}></div>
          <aside className="relative w-64 max-w-sm bg-white h-full shadow-xl flex flex-col">
            <div className="h-[70px] border-b flex items-center justify-between px-4">
              <img src="/logo-uts.png" alt="UTS" className="h-10 w-auto" />
              <button onClick={toggleMobileMenu} className="text-gray-500 hover:text-red-500 p-2">
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>
            <nav className="flex-1 p-4 space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={toggleMobileMenu}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                      location.pathname === item.path
                        ? 'bg-[#9BC31C] text-white font-semibold'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* ======================= CONTENIDO PRINCIPAL ======================= */}
      <div className="flex-1 flex flex-col p-2 sm:p-4 overflow-hidden w-full h-screen">
        
        {/* HEADER (Topbar) */}
        <header className="bg-white shadow-sm h-[70px] px-4 sm:px-6 flex justify-between items-center rounded-xl mb-4 shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={toggleMobileMenu} className="lg:hidden text-gray-600 hover:text-[#9BC31C] p-1">
              <Bars3Icon className="h-7 w-7" />
            </button>
            <h1 className="text-lg sm:text-xl font-semibold text-gray-800 hidden sm:block">
              Sistema de Recomendación
            </h1>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 sm:w-9 sm:h-9 bg-gray-200 rounded-full flex items-center justify-center text-gray-500">
              👤
            </div>
            <span className="text-sm text-gray-600 font-medium hidden md:block">
              Comité de Trabajos de Grado
            </span>
          </div>
        </header>

        {}
        <main className="flex-1 overflow-hidden bg-white rounded-xl shadow-sm">
          {children}
        </main>
      </div>
    </div>
  );
};