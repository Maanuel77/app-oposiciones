 ▐▛███▛█   Claude Code v2.1.351
▝▜██████▀  Sonnet 5.5 · Claude Team
 ▝▝   ▝▝   ~\Desktop\ProyectoInterdisciplinar


❯ Retoma únicamente la issue #3 de app-oposiciones (Figma, entidades            
  Pregunta/Respuesta y seed dev). No hagas la #13. Lee la issue, la PR #28 y    
  AGENTS.md. Sigue /planificar-issue 3 y /verificar-funcionalidad 3; usa        
  /backend-ad-psp 3 solo si detectas algo que corregir.                         
                                                                                
  Parte de origin/develop actualizado en un worktree aparte. No toques mis      
  ramas #4 ni #17. No rehagas Figma ni las entidades ya fusionadas. Contrasta   
  las casillas pendientes con lo que hay y comprueba los mapeos LAZY, mappedBy, 
  cascade y orphanRemoval.                                                      
                                                                                
  Con Java 25, ejecuta el Maven Wrapper y prueba en H2 local el bloque 3 de     
  data.sql. Comprueba qué pasa si no hay ningún Test y, con un Test de prueba   
  aislado, verifica que se insertan 4 preguntas y 16 opciones, que hay          
  preguntas de una y varias correctas con puntuaciones distintas y que repetir  
  el seed sobre la misma base no duplica filas. No uses producción. Si falta un 
  Test permanente, no metas un INSERT provisional en el SQL compartido: dime    
  qué hay que coordinar con Dani para su bloque 2.                              
                                                                                
  Dime qué casillas se pueden marcar con evidencia, qué falta de verdad y qué   
  pruebas pasaron. Conserva el export de Miguel tal cual; no inventes la parte  
  que le falte. Si haces cambios, dime cómo exportar mi sesión aparte en        
  ia/manuel/. No hagas commit, push ni cambies la issue o abras una PR sin      
  pedírmelo.                                                                    

  Called ccd_turn (ctrl+o to expand)

● Skill(planificar-issue)
  ⎿  Loaded skill

  Read 1 file, ran 5 shell commands (ctrl+o to expand)

● Ya tengo el worktree desacoplado en origin/develop
  (../ProyectoInterdisciplinar-3), y Test ya está integrado. Ahora leo las
  entidades, data.sql y la carpeta de Figma.

  Read 5 files, called ccd_turn, ran 6 shell commands · 1 failed (ctrl+o to expand)

● Background command "Run baseline Maven wrapper tests on develop worktree"
  completed (exit code 0)

  Read 1 file, ran 1 shell command (ctrl+o to expand)

● La línea base está verde: ./mvnw test en origin/develop pasa con 3 tests y la
  app arranca con el seed. Ahora escribo una prueba aislada para el bloque 3, en
  su propia H2 y sin tocar data.sql. · summary

● Write(~\Desktop\ProyectoInterdisciplinar-3\backend\src\test\java\com\salesiano
       striana\dam\app_oposiciones\questions\SeedBloque3ScratchTest.java)
  ⎿  Wrote 184 lines to
     ~\Desktop\ProyectoInterdisciplinar-3\backend\src\test\java\com\salesia
     nostriana\dam\app_oposiciones\questions\SeedBloque3ScratchTest.java
       1 package com.salesianostriana.dam.app_oposiciones.questions;
       2 
       3 import static org.junit.jupiter.api.Assertions.assertEquals;
       4 import static org.junit.jupiter.api.Assertions.assertFalse;
       5 import static org.junit.jupiter.api.Assertions.assertTrue;
       6 
       7 import java.math.BigDecimal;
       8 import java.nio.charset.StandardCharsets;
       9 import java.util.List;
      10 import java.util.Map;
     … +174 lines (ctrl+o to expand)

  Ran 1 shell command (ctrl+o to expand)

● Todas las pruebas pasan. Antes de cerrar, compruebo el segundo PDF y si hay
  algún enlace a Figma en el repo (para decidir las casillas de Figma).

  Read 1 file, called ccd_turn, ran 3 shell commands (ctrl+o to expand)

