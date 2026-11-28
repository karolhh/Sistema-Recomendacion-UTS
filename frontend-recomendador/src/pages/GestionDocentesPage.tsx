import { useState, useEffect } from 'react';
import { gestionService } from '../services/gestionService';
import type { DocenteDetalle } from '../types';

export const GestionDocentesPage = () => {
  const [docentes, setDocentes] = useState<DocenteDetalle[]>([]);
  const [docenteDetalle, setDocenteDetalle] = useState<DocenteDetalle | null>(null);

  const [filtroTexto, setFiltroTexto] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState<string>('todos');
  const [ordenAscendente, setOrdenAscendente] = useState(true);

  useEffect(() => {
    cargarDocentes();
  }, []);

  const cargarDocentes = async () => {
    try {
      const data = await gestionService.getAllDocentes();
      setDocentes(data);
    } catch (error) {
      console.error("Error cargando docentes", error);
    }
  };

  const obtenerVinculacion = (vinculacion: string | undefined) => {
    if (!vinculacion || vinculacion.trim() === '' || vinculacion.toUpperCase() === 'N/A') {
      return 'Cátedra';
    }
    return vinculacion;
  };

  const docentesFiltradosYOrdenados = docentes
    .filter((d) => {
      const coincideTexto = 
        d.nombre.toLowerCase().includes(filtroTexto.toLowerCase()) || 
        d.email.toLowerCase().includes(filtroTexto.toLowerCase());
      if (!coincideTexto) return false;

      const vinculacion = obtenerVinculacion(d.vinculacion).toLowerCase();
      
      if (filtroCategoria === 'todos') return true;
      if (filtroCategoria === 'tiempo completo') return vinculacion.includes('tiempo completo');
      if (filtroCategoria === 'medio tiempo') return vinculacion.includes('medio tiempo');
      if (filtroCategoria === 'catedra') return vinculacion.includes('cátedra');
      if (filtroCategoria === 'disponibles') return d.creditosDisponibles > 0;
      if (filtroCategoria === 'no disponibles') return d.creditosDisponibles <= 0;

      return true;
    })
    .sort((a, b) => {
      const nombreA = a.nombre.toLowerCase();
      const nombreB = b.nombre.toLowerCase();
      return ordenAscendente ? nombreA.localeCompare(nombreB) : nombreB.localeCompare(nombreA);
    });

  return (
    <div className="flex flex-col h-full bg-white">
      
      <div className="flex border-b border-gray-200 px-4 md:px-6 overflow-x-auto">
        <div className="py-4 px-2 font-semibold text-sm border-b-2 border-[#9BC31C] text-[#9BC31C] whitespace-nowrap">
          Directorio y Carga Docente
        </div>
      </div>

      <div className="flex-1 p-4 md:p-6 overflow-hidden flex flex-col">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-2">
          <h2 className="text-xl font-bold text-gray-700">Carga Académica</h2>
          <span className="text-sm text-gray-500">Total: {docentesFiltradosYOrdenados.length} docentes</span>
        </div>
        
        {/* FILTROS RESPONSIVE */}
        <div className="flex flex-col md:flex-row gap-2 md:gap-3 mb-4 w-full">
          <input 
            type="text" 
            placeholder="Buscar docente..." 
            value={filtroTexto} 
            onChange={(e) => setFiltroTexto(e.target.value)} 
            className="w-full md:flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#9BC31C]" 
          />
          <div className="flex gap-2 w-full md:w-auto">
            <select
              value={filtroCategoria}
              onChange={(e) => setFiltroCategoria(e.target.value)}
              className="w-1/2 md:w-auto px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#9BC31C] bg-gray-50 text-gray-700"
            >
              <option value="todos">Filtrar: Todos</option>
              <option value="tiempo completo">T. Completo</option>
              <option value="medio tiempo">M. Tiempo</option>
              <option value="catedra">Cátedra</option>
              <option value="disponibles">Disponibles</option>
              <option value="no disponibles">No Disponibles</option>
            </select>
            <select
              value={ordenAscendente ? 'asc' : 'desc'}
              onChange={(e) => setOrdenAscendente(e.target.value === 'asc')}
              className="w-1/2 md:w-auto px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#9BC31C] bg-gray-50 text-gray-700"
            >
              <option value="asc">A - Z</option>
              <option value="desc">Z - A</option>
            </select>
          </div>
        </div>
        
        {/* CONTENEDOR DE LA TABLA CON SCROLL HORIZONTAL EN MÓVILES */}
        <div className="flex-1 overflow-auto border border-gray-200 rounded-lg">
          <div className="min-w-[800px]"> {/* Ancho mínimo para que no se aplaste en celular */}
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100 text-gray-600 text-sm">
                  <th className="p-3 border-b">Docente</th>
                  <th className="p-3 border-b">Vinculación</th>
                  <th className="p-3 border-b text-center">Total Proyectos</th>
                  <th className="p-3 border-b text-center">Como Director</th>
                  <th className="p-3 border-b text-center">Como Evaluador</th>
                  <th className="p-3 border-b text-center">Créditos</th>
                  <th className="p-3 border-b text-center">Estado</th>
                  <th className="p-3 border-b text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {docentesFiltradosYOrdenados.length === 0 ? (
                  <tr><td colSpan={8} className="text-center p-4 text-gray-500">No se encontraron docentes con ese filtro.</td></tr>
                ) : (
                  docentesFiltradosYOrdenados.map((docente) => (
                    <tr key={docente.id} className="border-b hover:bg-gray-50 text-sm">
                      <td className="p-3 font-medium text-gray-800">
                        {docente.nombre}
                        <div className="text-xs text-gray-500">{docente.email}</div>
                      </td>
                      <td className="p-3 text-xs text-gray-600">{obtenerVinculacion(docente.vinculacion)}</td>
                      <td className="p-3 text-center font-bold">{docente.totalProyectos}</td>
                      <td className="p-3 text-center text-blue-600 font-bold">{docente.totalComoDirector}</td>
                      <td className="p-3 text-center text-purple-600 font-bold">{docente.totalComoEvaluador}</td>
                      <td className={`p-3 text-center font-bold ${docente.creditosDisponibles > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {docente.creditosDisponibles}
                      </td>
                      <td className="p-3 text-center">
                        {docente.creditosDisponibles > 0 ? (
                          <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-bold whitespace-nowrap">Disponible</span>
                        ) : (
                          <span className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs font-bold whitespace-nowrap">No Disponible</span>
                        )}
                      </td>
                      <td className="p-3 text-center">
                        <button onClick={() => setDocenteDetalle(docente)} className="text-[#9BC31C] font-semibold hover:underline text-xs bg-green-50 px-3 py-1 rounded whitespace-nowrap">
                          Ver Detalles
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* MODAL DETALLES */}
      {docenteDetalle && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-4 md:p-6 rounded-xl shadow-lg w-full max-w-3xl max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4 border-b pb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-800">{docenteDetalle.nombre}</h3>
                <p className="text-sm text-gray-600">{docenteDetalle.email}</p>
              </div>
              <button onClick={() => setDocenteDetalle(null)} className="text-gray-400 hover:text-red-500 text-2xl font-bold">&times;</button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 bg-gray-50 p-4 rounded-lg">
              <div>
                <p className="text-xs text-gray-500 uppercase">Vinculación</p>
                <p className="text-sm font-semibold">{obtenerVinculacion(docenteDetalle.vinculacion)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Créditos Disponibles</p>
                <p className={`text-sm font-bold ${docenteDetalle.creditosDisponibles > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {docenteDetalle.creditosDisponibles}
                </p>
              </div>
            </div>

            <h4 className="font-bold text-gray-700 mb-2">Historial de Proyectos Asignados:</h4>
            <div className="overflow-x-auto border border-gray-200 rounded-lg mb-4">
              <div className="min-w-[500px]">
                {docenteDetalle.proyectos && docenteDetalle.proyectos.length > 0 ? (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-100 text-gray-600 text-sm">
                        <th className="p-2 border-b">Título del Trabajo</th>
                        <th className="p-2 border-b text-center">Rol</th>
                        <th className="p-2 border-b text-center">Etapa</th>
                      </tr>
                    </thead>
                    <tbody>
                      {docenteDetalle.proyectos.map((proy, index) => (
                        <tr key={index} className="border-b text-sm hover:bg-gray-50">
                          <td className="p-2">{proy.titulo || 'Sin título'}</td>
                          <td className="p-2 text-center">
                            <span className={`px-2 py-1 rounded text-xs font-bold ${proy.rol === 'DIRECTOR' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                              {proy.rol}
                            </span>
                          </td>
                          <td className="p-2 text-center">{proy.etapa || 'Sin etapa'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="text-center p-6 bg-gray-50 border border-dashed border-gray-300">
                    <p className="text-sm text-gray-500">Este docente no tiene proyectos asignados actualmente.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button onClick={() => setDocenteDetalle(null)} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-6 rounded-lg transition w-full sm:w-auto">
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};