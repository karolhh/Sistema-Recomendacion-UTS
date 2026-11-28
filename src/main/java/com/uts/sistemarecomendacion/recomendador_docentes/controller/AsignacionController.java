package com.uts.sistemarecomendacion.recomendador_docentes.controller;

import com.uts.sistemarecomendacion.recomendador_docentes.model.Asignacion;
import com.uts.sistemarecomendacion.recomendador_docentes.service.AsignacionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/asignacion")
public class AsignacionController {

    @Autowired
    private AsignacionService asignacionService;

    @PostMapping("/manual")
    public ResponseEntity<?> asignarManual(@RequestBody Map<String, Object> request) {
        try {
            // Convertimos los datos del JSON a Long de forma segura
            Long trabajoId = Long.valueOf(request.get("trabajoId").toString());
            Long docenteId = Long.valueOf(request.get("docenteId").toString());
            String rol = request.get("rol").toString();

            Asignacion asignacion = asignacionService.asignar(trabajoId, docenteId, rol);

            return ResponseEntity.ok(Map.of(
                "mensaje", "Asignación realizada con éxito",
                "asignacion", asignacion
            ));
        } catch (Exception e) {
            // Si hay error, lo imprimimos en la consola de Eclipse
            System.err.println("Error al asignar: " + e.getMessage());
            return ResponseEntity.badRequest().body("Error al asignar: " + e.getMessage());
        }
    }
}