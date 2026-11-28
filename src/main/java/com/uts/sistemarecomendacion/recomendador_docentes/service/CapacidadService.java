package com.uts.sistemarecomendacion.recomendador_docentes.service;

import com.uts.sistemarecomendacion.recomendador_docentes.dto.DocenteCapacidadDTO;
import com.uts.sistemarecomendacion.recomendador_docentes.model.postgres.Teacher;
import com.uts.sistemarecomendacion.recomendador_docentes.repository.AsignacionRepository;
import com.uts.sistemarecomendacion.recomendador_docentes.repository.TrabajoGradoRepository;
import com.uts.sistemarecomendacion.recomendador_docentes.repository.postgres.TeacherRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class CapacidadService {

    @Autowired
    private TeacherRepository teacherRepository;

    @Autowired
    private AsignacionRepository asignacionRepository;

    @Autowired
    private TrabajoGradoRepository trabajoGradoRepository;

    public List<DocenteCapacidadDTO> calcularCapacidadTodos() {
        List<Teacher> docentes = teacherRepository.findAll();
        List<DocenteCapacidadDTO> resultado = new ArrayList<>();

        long totalTrabajos = trabajoGradoRepository.count();
        long demandaTotal = totalTrabajos * 2; 
        
        int totalDocentes = docentes.size();
        
        int factorAjuste = 0;
        if (totalDocentes > 0 && (demandaTotal / totalDocentes) > 5) {
            factorAjuste = (int) ((demandaTotal / totalDocentes) - 5);
        }

        for (Teacher docente : docentes) {
            DocenteCapacidadDTO dto = new DocenteCapacidadDTO();
            dto.setId(docente.getId());
            dto.setNombre(docente.getFirstName() + " " + docente.getLastName());
            
            String tipoOriginal = docente.getEmploymentType() != null ? docente.getEmploymentType().trim() : "";
            
            if (tipoOriginal.equalsIgnoreCase("N/A") || tipoOriginal.equalsIgnoreCase("n/a") || tipoOriginal.isEmpty()) {
                tipoOriginal = "Cátedra";
            }
            
            dto.setVinculacion(tipoOriginal);

            int topeBase = 1; 
            String tipo = tipoOriginal.toLowerCase();
            
            if (tipo.contains("tiempo completo")) {
                topeBase = 5;
            } else if (tipo.contains("medio tiempo")) {
                topeBase = 3;
            } else if (tipo.contains("cátedra")) {
                topeBase = 1;
            }
            
            if (topeBase > 1) {
                topeBase += factorAjuste;
            }
            
            dto.setCreditosBase(topeBase);

            long proyectosAsignados = asignacionRepository.countByDocenteId(Long.valueOf(docente.getId()));
            dto.setCreditosGastados(proyectosAsignados);

            double creditosDisponibles = topeBase - proyectosAsignados;
            
            
            if (creditosDisponibles < 0) {
                creditosDisponibles = 0;
            }
            
            dto.setCreditosDisponibles(creditosDisponibles);

            dto.setPuedeSerDirector(creditosDisponibles > 0);
            dto.setPuedeSerEvaluador(creditosDisponibles > 0);

            resultado.add(dto);
        }

        return resultado;
    }
}