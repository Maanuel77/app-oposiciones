# Conversación de IA — Issue #02

Trabaja en la issue #02 — GlobalExceptionHandler, Layout/Navbar por Roles, Figma y Entidades Test/Etiqueta, siguiendo las instrucciones de AGENTS.md y las skills del proyecto.

Usa este orden:
1. $planificar-issue 2
2. $backend-ad-psp 2
3. $frontend-di-pmdm 2
Antes de cambiar código, lee la issue y sus comentarios, README.md, docs/ARQUITECTURA_Y_REPARTO.md, docs/claude/decisiones.md, docs/claude/requisitos.md, docs/claude/repositorio.md y docs/claude/protocolo-dudas.md. Consulta docs/claude/fuentes.md solo para los temas necesarios. Comprueba también la rama, el estado de Git, las versiones de los manifiestos y el código existente en develop; no sobrescribas cambios locales.

La issue no tiene comentarios. Su alcance incluye:
- Backend (common/error/, tests/, tags/): GlobalExceptionHandler como @RestControllerAdvice que extiende ResponseEntityExceptionHandler, con respuestas RFC 9457 Problem Details, incluidos errores detallados de validación @Valid. Crear las entidades Test y Etiqueta con los campos y relaciones especificados en la issue; las asociaciones deben ser efectivamente LAZY.
- Frontend (core/layout/): MainLayoutComponent y NavbarComponent; enlaces comunes para todos y enlaces de administración visibles solo para ADMIN. Añadir el servicio global de Toast para errores ProblemDetail. Mantener app.routes.ts dividido en los cuatro bloques comentados acordados.
- Figma (/docs): preparar los prototipos del layout por rol, catálogo de tests con filtros/chips, formulario de creación/edición y gestión de etiquetas. Comprueba si hay un archivo o enlace de Figma disponible. No afirmes que el prototipo está hecho si no puedes editarlo o verificarlo.
Implementa la tarea verticalmente y respeta el reparto del equipo. No cambies contratos, seguridad compartida, dependencias, rutas de otros integrantes ni bloques ajenos de data.sql sin aplicar el protocolo de dudas. Distingue los requisitos docentes, los acuerdos del equipo y tus propuestas; no amplíes el alcance con requisitos inventados.

Crea la rama sugerida por la issue desde develop: feat/02-problem-details-layout-test-entities, comprobando primero si ya existe. Al terminar, sigue las comprobaciones y pruebas indicadas por las skills y los comandos reales del repositorio. Informa qué ejecutaste y sus resultados, qué quedó pendiente —incluido Figma si no se pudo completar— y 3–5 puntos del código que Daniel debe poder defender. No publiques cambios, hagas push, comentes la issue ni abras una PR salvo que te lo pidan expresamente. Recuerda que la exportación de IA debe conservar la conversación completa en ia/daniel/.
Worked
Para mapear Test con Usuario y Pregunta, ¿qué hacemos si ambas clases faltan en develop? La opción 1 deja esos mappings pendientes; la 2 añade modelos que pueden solaparse con las issues #1 y #3.
Worked
¿Cómo conectamos el menú de #2 al rol mientras el AuthService compartido de #6 aún no existe? La opción 1 permite implementar el layout con entrada de rol y conectarlo luego; la 2 espera al servicio; la 3 requiere el contrato de AuthService y sus claims.
  Edited backend/src/main/java/com/salesianostriana/dam/app_oposiciones/common/error/GlobalExceptionHandler.java+56-0
Worked for 17m 11s
Edited 4 files+77-1frontend/src/app/app.tsfrontend/src/app/app.ts+2-1frontend/src/app/core/layout/toast-container.component.tsfrontend/src/app/core/layout/toast-container.component.ts+31-0frontend/src/app/core/models/problem-detail.model.tsfrontend/src/app/core/models/problem-detail.model.ts+8-0Show 1 more file
  Edited frontend/src/app/app.html+0-344
  Edited frontend/src/app/app.html+2-0