● Skill(verificar-funcionalidad)
  ⎿  Loaded skill

  Called ccd_turn, ran 1 shell command (ctrl+o to expand)

● Verificación issue #3, origin/develop @ 2eb7d5e

  Trabajé en el worktree desacoplado ..\ProyectoInterdisciplinar-3, creado desde
  origin/develop actualizado. No toqué tus ramas #4 ni #17, ni la #13. No
  encontré nada que corregir en las entidades ni en el seed, así que no usé
  /backend-ad-psp. El worktree sigue limpio: no hice commit, push ni cambios en
  la issue ni en la PR.

  Casillas

  Casilla de la issue: Entidad Pregunta
  Estado: Se puede marcar
  Evidencia: La PR #28 está fusionada (aprobada por dani08722). Test ya está
    en develop, así que compila.
  ────────────────────────────────────────
  Casilla de la issue: Entidad Respuesta
  Estado: Se puede marcar
  Evidencia: Mismo código fusionado, con esCorrecta boolean y
    @ManyToOne(LAZY).
  ────────────────────────────────────────
  Casilla de la issue: Seed del bloque 3
  Estado: Marcar con matiz
  Evidencia: El SQL funciona (ver pruebas), pero en develop hoy no inserta
    nada porque no existe ningún Test (ver «Qué falta»).
  ────────────────────────────────────────
  Casilla de la issue: Figma: UI Kit común
  Estado: Se puede marcar
  Evidencia: docs/Miguel Angel Blazquez/15_12_2026_9-22.pdf es una página «UI
    Kit · OpoPrep v1.0» con paleta, tipografías, botones e inputs.
  ────────────────────────────────────────
  Casilla de la issue: Figma: Constructor, Explorador paginado, Vista previa
    admin
  Estado: Sin evidencia
  Evidencia: No hay archivos ni enlaces a Figma en el repo (busqué figma.com).
  ────────────────────────────────────────
  Casilla de la issue: Figma: exportar o enlazar todo en /docs
  Estado: No se puede marcar
  Evidencia: Solo está exportado el UI Kit.
  ────────────────────────────────────────
  Casilla de la issue: Evidencia IA
  Estado: No se puede marcar
  Evidencia: El export de Miguel cubre la primera sesión; la PR dice que falta
    la continuación (seed y PR). Lo dejé tal cual.

  Mapeos JPA

  - mappedBy: Test.preguntas usa mappedBy="test" y Pregunta.respuestas usa
    mappedBy="pregunta", sin tablas intermedias.
  - cascade = ALL y orphanRemoval = true: están en Pregunta.respuestas.
  - LAZY: los cuatro lados (respuestas, test, pregunta, preguntas) no se cargan
    al hacer find.
  - Sin equals/hashCode: las entidades dependen de la identidad dentro de una
    sesión. No es un fallo hoy, pero conviene tenerlo presente con entidades
    desconectadas.

  Pruebas que pasaron

  Con Java 25.0.4 y el Maven Wrapper desde backend/:

  - ./mvnw test en develop: BUILD SUCCESS, 3 tests, 0 fallos. La app arranca con
    data.sql completo y 0 Tests.
  - Prueba aislada del bloque 3 (clase temporal, H2 propia en memoria, sin
    producción): 2 tests, 0 fallos.
    - Sin ningún Test: el arranque no falla y el bloque ejecutado dos veces deja
      0 preguntas y 0 respuestas.
    - Con un Test de prueba (más un segundo con id mayor): quedan 4 preguntas y
      16 opciones, todas en el Test de menor id.
    - Tres ejecuciones seguidas: siguen siendo 4 y 16, sin duplicados.
    - Respuestas correctas: tres preguntas con una correcta y una con tres.
    - Puntuaciones: 0.50, 0.75, 1.00 y 1.50.
    - orphanRemoval: quitar una respuesta de la colección baja las filas de 16
      a 15.
    - cascade: persistir una pregunta con 2 respuestas las guarda, y borrarla
      las borra.

  Esta prueba no comprueba datos inválidos ni permisos, porque la issue no crea
  endpoints. Tampoco comprueba el arranque real con el bloque 2 de Dani, que aún
  no existe. No ejecuté la suite completa con la prueba temporal dentro, solo
  la clase aislada. La copia está en C:\Users\martinez.maman25_tri\AppData\Local
  \Temp\claude\s\056749310427\scratchpad\SeedBloque3ScratchTest.java.txt.

  Qué falta de verdad

  1. Un Test dev permanente. El bloque 2 de data.sql solo tiene comentarios.
     Mientras no exista, el seed del bloque 3 no inserta nada en dev.
  2. Figma: los tres prototipos restantes y su exportación o enlace en /docs.
  3. Export de IA de la continuación (seed y PR). La PR #28 aún dice que falta.

  Qué coordinar con Dani para su bloque 2

  - Insertar al menos un Test antes del bloque 3. El bloque 3 usa MIN(id) de
    test, así que el Test de menor id recibe las 4 preguntas.
  - Ese INSERT tiene que incluir activo y fecha_creacion: son NOT NULL sin valor
    por defecto en SQL. usuario_id es opcional (por ejemplo el admin con id 1).
  - Si Dani quiere repartir las preguntas entre varios Tests, hay que cambiar el
    seed.

  Otras observaciones

  - Pregunta 3 del seed: pregunta «qué entidades son territoriales» y la
    respuesta correcta es «La provincia y la isla…», que omite el municipio.
    Puede resultar ambigua; no la contrasté con la plantilla oficial.
  - PDF en ia/: ia/miguel_angel/15-12-2026_10-19.pdf es otra copia del mismo UI
    Kit, no una conversación. No cuenta como export de IA.

  Conclusión

  No lista para cerrar la issue: faltan el Test dev, los prototipos Figma y el
  export. Si preparas la PR de seguimiento, puedo hacer el export de tu sesión
  aparte: en esta sesión, escribe /export 
  ia/manuel/issue-03_verificacion_2026-12-17.md. Yo no puedo exportar la
  conversación por mi cuenta.

