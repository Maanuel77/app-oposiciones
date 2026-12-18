package com.salesianostriana.dam.app_oposiciones.attempts.dto;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.salesianostriana.dam.app_oposiciones.attempts.validation.SeleccionesValidator;
import com.salesianostriana.dam.app_oposiciones.common.error.GlobalExceptionHandler;

import jakarta.validation.Valid;

import java.util.Map;
import java.util.Set;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/**
 * Prueba AISLADA (sin contexto de Spring ni seguridad) del contrato de errores de la entrega: Bean
 * Validation del DTO y las dos excepciones 400 con el {@link GlobalExceptionHandler} real. Usa un endpoint
 * de prueba, NO el controlador real: el flujo real está en {@code AttemptEndpointIntegrationTest}.
 * Se monta con standaloneSetup para no depender de los beans de otras issues (auth, preguntas).
 */
class AttemptContractWebTest {

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(new StubAttemptEndpoint())
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    private static final String VALID = """
            {"tiempoEmpleadoSegundos": 120, "selecciones": [{"preguntaId": 1, "respuestaIds": [10]}]}""";

    @Test
    void entregaValidaResponde200() throws Exception {
        mockMvc.perform(post("/stub/tests/7/attempts").contentType(MediaType.APPLICATION_JSON).content(VALID))
                .andExpect(status().isOk());
    }

    @Test
    void tiempoNegativoDevuelve400ConErrorDeCampo() throws Exception {
        mockMvc.perform(post("/stub/tests/7/attempts").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tiempoEmpleadoSegundos\": -1, \"selecciones\": []}"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"))
                .andExpect(jsonPath("$.errors.tiempoEmpleadoSegundos").exists());
    }

    @Test
    void faltarTiempoOSeleccionesDevuelve400() throws Exception {
        mockMvc.perform(post("/stub/tests/7/attempts").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.tiempoEmpleadoSegundos").exists())
                .andExpect(jsonPath("$.errors.selecciones").exists());
    }

    @Test
    void idNegativoEnSeleccionDevuelve400() throws Exception {
        mockMvc.perform(post("/stub/tests/7/attempts").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tiempoEmpleadoSegundos\": 1, \"selecciones\": [{\"preguntaId\": -3, \"respuestaIds\": [10]}]}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors['selecciones[0].preguntaId']").exists());
    }

    @Test
    void testSinPreguntasDevuelveProblemDetail400() throws Exception {
        mockMvc.perform(post("/stub/tests/55/attempts").contentType(MediaType.APPLICATION_JSON).content(VALID))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"))
                .andExpect(jsonPath("$.title").value("Test sin preguntas"))
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void opcionAjenaALaPreguntaDevuelveProblemDetail400() throws Exception {
        mockMvc.perform(post("/stub/tests/7/attempts").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tiempoEmpleadoSegundos\": 1, \"selecciones\": [{\"preguntaId\": 1, \"respuestaIds\": [20]}]}"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"))
                .andExpect(jsonPath("$.title").value("Respuesta no válida para la pregunta"))
                .andExpect(jsonPath("$.status").value(400));
    }

    @RestController
    public static class StubAttemptEndpoint {

        @PostMapping("/stub/tests/{testId}/attempts")
        void submit(@PathVariable Long testId, @Valid @RequestBody SubmitAttemptRequestDto request) {
            // El test 55 simula un test sin preguntas; el 7 tiene las preguntas 1 (10-11) y 2 (20-21)
            Map<Long, Set<Long>> opciones = testId == 55L
                    ? Map.of()
                    : Map.of(1L, Set.of(10L, 11L), 2L, Set.of(20L, 21L));
            SeleccionesValidator.validar(testId, opciones, request.selecciones());
        }
    }
}