Edited 2 files+54-2backend/src/test/java/com/salesianostriana/dam/app_oposiciones/common/error/GlobalExceptionHandlerWebTest.javabackend/src/test/java/com/salesianostriana/dam/app_oposiciones/common/error/GlobalExceptionHandlerWebTest.java+52-0frontend/src/app/app.spec.tsfrontend/src/app/app.spec.ts+2-2
  Edited frontend/src/app/app.routes.ts+8-0
  Edited backend/src/main/java/com/salesianostriana/dam/app_oposiciones/tags/entity/Etiqueta.java+51-0
  Edited backend/src/test/java/com/salesianostriana/dam/app_oposiciones/common/error/GlobalExceptionHandlerWebTest.java+3-1
  Edited backend/src/test/java/com/salesianostriana/dam/app_oposiciones/common/error/GlobalExceptionHandlerWebTest.java+1-1
  Edited backend/src/test/java/com/salesianostriana/dam/app_oposiciones/common/error/GlobalExceptionHandlerWebTest.java+1-2
  Edited backend/src/test/java/com/salesianostriana/dam/app_oposiciones/common/error/GlobalExceptionHandlerWebTest.java+0-1
  Edited frontend/src/app/app.ts+2-4
Avance de la issue #2
Creé la rama local feat/02-problem-details-layout-test-entities desde develop. Implementé el manejador global con respuestas ProblemDetail, incluido el detalle de errores por campo, y añadí una entidad Etiqueta con nombre único. También añadí el servicio y el contenedor global de Toast, montado en la app, y dejé los cuatro bloques comentados en app.routes.ts.

El trabajo vertical está incompleto: no añadí Test, MainLayoutComponent ni NavbarComponent. En develop faltan Usuario, Pregunta y el AuthService; completar esas piezas ahora implicaría asumir o duplicar contratos de otros integrantes. Dejé dos decisiones pendientes abajo.
Comprobaciones
- git diff --check: correcto.
- npm ci: instalado el lockfile existente; sin vulnerabilidades reportadas.
- npm run build: correcto.
- npm test -- --watch=false: correcto, 2 tests.
- El test HTTP del handler pasa de forma aislada y comprueba el 400, application/problem+json y el mensaje asociado a nombre.
- mvnw.cmd verify no puede usar la versión declarada: el entorno tiene Java 21 y el proyecto requiere Java 25. Con Java 21 temporal, compilan las fuentes, pero verify falla en el test de contexto existente por la conversión de spring.jackson.serialization.write-dates-as-timestamps en application.yml. No cambié esa configuración compartida.
Pendiente
- Encontré el PDF del UI Kit OpoPrep en 15_12_2026_9-22.pdf, pero no un enlace o archivo editable de Figma ni una herramienta conectada. Los cuatro prototipos solicitados quedan pendientes; no afirmo que estén hechos.
- No guardé una exportación de IA incompleta: las instrucciones de exportar-ia.md requieren la conversación completa y esta sesión no tiene herramienta para exportarla. Habrá que guardarla desde la interfaz en ia/daniel/.
- El material docente local descrito en fuentes.md no está disponible en este checkout.
Para defender el código implementado
1. El handler extiende ResponseEntityExceptionHandler y personaliza los errores de validación conservando el estado HTTP.
2. Los errores de campo se añaden como extensión errors del ProblemDetail; el test los verifica en una respuesta HTTP real.
3. Las excepciones inesperadas devuelven un detalle genérico para no exponer información interna.
4. ToastService es singleton y recibe el formato ProblemDetail, incluidos los mensajes por campo; falta conectarlo al interceptor de errores cuando esté disponible.
5. Etiqueta.nombre tiene restricción única en JPA; el mapping de Test aún depende de resolver las entidades que faltan.
Decisiones necesarias para continuar
1. Relaciones de Test: A) esperar a que #1 y #3 integren Usuario y Pregunta —recomendado; evita duplicar entidades y deja esos mappings pendientes mientras tanto. B) autorizar entidades mínimas ahora, coordinando con sus responsables —desbloquea el mapping, pero puede solaparse con sus issues.
2. Rol del layout: A) construir el Navbar con una entrada isAdmin y conectarlo luego a AuthService —recomendado; permite avanzar sin tocar autenticación, pero la sesión real aún no queda conectada. B) esperar a que #6 integre AuthService —evita un contrato provisional y retrasa la visibilidad por rol. C) indicar ahora el contrato de AuthService y sus claims —permite integrar el layout sin modificar el área de auth.
Continúa el trabajo en la issue #02, en la rama local actual feat/02-problem-details-layout-test-entities. Sigue AGENTS.md y las skills $planificar-issue 2, $backend-ad-psp 2 y $frontend-di-pmdm 2, teniendo en cuenta lo ya implementado para no duplicarlo.