❯ Voy a terminar yo la issue #3 de app-oposiciones. Esta vez no quiero solo una 
  revisión: implementa lo que falta. No trabajes en la #13, la #4 ni la #17.    
                                                                                
  Lee la issue #3, la PR #28, AGENTS.md y el reparto del equipo. Usa            
  /planificar-issue 3, /backend-ad-psp 3 para el seed y                         
  /verificar-funcionalidad 3 al final. Parte de origin/develop actualizado en   
  una rama de seguimiento y un worktree aparte. Conserva el trabajo ya          
  fusionado de Miguel y no rehagas Pregunta ni Respuesta si siguen pasando las  
  pruebas.                                                                      
                                                                                
  1. Seed dev: quiero que al arrancar dev aparezca un test de oposición de      
  ejemplo con las 4 preguntas y 16 opciones existentes. Comprueba primero si    
  Dani ya ha añadido un test de prueba que podamos reutilizar. Si lo hay,       
  enlaza las preguntas a ese test de forma explícita, sin depender de MIN(id).  
  Si no lo hay, añade un único test de demostración identificado de forma       
  estable en el bloque de la #3, sin tocar el bloque 2 de Dani. Para esta tarea 
  te autorizo a editar solo el bloque de la #3 en data.sql. No añadas           
  usuarios, etiquetas ni intentos. Verifica con Java 25 que el perfil dev carga 
  el test con sus preguntas, que volver a ejecutar el seed sobre la misma base  
  no duplica filas y que el perfil prod no carga esos datos.                    
  2. Figma: reutiliza el UI Kit existente. Busca los diseños del                
  constructor/editor de preguntas con respuestas dinámicas, el explorador       
  paginado y la vista previa admin. Si existen, enlázalos o expórtalos a /docs. 
  Si no existen y tienes acceso editable, créalos siguiendo el UI Kit y guarda  
  allí los enlaces o las exportaciones. Si no tienes acceso, sigue con el seed  
  y dime exactamente qué prototipos quedan: no los des por hechos ni            
  implementes pantallas en Angular.                                             
  3. Evidencia: conserva el export original de Miguel tal cual. Al terminar,    
  dime cómo exportar mi sesión real a ia/manuel/ y registrarla con              
  /registrar-uso-ia 3 manuel. Si sigue faltando un tramo de la sesión de        
  Miguel, déjalo indicado sin inventarlo.                                       
                                                                                
  Al final, dame los archivos cambiados, los resultados reales de las pruebas y 
  qué casillas pueden marcarse. No hagas commit, push ni abras una PR; déjame   
  revisar primero.                                                              

  Called ccd_turn (ctrl+o to expand)

