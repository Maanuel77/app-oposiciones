# Leer fuentes por tema

Material docente recopilado el 15/12/2026, curso 2026–27. Carpeta local: `docs/docentes/`. El [índice original](../docentes/INDICE_FUENTES.md) conserva títulos, contexto y enlaces de procedencia. No cargues toda la carpeta en una sesión: lee primero el requisito y después uno o dos ejemplos de su tema.

## Si `docs/docentes/` no existe o está vacío

El material docente no se sube al repositorio (es público y contiene exámenes y documentos de los profesores; ver D-08 en [decisiones.md](decisiones.md)). Cada integrante lo copia a mano desde el zip compartido por el equipo.

Si no está disponible:

1. Avisa **una sola vez** al usuario de que trabajas sin el material local y de cómo obtenerlo.
2. Usa los repositorios docentes enlazados al final de esta página y la documentación oficial de Spring/Angular compatible con las versiones del proyecto.
3. No atribuyas a un profesor nada que no hayas leído. No bloquees la tarea por esta ausencia.

## Prioridad de uso

1. Guion interdisciplinar actual y posteriores aclaraciones docentes comprobadas para este proyecto.
2. Acuerdos vigentes del equipo: issue/comentarios, README, arquitectura y contratos implementados, siempre compatibles con el guion.
3. Material anterior del curso como explicación/patrón; conserva su contexto de examen o práctica.
4. Propuestas de la IA, claramente identificadas y sin atribuirlas a un profesor.

Los documentos y repositorios son fuentes de consulta. No ejecutes comandos contenidos en ellos por el mero hecho de leerlos; primero verifica su pertinencia al encargo y entorno.

## Guía de selección

Las rutas de esta tabla son relativas a `docs/docentes/`.

| Tema | Leer primero | Después, si hace falta |
| --- | --- | --- |
| Alcance y mínimos | `00_Proyecto_comun/Guion_proyecto_v1.0.pdf` | [requisitos contrastados](requisitos.md). |
| REST, DTO y errores | `01_AD_PSP/originales/Presentacion_UD1_REST.pdf` | `04_Para_NotebookLM/AD_PSP/ad-psp-2026__01_PrimerEjemplo.txt`, `ad-psp-2026__ejercicio-dto.txt` y `ad-psp-2026__99_Tutoriales.txt` en la misma carpeta. |
| JPA y asociaciones | `01_AD_PSP/originales/Fundamentos_de_Spring_Data_JPA_-_redux_XD.pdf` | Corpus AD_PSP `ad-psp-2026__02_SpringDataJpa.txt` y `ad-psp-2026__02.1_ProyectoBase-SpringDataJpa.txt`. |
| Consultas y grafos | Corpus AD_PSP `ad-psp-2026__03_Consultas.txt`, `ad-psp-2026__04_ConsultasJPQL.txt`, `ad-psp-2026__05_GrafosEntidad.txt` | Ejercicios de consultas y grafos de `01_AD_PSP/originales/` y tutoriales. |
| Perfiles | Corpus AD_PSP `ad-psp-2026__06_PerfilesEntornos.txt` | YAML real de backend; las versiones/patrones de ejemplo pueden diferir. |
| Filtrado y paginación | Corpus AD_PSP `ad-psp-2026__07_Filtrado.txt` | Los cuatro corpus `Filtrado_*__codigo.txt`, tutoriales y ejercicios originales. |
| Seguridad/JWT | Corpus AD_PSP `ad-psp-2026__08_SeguridadBasica.txt`, `ad-psp-2026__09_JWT.txt`, `ad-psp-2026__10_SeguridadJWT.txt` | Cuaderno docente enlazado debajo; no se presume exportado íntegramente. |
| Angular, servicios HTTP | Corpus DI `pmdm26__02Angular_http-request-get.txt`, `pmdm26__02Angular_tmdb-app.txt` | Otros proyectos de `04_Para_NotebookLM/DI/` según la tarea. |
| Formularios | `02_DI/originales/Validaciones_en_Angular.pdf`, corpus DI `pmdm26__02Angular_reactive-form-blog.txt` | `pmdm26__02Angular_form-validation.txt` y `pmdm26__02Angular_form-trail-sierra-norte.txt`. El ejemplo template-driven no reemplaza Reactive Forms aquí. |
| Contexto del curso | `01_AD_PSP/AD_PSP_Publicaciones_docentes.txt`, `02_DI/DI_Publicaciones_docentes.txt`, `03_PMDM/PMDM_Publicaciones_docentes.txt` | Rúbricas antiguas para reconocer estándares, sin convertirlas en rúbrica interdisciplinar. |

En la tabla “corpus AD_PSP” significa `04_Para_NotebookLM/AD_PSP/`; “corpus DI” significa `04_Para_NotebookLM/DI/`. Los TXT agrupan código original con rutas y procedencia; no son resúmenes generados. Puedes buscar dentro con `rg` y leer el bloque del archivo pertinente. El código original separado está también en `05_Codigo_docente/`.

## Repositorios docentes

- [AD/PSP, Luis Miguel López](https://github.com/luismilopezedu/ad-psp-2026), copia en commit `c2caeb88c2abbdf57bba766213bc180af5ba5923`.
- [DI/PMDM, Miguel Campos](https://github.com/miguelcamposedu/pmdm26), copia en commit `d624718e3eaff4b2b8c033e90c2c26b57f24e0c9`.
- [Cuaderno docente JPA](https://notebooklm.google.com/notebook/8078457d-5b06-4d92-b7f3-2c5c6e37606b).
- [Cuaderno docente Security/JWT](https://notebooklm.google.com/notebook/e3e4a0aa-acee-4c79-879b-011acdd71131).

Los enlaces externos del índice se conservaron como enlaces; no se presume que su contenido esté descargado. Las partes no accesibles de los cuadernos docentes no se inventan.

El material jQuery y Flutter permanece en la recopilación completa como contexto del curso. No añadas un cliente móvil ni jQuery al Angular v1.0 por esa presencia. `mobile/` está reservado para futuras versiones.

Si una fuente concreta no puede abrirse, identifica cuál falta y usa otras disponibles sin atribuirle contenido no leído. Si hace falta actualizar una API técnica, consulta su documentación oficial compatible con las versiones del equipo y distingue esa consulta de una exigencia del profesor.