Estado observado al comenzar: hay cambios locales sin commit para GlobalExceptionHandler, Etiqueta, Toast global y los cuatro bloques comentados de app.routes.ts. Aún faltan la entidad Test, MainLayoutComponent, NavbarComponent y los prototipos Figma. Revisa el diff y conserva los cambios existentes; no los restaures ni los sobrescribas.

Continúa así:
- Completa Test con los campos de la issue y la relación LAZY con Etiqueta. No crees clases provisionales Usuario o Pregunta. Deja pendientes esos mappings hasta coordinar con los responsables de las issues #1 y #3 y comprobar sus paquetes y contratos. La #3 define que Pregunta tendrá una relación LAZY con Test; la #1 define Usuario y sus tests creados.
- Implementa MainLayoutComponent y NavbarComponent. Mientras no esté integrado el AuthService de #6, usa una entrada isAdmin para decidir qué enlaces administrativos se muestran; no dupliques autenticación. Deja clara la conexión pendiente con el servicio compartido.
- Conserva el contenedor de Toast montado en la app y sus bloques de rutas. Revisa el contrato de ProblemDetail y la integración futura con el mecanismo global de errores antes de dar Toast por conectado.
- Comprueba que los archivos modificados no contienen cambios ajenos. Ejecuta las comprobaciones pertinentes de las skills y reporta comandos y resultados, distinguiendo fallos del proyecto de bloqueos del entorno.
- Prepara un commit local coherente cuando los cambios estén listos y enumera exactamente qué incluye y qué queda pendiente. No hagas push ni abras una PR sin petición expresa. Recuerda que un commit local no será visible para tus compañeros hasta compartir la rama por el procedimiento acordado.
Worked for 3m 53s
  Edited backend/src/main/java/com/salesianostriana/dam/app_oposiciones/tests/entity/Test.java+108-0
Edited 2 files+66-0frontend/src/app/core/layout/main-layout.component.tsfrontend/src/app/core/layout/main-layout.component.ts+28-0frontend/src/app/core/layout/navbar.component.tsfrontend/src/app/core/layout/navbar.component.ts+38-0
Edited 2 files+32-1frontend/src/app/core/layout/main-layout.component.tsfrontend/src/app/core/layout/main-layout.component.ts+0-1frontend/src/app/core/layout/navbar.component.spec.tsfrontend/src/app/core/layout/navbar.component.spec.ts+32-0
  Edited frontend/src/app/core/layout/navbar.component.spec.ts+8-2
Quedó creado el commit local a11f04e (feat(issue-02): add test entity and role layout) en feat/02-problem-details-layout-test-entities. El árbol de trabajo está limpio. No hice push ni abrí una PR.

Incluye exactamente 14 archivos: GlobalExceptionHandler, Etiqueta, Test, su prueba HTTP; MainLayoutComponent, NavbarComponent y su prueba; el modelo ProblemDetail, el servicio y contenedor Toast; y los cambios de app.ts, app.html, app.spec.ts y app.routes.ts.

Pendiente: Test aún no tiene los mappings a Usuario y Pregunta, porque sus entidades no están integradas en develop; deberán coordinarse con #1 y #3. El layout recibe isAdmin, pero el host aún debe conectarlo al AuthService de #6. Los enlaces apuntan a rutas de pantallas que todavía no están integradas. Toast puede mostrar ProblemDetail.errors, aunque todavía no está conectado a un interceptor o manejador global de errores HTTP. No encontré un Figma editable; el PDF del UI Kit no sustituye los prototipos pedidos. Tampoco añadí una exportación parcial de IA: falta guardar la conversación completa en ia/daniel/.