● Skill(planificar-issue)
  ⎿  Loaded skill

  Ran 4 shell commands (ctrl+o to expand)

● No hay rama remota ni PR con test dev, así que añado un único test de
  demostración en el bloque 3; Figma no está accesible desde aquí. Cargo ahora
  la skill de backend para el seed. · summary

  Called ccd_turn (ctrl+o to expand)

● Skill(backend-ad-psp)
  ⎿  Loaded skill

  Ran 2 shell commands (ctrl+o to expand)

● Los cambios en data.sql quedan todos dentro del bloque 3. Ahora añado dos
  tests permanentes: dev (arranque real) y prod (sin semillas).

● Write(~\Desktop\ProyectoInterdisciplinar-3\backend\src\test\java\com\salesiano
       striana\dam\app_oposiciones\questions\QuestionsSeedDevTest.java)
  ⎿  Wrote 128 lines to
     ~\Desktop\ProyectoInterdisciplinar-3\backend\src\test\java\com\salesia
     nostriana\dam\app_oposiciones\questions\QuestionsSeedDevTest.java
       1 package com.salesianostriana.dam.app_oposiciones.questions;
       2 
       3 import static org.junit.jupiter.api.Assertions.assertEquals;
       4 import static org.junit.jupiter.api.Assertions.assertFalse;
       5 import static org.junit.jupiter.api.Assertions.assertTrue;
       6 
       7 import java.math.BigDecimal;
       8 import java.nio.charset.StandardCharsets;
       9 import java.util.List;
      10 import java.util.Map;
     … +118 lines (ctrl+o to expand)

● Write(~\Desktop\ProyectoInterdisciplinar-3\backend\src\test\java\com\salesiano
       striana\dam\app_oposiciones\questions\QuestionsSeedProdTest.java)
  ⎿  Wrote 41 lines to
     ~\Desktop\ProyectoInterdisciplinar-3\backend\src\test\java\com\salesia
     nostriana\dam\app_oposiciones\questions\QuestionsSeedProdTest.java
      1 package com.salesianostriana.dam.app_oposiciones.questions;
      2 
      3 import static org.junit.jupiter.api.Assertions.assertArrayEquals;
      4 import static org.junit.jupiter.api.Assertions.assertEquals;
      5 
      6 import org.springframework.beans.factory.annotation.Autowired;
      7 import org.springframework.boot.test.context.SpringBootTest;
      8 import org.springframework.core.env.Environment;
      9 import org.springframework.jdbc.core.JdbcTemplate;
     … +32 lines (ctrl+o to expand)

  Ran 1 shell command (ctrl+o to expand)

● Los 8 tests pasan; ahora hago un control negativo con el data.sql antiguo y
  mode: always en prod para confirmar que los tests nuevos detectan fallos. 
  · summary

  Called ccd_turn, ran 2 shell commands (ctrl+o to expand)
● Skill(verificar-funcionalidad)
  ⎿  Loaded skill
  ⎿  Error: Not shown: commit does not hold right now (app actions available: 
     none), so the app could not draw that button and would drop your question 
     with it. The app lists commit only when it sees new edits to commit and the
     user has not kept passing it over, so do not ask for it in a reply or in 
     your closing message: call wrap_up again without that action, and without 
     the question if it asks to commit, or with the recap alone.

  Called ccd_turn (ctrl+o to expand)

