import { useState, useEffect } from 'react';
import { recomendacionService } from '../services/recomendacionService';
import { asignacionService } from '../services/asignacionService';
import type { Recomendacion, DocenteDetalle } from '../types';
import api from '../services/api';

export const PanelComitePage = () => {
  const [activeTab, setActiveTab] = useState<'pendientes' | 'asignados'>('pendientes');
  
  const [trabajos, setTrabajos] = useState<any[]>([]); 
  const [trabajoSeleccionado, setTrabajoSeleccionado] = useState<any | null>(null);
  const [recomendacion, setRecomendacion] = useState<Recomendacion | null>(null);
  const [buscando, setBuscando] = useState(false);
  
  const [filtroTexto, setFiltroTexto] = useState('');
  const [filtroTipo, setFiltroTipo] = useState<'titulo' | 'estudiante' | 'id'>('titulo');
  const [ordenAscendente, setOrdenAscendente] = useState(true); 

  const [directorSeleccionado, setDirectorSeleccionado] = useState<string>('');
  const [evaluadorSeleccionado, setEvaluadorSeleccionado] = useState<string>('');
  const [mensaje, setMensaje] = useState<string>('');

  const [docentes, setDocentes] = useState<DocenteDetalle[]>([]);
  const [mostrarModal, setMostrarModal] = useState(false);

  const [paginaActual, setPaginaActual] = useState(1);
  const itemsPorPagina = 5;

  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    setPaginaActual(1);
  }, [filtroTexto, filtroTipo, ordenAscendente, activeTab]);

  const cargarDatos = async () => {
    try {
      const response = await api.get('/trabajos/con-asignaciones');
      setTrabajos(response.data);
      const resDocentes = await api.get('/gestion/docentes');
      setDocentes(resDocentes.data);
    } catch (error) {
      console.error("Error cargando datos", error);
    }
  };

  const handleSeleccionarTrabajo = async (trabajo: any) => {
    setTrabajoSeleccionado(trabajo);
    setRecomendacion(null);
    setDirectorSeleccionado('');
    setEvaluadorSeleccionado('');
    setMensaje('');

    if (trabajo.estaAsignado) return; 

    setBuscando(true);
    try {
      const rec = await recomendacionService.getRecomendacion(trabajo.id);
      setRecomendacion(rec);
      if (rec.director) setDirectorSeleccionado(rec.director.id.toString());
      if (rec.evaluador) setEvaluadorSeleccionado(rec.evaluador.id.toString());
    } catch (error) {
      console.error("Error recomendación", error);
    } finally {
      setBuscando(false);
    }
  };

  const validarYConfirmar = () => {
    if (!trabajoSeleccionado) return;
    if (trabajoSeleccionado.estaAsignado) {
      setMensaje("Este trabajo de grado ya tiene Director y Evaluador asignados.");
      return;
    }
    if (!directorSeleccionado || !evaluadorSeleccionado) {
      setMensaje("Por favor, selecciona un director y un evaluador.");
      return;
    }
    if (directorSeleccionado === evaluadorSeleccionado) {
      setMensaje("El director y el evaluador no pueden ser la misma persona.");
      return;
    }
    setMostrarModal(true); 
  };

  const ejecutarAsignacion = async () => {
    setMostrarModal(false);
    setBuscando(true); 

    try {
      await asignacionService.asignar(trabajoSeleccionado.id, Number(directorSeleccionado), "DIRECTOR");
      await asignacionService.asignar(trabajoSeleccionado.id, Number(evaluadorSeleccionado), "EVALUADOR");
      
      setMensaje("¡Asignación realizada con éxito!");
      
      const response = await api.get('/trabajos/con-asignaciones');
      setTrabajos(response.data);
      
    } catch (error) {
      console.error("Error asignando", error);
      setMensaje("Error al realizar la asignación.");
    } finally {
      setBuscando(false);
    }
  };

  const filtrarYOrdenar = (lista: any[]) => {
    let resultado = lista.filter(t => {
      if (!filtroTexto) return true;
      const busqueda = filtroTexto.toLowerCase();
      
      if (filtroTipo === 'titulo') return t.titulo && t.titulo.toLowerCase().includes(busqueda);
      if (filtroTipo === 'estudiante') return t.estudiante && t.estudiante.toLowerCase().includes(busqueda);
      if (filtroTipo === 'id') return t.id.toString().includes(busqueda);
      return true;
    });

    resultado.sort((a, b) => {
      const tituloA = (a.titulo || "Sin título").toLowerCase();
      const tituloB = (b.titulo || "Sin título").toLowerCase();
      return ordenAscendente ? tituloA.localeCompare(tituloB) : tituloB.localeCompare(tituloA);
    });

    return resultado;
  };

  const trabajosPendientes = filtrarYOrdenar(trabajos.filter(t => !t.estaAsignado));
  const trabajosAsignados = filtrarYOrdenar(trabajos.filter(t => t.estaAsignado));

  const indexUltimoItem = paginaActual * itemsPorPagina;
  const indexPrimerItem = indexUltimoItem - itemsPorPagina;
  const trabajosPaginados = trabajosPendientes.slice(indexPrimerItem, indexUltimoItem);
  const totalPaginas = Math.ceil(trabajosPendientes.length / itemsPorPagina);

  return (
    <div className="flex flex-col h-full relative bg-white rounded-xl">
      
      {mostrarModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md pointer-events-auto border border-gray-300">
            <h3 className="text-xl font-bold text-gray-800 mb-2">Confirmar Asignación</h3>
            <p className="text-gray-600 mb-6">
              ¿Estás seguro de asignar a <strong>{docentes.find(d => d.id.toString() === directorSeleccionado)?.nombre}</strong> como Director y a <strong>{docentes.find(d => d.id.toString() === evaluadorSeleccionado)?.nombre}</strong> como Evaluador?
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setMostrarModal(false)} className="px-4 py-2 text-gray-600 bg-gray-200 rounded-lg hover:bg-gray-300 font-semibold transition">
                Cancelar
              </button>
              <button onClick={ejecutarAsignacion} className="px-4 py-2 text-white bg-[#9BC31C] rounded-lg hover:bg-[#7A9E14] font-semibold transition shadow-md">
                Sí, Asignar
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex border-b border-gray-200 bg-white rounded-t-xl overflow-hidden">
        <button 
          onClick={() => setActiveTab('pendientes')} 
          className={`w-1/2 py-4 px-2 md:px-6 text-center font-semibold text-sm border-b-2 transition ${activeTab === 'pendientes' ? 'border-[#9BC31C] text-[#9BC31C]' : 'border-transparent text-gray-500'}`}
        >
          Pendientes por Asignar
        </button>
        <button 
          onClick={() => setActiveTab('asignados')} 
          className={`w-1/2 py-4 px-2 md:px-6 text-center font-semibold text-sm border-b-2 transition ${activeTab === 'asignados' ? 'border-[#9BC31C] text-[#9BC31C]' : 'border-transparent text-gray-500'}`}
        >
          Trabajos Asignados
        </button>
      </div>

      <div className="flex-1 p-4 md:p-6 overflow-hidden">
        {activeTab === 'pendientes' && (
          <div className="flex flex-col lg:flex-row gap-4 md:gap-6 h-full">
            
            <div className="w-full lg:w-1/3 flex flex-col bg-white rounded-xl shadow-sm border border-gray-100 p-4 h-full max-h-[50vh] lg:max-h-full">
              <h2 className="text-lg font-bold text-gray-700 mb-4">Trabajos Pendientes</h2>
              
              <div className="flex flex-col gap-2 mb-4">
                <input 
                  type="text" 
                  placeholder="Buscar..." 
                  value={filtroTexto} 
                  onChange={(e) => setFiltroTexto(e.target.value)} 
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#9BC31C]" 
                />
                <div className="flex gap-2">
                  <select 
                    value={filtroTipo} 
                    onChange={(e) => setFiltroTipo(e.target.value as any)}
                    className="w-1/2 px-2 py-2 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#9BC31C] bg-gray-50 text-gray-600"
                  >
                    <option value="titulo">Por Título</option>
                    <option value="estudiante">Por Estudiante</option>
                    <option value="id">Por ID</option>
                  </select>
                  <select 
                    value={ordenAscendente ? 'asc' : 'desc'} 
                    onChange={(e) => setOrdenAscendente(e.target.value === 'asc')}
                    className="w-1/2 px-2 py-2 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#9BC31C] bg-gray-50 text-gray-600"
                  >
                    <option value="asc">Orden A - Z</option>
                    <option value="desc">Orden Z - A</option>
                  </select>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto space-y-2 pr-2">
                {trabajosPendientes.length === 0 ? (
                   <p className="text-sm text-gray-500 text-center mt-4">No se encontraron trabajos.</p>
                ) : (
                  trabajosPaginados.map(trabajo => (
                    <div key={trabajo.id} onClick={() => handleSeleccionarTrabajo(trabajo)} className={`p-3 rounded-lg border cursor-pointer transition ${trabajoSeleccionado?.id === trabajo.id ? 'border-[#9BC31C] bg-green-50' : 'border-gray-200 hover:border-[#9BC31C]'}`}>
                      <h3 className="font-semibold text-gray-800 text-xs">{trabajo.titulo || 'Sin título'}</h3>
                      <div className="flex justify-between text-xs text-gray-500 mt-2">
                        <span>ID: {trabajo.id}</span>
                        <span>{trabajo.estudiante || 'Sin estudiante'}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {trabajosPendientes.length > 0 && (
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                  <button onClick={() => setPaginaActual(prev => Math.max(prev - 1, 1))} disabled={paginaActual === 1} className={`px-3 py-1 text-xs rounded border ${paginaActual === 1 ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}>
                    Anterior
                  </button>
                  <span className="text-xs text-gray-500 font-medium">Pág. {paginaActual} de {totalPaginas}</span>
                  <button onClick={() => setPaginaActual(prev => Math.min(prev + 1, totalPaginas))} disabled={paginaActual === totalPaginas} className={`px-3 py-1 text-xs rounded border ${paginaActual === totalPaginas ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}>
                    Siguiente
                  </button>
                </div>
              )}
            </div>

            <div className="w-full lg:w-2/3 bg-white rounded-xl shadow-sm border border-gray-100 p-4 md:p-6 overflow-y-auto">
              {!trabajoSeleccionado ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-400 py-10">
                  <span className="text-6xl mb-4">👈</span>
                  <p>Selecciona un trabajo pendiente.</p>
                </div>
              ) : (
                <div>
                  <div className="mb-6 border-b pb-4">
                    <h2 className="text-lg md:text-xl font-bold">{trabajoSeleccionado.titulo || 'Sin título'}</h2>
                    <p className="text-sm text-gray-500">ID: {trabajoSeleccionado.id} | Estudiante: {trabajoSeleccionado.estudiante || 'N/A'}</p>
                  </div>

                  {trabajoSeleccionado.estaAsignado ? (
                    <div className="p-4 md:p-6 bg-red-50 border border-red-200 rounded-lg text-center">
                      <p className="text-red-700 font-bold text-lg">Este trabajo de grado ya tiene Director y Evaluador asignados.</p>
                      <p className="text-red-600 text-sm mt-2">No es posible realizar una nueva asignación.</p>
                    </div>
                  ) : (
                    <>
                      {buscando ? (
                        <div className="text-center py-10 text-[#9BC31C]">Buscando...</div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                            <h3 className="font-bold text-gray-700 mb-3">Director</h3>
                            {recomendacion && recomendacion.director && (
                              <div className="mb-4 p-3 bg-white border border-[#9BC31C] rounded">
                                <p className="text-xs font-bold text-[#9BC31C]">Sugerencia:</p>
                                <p className="font-semibold text-sm">{recomendacion.director.nombre}</p>
                                <p className="text-xs text-gray-500 mt-1">Créditos: {recomendacion.director.creditosDisponibles}</p>
                              </div>
                            )}
                            <select value={directorSeleccionado} onChange={(e) => setDirectorSeleccionado(e.target.value)} className="w-full p-2 border rounded text-sm">
                              <option value="">Seleccione un director...</option>
                              {docentes.map(d => (
                                <option 
                                  key={d.id} 
                                  value={d.id}
                                  className={d.creditosDisponibles <= 0 ? "text-red-500" : "text-gray-800"}
                                >
                                  {d.nombre} {d.creditosDisponibles > 0 ? `(Créditos: ${d.creditosDisponibles})` : '(SIN CRÉDITOS)'}
                                </option>
                              ))}
                            </select>
                          </div>
                          
                          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                            <h3 className="font-bold text-gray-700 mb-3">Evaluador</h3>
                            {recomendacion && recomendacion.evaluador && (
                              <div className="mb-4 p-3 bg-white border border-gray-300 rounded">
                                <p className="text-xs font-bold text-gray-500">Sugerencia:</p>
                                <p className="font-semibold text-sm">{recomendacion.evaluador.nombre}</p>
                                <p className="text-xs text-gray-500 mt-1">Créditos: {recomendacion.evaluador.creditosDisponibles}</p>
                              </div>
                            )}
                            <select value={evaluadorSeleccionado} onChange={(e) => setEvaluadorSeleccionado(e.target.value)} className="w-full p-2 border rounded text-sm">
                              <option value="">Seleccione un evaluador...</option>
                              {docentes.map(d => (
                                <option 
                                  key={d.id} 
                                  value={d.id}
                                  className={d.creditosDisponibles <= 0 ? "text-red-500" : "text-gray-800"}
                                >
                                  {d.nombre} {d.creditosDisponibles > 0 ? `(Créditos: ${d.creditosDisponibles})` : '(SIN CRÉDITOS)'}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      )}
                      
                      {mensaje && (
                        <div className={`mt-4 p-3 rounded text-sm text-center font-bold ${mensaje.includes('éxito') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {mensaje}
                        </div>
                      )}

                      <div className="mt-6 md:mt-8 flex justify-end">
                        <button onClick={validarYConfirmar} disabled={buscando || mensaje.includes('éxito')} className={`font-bold py-2 px-6 rounded-lg transition text-white w-full md:w-auto ${(buscando || mensaje.includes('éxito')) ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#9BC31C] hover:bg-[#7A9E14]'}`}>
                          {buscando ? 'Asignando...' : mensaje.includes('éxito') ? 'Asignado' : 'Confirmar Asignación'}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'asignados' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 md:p-6 h-full flex flex-col">
            <h2 className="text-lg md:text-xl font-bold text-gray-700 mb-4">Trabajos con Asignación Completa</h2>
            
            <div className="flex flex-col gap-2 mb-4 w-full max-w-md">
              <input 
                type="text" 
                placeholder="Buscar..." 
                value={filtroTexto} 
                onChange={(e) => setFiltroTexto(e.target.value)} 
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#9BC31C]" 
              />
              <div className="flex gap-2">
                <select 
                  value={filtroTipo} 
                  onChange={(e) => setFiltroTipo(e.target.value as any)}
                  className="w-1/2 px-2 py-2 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#9BC31C] bg-gray-50 text-gray-600"
                >
                  <option value="titulo">Por Título</option>
                  <option value="estudiante">Por Estudiante</option>
                  <option value="id">Por ID</option>
                </select>
                <select 
                  value={ordenAscendente ? 'asc' : 'desc'} 
                  onChange={(e) => setOrdenAscendente(e.target.value === 'asc')}
                  className="w-1/2 px-2 py-2 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#9BC31C] bg-gray-50 text-gray-600"
                >
                  <option value="asc">Orden A - Z</option>
                  <option value="desc">Orden Z - A</option>
                </select>
              </div>
            </div>

            <div className="flex-1 overflow-auto border border-gray-200 rounded-lg">
              <div className="min-w-[700px]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-100 text-gray-600 text-sm">
                      <th className="p-3 border-b">Trabajo de Grado</th>
                      <th className="p-3 border-b">Director Asignado</th>
                      <th className="p-3 border-b">Evaluador Asignado</th>
                      <th className="p-3 border-b text-center">Etapa</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trabajosAsignados.length === 0 ? (
                      <tr><td colSpan={4} className="text-center p-4 text-gray-500">No hay trabajos asignados con ese filtro.</td></tr>
                    ) : (
                      trabajosAsignados.map((trabajo) => (
                        <tr key={trabajo.id} className="border-b hover:bg-gray-50 text-sm">
                          <td className="p-3 font-medium text-gray-800">
                            {trabajo.titulo || 'Sin título'}
                            <div className="text-xs text-gray-500">ID: {trabajo.id} | {trabajo.estudiante || 'N/A'}</div>
                          </td>
                          <td className="p-3 text-blue-600 font-semibold">{trabajo.directorAsignado || 'N/A'}</td>
                          <td className="p-3 text-purple-600 font-semibold">{trabajo.evaluadorAsignado || 'N/A'}</td>
                          <td className="p-3 text-center">
                            <span className="bg-gray-200 text-gray-700 px-2 py-1 rounded-full text-xs font-bold whitespace-nowrap">{trabajo.etapa || 'Sin etapa'}</span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};