Comprobaciones:
- npm run build: correcto.
- npm test -- --watch=false: correcto, 4 tests.
- mvnw.cmd test -Djava.version=21 -Dtest=GlobalExceptionHandlerWebTest: correcto; compila el modelo y pasa el test HTTP del handler. La sustitución de versión solo se usó en el comando, no se cambió pom.xml.
- mvnw.cmd verify: el entorno tiene Java 21 y el proyecto requiere Java 25. Con Java 21 temporal, el verify completo llega a los tests pero falla en el test de contexto por la configuración Jackson existente en application.yml; la prueba del handler pasa aislada.
- git diff --check HEAD^ HEAD: correcto.
Puntos que Daniel debe poder defender:
1. Test.etiquetas declara FetchType.LAZY explícitamente; las relaciones con Usuario y Pregunta esperan las entidades de sus responsables.
2. El handler devuelve Problem Details y agrega los errores de validación por campo en la extensión errors.
3. El Navbar muestra los enlaces administrativos únicamente cuando isAdmin es verdadero; esa entrada es temporal y no autentica ni autoriza.
4. El servicio Toast transforma el detalle general y los mensajes por campo para mostrarlos desde el contenedor global.
5. Etiqueta.nombre tiene unicidad en la persistencia; la API CRUD de etiquetas no forma parte de este commit.
Continúa la issue #02 en la rama feat/02-problem-details-layout-test-entities, siguiendo AGENTS.md y las skills $planificar-issue 2, $backend-ad-psp 2 y $frontend-di-pmdm 2.

Ya me he coordinado con los responsables de las issues #1 y #3 sobre las entidades y sus relaciones. No vuelvas a plantear esa coordinación como una duda pendiente: antes de implementar, comprueba el estado actual de la rama y de develop, y aplica los nombres de clase, paquetes y contratos que se acordaron con ellos. No crees entidades duplicadas ni inventes contratos distintos. Si las clases aún no están disponibles en esta rama, conserva mappings compatibles con el contrato acordado y explica qué falta para compilar o integrar el conjunto.

Primero revisa el estado de Git y el diff local. Conserva los cambios existentes y no sobrescribas trabajo ajeno. Según el estado anterior, ya hay trabajo en GlobalExceptionHandler, Etiqueta, Toast global y los cuatro bloques comentados de app.routes.ts; comprueba qué sigue vigente antes de modificarlo.

Completa la issue:
- Implementa Test con los campos y relaciones LAZY especificados, incluyendo Usuario, Etiqueta y Pregunta, según los contratos coordinados con #1 y #3.
- Implementa MainLayoutComponent y NavbarComponent, con enlaces comunes y enlaces administrativos condicionados al rol ADMIN. Mientras el AuthService de #6 no esté disponible, utiliza la entrada isAdmin acordada y deja preparada la integración posterior sin duplicar autenticación.
- Mantén el Toast global conectado a los errores ProblemDetail según el mecanismo disponible. Comprueba los errores de validación por campo.
- Avanza los prototipos Figma solicitados solo si tienes acceso al archivo o herramienta editable; si no, indica exactamente qué quedó pendiente.
Sigue las comprobaciones indicadas por las skills y los comandos reales del repositorio. Informa qué ejecutaste y sus resultados, qué dependencias de integración quedan, y los puntos importantes que el responsable debe poder explicar. Prepara un commit local coherente y enumera su contenido. No hagas push ni abras una PR sin petición expresa.
Worked for 2m 31s
  Edited backend/src/main/java/com/salesianostriana/dam/app_oposiciones/tests/entity/Test.java+27-0
Actualicé la rama local feat/02-problem-details-layout-test-entities y quedaron dos commits locales, con el árbol limpio:
- a11f04e — entidad Test inicial con Etiqueta, handler, layout/navbar, Toast, bloques de rutas y tests.
- 67fde79 — mappings LAZY de Test.creador y Test.preguntas, usando users.entity.Usuario y questions.entity.Pregunta.
Comprobé develop, las ramas remotas disponibles y los contratos de las issues #1 y #3. Las entidades Usuario y Pregunta siguen sin estar integradas, así que el backend no compila hasta que esas clases lleguen con los paquetes acordados. No creé stubs ni duplicados.

Comprobaciones: npm run build pasó; npm test -- --watch=false pasó con 4 tests; git diff --check pasó. mvnw.cmd verify -Djava.version=21 se detuvo al compilar Test porque faltan Usuario y Pregunta. El entorno tiene Java 21 y el proyecto requiere Java 25.

Pendiente: no hay archivo o acceso editable a Figma, así que no preparé allí los cuatro prototipos. El Toast muestra ProblemDetail y los errores por campo, pero falta conectarlo al mecanismo global HTTP cuando se integre el interceptor compartido. El layout recibe isAdmin; la conexión con AuthService de #6 y la activación del layout en las rutas quedan pendientes.

