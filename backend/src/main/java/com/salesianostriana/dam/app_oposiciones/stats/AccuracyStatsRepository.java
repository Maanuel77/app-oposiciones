package com.salesianostriana.dam.app_oposiciones.stats;

import com.salesianostriana.dam.app_oposiciones.attempts.RespuestaSeleccionada;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

public interface AccuracyStatsRepository extends Repository<RespuestaSeleccionada, Long> {

    interface Totals {
        long getTotal();
        Long getAciertos();
        Long getBlancos();
    }

    /** La subconsulta clasifica la pregunta sin multiplicar filas por sus opciones. */
    @Query("""
            select count(s) as total,
                   sum(case when s.acertada = true then 1 else 0 end) as aciertos,
                   sum(case when size(s.respuestas) = 0 then 1 else 0 end) as blancos
            from RespuestaSeleccionada s
            where s.realizacion.usuario.email = :email
              and ((:multiple = true and
                    (select count(a) from Respuesta a where a.pregunta = s.pregunta and a.esCorrecta = true) > 1)
                or (:multiple = false and
                    (select count(a) from Respuesta a where a.pregunta = s.pregunta and a.esCorrecta = true) <= 1))
            """)
    Totals countByType(@Param("email") String email, @Param("multiple") boolean multiple);
}