● Verificación issue #3, rama feat/03-seed-test-demo @ 2eb7d5e (sin commit)

  El seed ya carga un test de ejemplo con las 4 preguntas y 16 opciones, y
  ./mvnw verify pasa con 8 tests. Los tres prototipos de Figma siguen sin
  evidencia. No hice commit, push ni PR, y no toqué la #13, la #4 ni la #17.

  Trabajé en el worktree ..\ProyectoInterdisciplinar-3, creado desde
  origin/develop actualizado. No rehice Pregunta ni Respuesta, porque pasan las
  pruebas.

  Archivos cambiados

  - backend/src/main/resources/data.sql: solo el bloque 3, con 35 líneas
    añadidas y 23 quitadas. Los bloques 1 y 2 no cambian.
    - Test de demostración: si no existe ya, el bloque inserta uno llamado «Test
      de ejemplo: Constitución y Régimen Local», con 10 minutos, activo y el
      admin del bloque 1 como creador.
    - Enlace explícito: las preguntas se enlazan a ese test por su nombre. Ya no
      dependen de MIN(id).
    - Idempotencia: cada INSERT comprueba que la fila no exista.
  - backend/src/test/.../questions/QuestionsSeedDevTest.java (nuevo): comprueba
    el arranque dev real.
  - backend/src/test/.../questions/QuestionsSeedProdTest.java (nuevo): comprueba
    el perfil prod.

  Decisiones

  - Test de Dani: no hay ninguno reutilizable. Revisé todas las ramas remotas y
    no hay ningún INSERT INTO test. Tampoco hay PRs abiertas, y el bloque 2 solo
    tiene comentarios. Por eso añadí un único test de demostración en el
    bloque 3.
  - Creador (decisión mía): lo enlacé al admin del bloque 1 con una subconsulta
    por email. Si ese usuario no existe, queda NULL, y no añadí usuarios. Si
    prefieres que quede sin creador, es una línea.
  - Tests nuevos (iniciativa mía): no los pediste. Si no los quieres en la PR,
    bórralos; el SQL funciona igual.

  Resultados reales

  Java 25.0.4 y Maven Wrapper, desde backend/:

  Comprobación: ./mvnw -B -ntp verify, ejecutado dos veces, la segunda tras
    restaurar los ficheros
  Resultado: BUILD SUCCESS, 8 tests, 0 fallos
  ────────────────────────────────────────
  Comprobación: Dev, arranque real
  Resultado: 1 test con ese nombre, 4 preguntas y 16 opciones enlazadas a él.
    Tres preguntas de respuesta única y una con 3 correctas. Puntuaciones
    0.50, 0.75, 1.00 y 1.50. Siguen 3 usuarios y 0 etiquetas.
  ────────────────────────────────────────
  Comprobación: Repetir el bloque 3 dos veces más sobre la misma base
  Resultado: Mismos recuentos: sin duplicados
  ────────────────────────────────────────
  Comprobación: Prod (prod activo, sql.init.mode=never)
  Resultado: users, test, pregunta, respuesta y etiquetas quedan a 0
  ────────────────────────────────────────
  Comprobación: Control negativo con el data.sql antiguo y mode: always en
    prod
  Resultado: Los tests fallan; ficheros restaurados y comprobados

  Límites de las pruebas:
  - Prod: se arrancó contra una H2 aislada en memoria, no contra PostgreSQL.
    Prueba que la configuración no carga semillas, pero no el arranque real con
    PostgreSQL ni la persistencia entre reinicios.
  - Endpoints: esta issue no los crea, así que no hay pruebas de permisos ni de
    datos inválidos.
  - Otros bloques: no se probó la convivencia con un bloque 2 real, porque aún
    no existe.

  Figma

  No hay herramienta de Figma en esta sesión, no hay enlaces en el repo, la
  issue no tiene comentarios y la PR #28 no enlaza nada. No pude buscar,
  exportar ni crear nada. Ya conté como evidencia el PDF del UI Kit de
  docs/Miguel Angel Blazquez/. Siguen pendientes:
  - Constructor/Editor de preguntas con respuestas dinámicas.
  - Explorador paginado del banco de preguntas.
  - Vista previa admin del test.
  - Exportar o enlazar esos tres en /docs.

  No implementé nada en Angular.

  Evidencia IA

  - Export de Miguel: ia/miguel_angel/issue-03_pregunta-respuesta_2026-12-16.md
    está intacto, y no se modificó nada bajo ia/.
  - Tramo que falta: su export termina antes del seed y de la PR #28, que son la
    continuación que la propia PR dice que falta. No lo reconstruí.
  - El otro PDF: ia/miguel_angel/15-12-2026_10-19.pdf es otra copia del UI Kit,
    no una conversación, así que no cuenta como export de IA.

  Para exportar tu sesión: escribe esto en esta sesión. Yo no puedo exportarla
  por mi cuenta.

  /export ia/manuel/issue-03_seed-test-demo_2026-12-17.md

  Luego escribe /registrar-uso-ia 3 manuel. Las sesiones de verificación y
  planificación anteriores también son tuyas. Si quieres conservarlas,
  expórtalas por separado con otro nombre.

  Casillas

  - Entidad Pregunta: se puede marcar (PR #28 fusionada y tests en verde).
  - Entidad Respuesta: se puede marcar (PR #28 fusionada y tests en verde).
  - Seed del bloque 3: se puede marcar al integrar esta rama. Hasta entonces, el
    seed fusionado en develop no inserta nada en dev.
  - Figma, UI Kit común: se puede marcar (PDF del UI Kit con paleta,
    tipografías, botones e inputs).
  - Figma, tres prototipos y su exportación a /docs: no marcar.
  - Evidencia IA: no marcar hasta que haya export completo de Miguel y registro
    de la tuya.

  Avisos

  - Pregunta 3 del seed: la respuesta correcta omite el municipio. Es una duda
    de contenido que no contrasté con el cuestionario oficial, y no la toqué.
  - Dani: el bloque 2 puede seguir vacío. Dile solo que el test de ejemplo ya
    existe en el bloque 3 y que no hace falta duplicarlo.

❯ Prepara una PR parcial hacia develop desde feat/03-seed-test-demo. Incluye    
  solo el cambio del bloque 3 de data.sql, los dos tests del seed y mi export   
  de IA. Usa «Refs #3», no «Closes #3». Indica que verify pasó con 8 tests en   
  Java 25 y que la comprobación de prod fue con H2. Deja los tres prototipos de 
  Figma y el tramo pendiente del export de Miguel fuera de esta PR. Enséñame    
  el diff, el título y el cuerpo antes de hacer commit, push o abrirla.         

  Called ccd_turn (ctrl+o to expand)

● Skill(preparar-pr)
  ⎿  Loaded skill

  Made 1 scratchpad edit +62, called ccd_turn, ran 3 shell commands (ctrl+o to expand)

● La PR parcial está preparada, pero no puede incluir todavía tu export de IA de
  la #3: ese archivo no existe en ia/manuel/ de ninguna carpeta del proyecto.
  No hice commit, push ni PR.

  Comprobaciones previas

  ┌───────────────────────────────────┬─────────────────────────────────────┐
  │           Comprobación            │               Estado                │
  ├───────────────────────────────────┼─────────────────────────────────────┤
  │ Rama feat/03-seed-test-demo,      │ OK                                  │
  │ fuera de main y develop           │                                     │
  ├───────────────────────────────────┼─────────────────────────────────────┤
  │ Al día con origin/develop (sin    │ OK                                  │
  │ commits nuevos)                   │                                     │
  ├───────────────────────────────────┼─────────────────────────────────────┤
  │ Cambios sin commitear: solo       │ OK, a la espera de tu visto bueno   │
  │ data.sql y 2 tests nuevos         │                                     │
  ├───────────────────────────────────┼─────────────────────────────────────┤
  │ Verificación: mvnw verify con 8   │ OK                                  │
  │ tests en verde, dos veces         │                                     │
  ├───────────────────────────────────┼─────────────────────────────────────┤
  │                                   │ OK: solo la contraseña vacía de H2  │
  │ Secretos en las líneas añadidas   │ y un valor de prueba para el JWT en │
  │                                   │  el test de prod                    │
  ├───────────────────────────────────┼─────────────────────────────────────┤
  │ Export de IA en ia/manuel/        │ FALTA                               │
  ├───────────────────────────────────┼─────────────────────────────────────┤
  │                                   │ El bloque 3 y questions/ son de     │
  │ Áreas de otros                    │ Miguel Ángel; tú los editas con tu  │
  │                                   │ autorización                        │
  └───────────────────────────────────┴─────────────────────────────────────┘

  Diff

  - Parche completo (377 líneas): C:\Users\martinez.maman25_tri\AppData\Local\Te
    mp\claude\s\056749310427\scratchpad\pr-3-seed-test-demo.patch
  - data.sql, solo bloque 3 (+35 / −23):
    - Test de demostración: se añade un INSERT de «Test de ejemplo: Constitución
      y Régimen Local», que solo se inserta si no existe. Tiene 10 minutos,
      está activo y su creador es admin@opos.es.
    - Cabecera del bloque: reescrita para explicar el nuevo enlace por nombre.
    - Enlace explícito: 4 veces t.id = (SELECT MIN(id) FROM test) pasan a
      t.nombre = '…'. 16 veces p.test_id = (SELECT MIN(id) FROM test) pasan a
      p.test_id IN (SELECT id FROM test WHERE nombre = '…').
  - Tests nuevos: QuestionsSeedDevTest.java (4 tests) y
    QuestionsSeedProdTest.java (1 test), en backend/src/test/.../questions/.

  Título

  [#03] Seed dev: test de ejemplo con 4 preguntas y 16 opciones (parcial)

  Cuerpo

  El cuerpo completo, listo para --body-file, está en
  C:\Users\martinez.maman25_tri\AppData\Local\Temp\claude\s\056749310427\scratch
  pad\pr-3-seed-test-demo.body.md. Tiene estas secciones, rellenas con la
  plantilla de .github/PULL_REQUEST_TEMPLATE.md:
  - Descripción: presenta la PR como parcial, cierra con Refs #3 y no usa
    Closes.
  - Checklist: todas las casillas quedan sin marcar. Explica al lado por qué no
    aplican (sin endpoints, DTOs, ProblemDetail ni Angular) y que el export de
    IA está pendiente. LAZY aparece comprobado en un test, pero sin evaluar N+1
    porque no hay listados.
  - Contrato: describe los datos que aparecen en dev. No añade rutas ni DTOs.
  - Cómo probarlo: .\mvnw.cmd -B verify con Java 25 y qué comprueba cada test.
  - Resultado: verify pasó con 8 tests en Java 25.0.4. El control negativo, con
    el data.sql antiguo y mode: always en prod, falla como debe. Indica
    expresamente que prod se probó con una H2 aislada en memoria, no con
    PostgreSQL.
  - Pendiente / decisiones: los tres prototipos de Figma y el tramo del export
    de Miguel figuran como fuera de esta PR, sin tocar su export. Recoge también
    las decisiones tomadas: el test vive en el bloque 3 porque no había ninguno
    reutilizable, y el creador es el admin.

  Cuando esté el export, el cuerpo solo necesita que marques la casilla de IA y
  quites «pendiente».

  Lo que necesito de ti

  Para tener tu export en la PR, escribe esto en esta sesión. Yo no puedo
  exportarla:

  /export C:\Users\martinez.maman25_tri\Desktop\ProyectoInterdisciplinar-3\ia\ma
  nuel\issue-03_seed-test-demo_2026-12-17.md

  Usa la ruta absoluta del worktree. Con una ruta relativa, el archivo caería en
  el checkout principal, donde está tu rama de la #4. Exporta justo antes del
  commit, porque el export no incluirá lo que ocurra después. Luego ejecuta
  /registrar-uso-ia 3 manuel, que además revisa que no haya secretos. Esta
  sesión mostró el hash BCrypt de dev y el JWT de dev de application-dev.yml,
  que ya están en el repo.

  Revisores sugeridos

  Hacen falta dos compañeros. Sugiero Miguel Ángel, porque el bloque 3 y
  questions/ son suyos, y Daniel, que ya aprobó la #28 y cuyo bloque 2 está
  relacionado. Javier sería el suplente.

  Dime si quieres cambiar algo del título o del cuerpo, o si prefieres otra
  redacción de las casillas. Cuando exportes y quieras que cree el commit, el
  push y la PR, dímelo expresamente.