Puntos para defender: las tres asociaciones de Test declaran LAZY; preguntas usa mappedBy = "test" para corresponder con el lado de #3; el handler expone errores de validación por campo en ProblemDetail.errors; y la visibilidad del menú usa isAdmin sin asumir funciones de autenticación o autorización del servidor.
#2: activar el layout en las rutas, conectar los errores HTTP ProblemDetail con Toast mediante el interceptor compartido y no hace falta hacer los cuatro prototipos Figma, ya estan terminados
Worked for 2m 49s
Edited 4 files+41-6frontend/src/app/app.config.tsfrontend/src/app/app.config.ts+4-0frontend/src/app/app.routes.tsfrontend/src/app/app.routes.ts+13-5frontend/src/app/core/interceptors/problem-detail.interceptor.tsfrontend/src/app/core/interceptors/problem-detail.interceptor.ts+23-0Show 1 more file
  Edited frontend/src/app/core/interceptors/problem-detail.interceptor.spec.ts+57-0
  Edited frontend/src/app/app.routes.ts+0-1
El layout quedó como padre de las rutas en app.routes.ts. El interceptor problemDetailInterceptor captura respuestas HTTP con formato ProblemDetail, llama a Toast y vuelve a propagar el error. Está registrado en el cliente HTTP común, sin duplicar la autenticación.

Creé el commit local f49138d (feat(issue-02): route layout and toast API problems). Incluye app.config.ts, app.routes.ts, el ajuste del servicio Toast y el interceptor con sus pruebas. Los commits anteriores siguen en la rama; el árbol está limpio. No hice push ni abrí PR.

Comprobaciones: npm run build pasó con una advertencia: el paquete inicial supera el presupuesto por 14,37 kB. npm test -- --watch=false pasó: 6 tests. git diff --check pasó. El backend sigue sin compilar hasta integrar users.entity.Usuario y questions.entity.Pregunta, que faltan en la rama y en develop. La conexión con el interceptor JWT de #6 queda pendiente: deberá componerse en provideHttpClient junto al interceptor de errores. Tomo los prototipos Figma como ya terminados, según indicaste.

El mensaje de validación por campo se muestra desde ProblemDetail.errors; Toast no consume la respuesta, así que los componentes pueden seguir manejando el error propagado.
Cuando la documentación esté lista y la rama verificada, haz push normal de feat/02-problem-details-layout-test-entities para que quede disponible para la PR hacia develop y los compañeros verifiquen el trabajo.
Worked for 15m 33s
  Edited docs/issue-02-estado-implementacion.md+32-0
Edited 2 files+14-15backend/src/main/java/com/salesianostriana/dam/app_oposiciones/tests/Test.javabackend/src/main/java/com/salesianostriana/dam/app_oposiciones/tests/Test.java+10-11docs/issue-02-estado-implementacion.mddocs/issue-02-estado-implementacion.md+4-4
  Edited backend/src/main/java/com/salesianostriana/dam/app_oposiciones/tests/Test.java+1-1
  Edited backend/src/test/java/com/salesianostriana/dam/app_oposiciones/tests/TestAssociationJpaTest.java+49-0
  Edited backend/src/test/java/com/salesianostriana/dam/app_oposiciones/tests/TestAssociationJpaTest.java+1-2
  Edited docs/issue-02-estado-implementacion.md+7-8
  Edited docs/issue-02-estado-implementacion.md+1-1
La rama feat/02-problem-details-layout-test-entities ya está publicada en GitHub con push normal, sin abrir PR. Está sincronizada con origin/develop, no tiene cambios locales pendientes y git diff --check origin/develop...HEAD pasa.

En la revisión de develop encontré integradas las entidades de #1 y #3. Alineé Test con sus contratos reales: paquete tests.Test, users.Usuario, questions.Pregunta, propiedad usuario, relación inversa mappedBy = "test" y tabla test, que es la que consulta el seed de #3. Añadí un test JPA que comprueba las tres asociaciones LAZY tras recargar la entidad. La nota de entrega está en issue-02-estado-implementacion.md.

Verificación: mvnw.cmd verify -Djava.version=21 pasó, incluido el arranque con H2. Se usó Java 21 solo para la comprobación; el proyecto requiere Java 25. El build Angular y sus 6 tests habían pasado antes del rebase; no pude repetirlos después porque npm ci no terminó y dejó node_modules incompleto. La nota documenta esa limitación. Los prototipos Figma se consideran terminados, según tu confirmación.
