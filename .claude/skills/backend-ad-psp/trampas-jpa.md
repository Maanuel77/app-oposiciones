# Trampas JPA frecuentes en este proyecto

Referencia de apoyo para `backend-ad-psp`. Léela cuando trabajes con relaciones, grafos o paginación.

## Valores por defecto de FetchType

| Anotación | Por defecto | En este proyecto |
| --- | --- | --- |
| `@ManyToOne` | EAGER | `fetch = FetchType.LAZY` explícito |
| `@OneToOne` | EAGER | `fetch = FetchType.LAZY` explícito (en el lado no propietario puede no ser efectivo: revisa el SQL) |
| `@OneToMany` | LAZY | Mantener |
| `@ManyToMany` | LAZY | Mantener |
| `@ElementCollection` | LAZY | Mantener |

Que no aparezca `EAGER` en el código **no demuestra** LAZY: hay que mirar las anotaciones a uno.

## Paginación + colección en un grafo

`@EntityGraph(attributePaths = {"preguntas"})` + `Pageable` sobre una colección produce un `JOIN FETCH` que multiplica filas. Hibernate pagina en memoria o, con `fail_on_pagination_over_collection_fetch: true` (activo aquí), lanza una excepción. **No se desactiva.**

Estrategias, de más a menos habitual:

1. **Dos consultas:** paginar IDs y cargar después las relaciones.
   ```java
   @Query("select t.id from Test t where ...")
   Page<Long> findIdsBy...(..., Pageable pageable);

   @EntityGraph(attributePaths = {"etiquetas", "preguntas"})
   @Query("select t from Test t where t.id in :ids")
   List<Test> findAllWithRelationsByIdIn(List<Long> ids);
   ```
   Reordena la lista según el orden de los IDs y construye `new PageImpl<>(dtos, pageable, pageIds.getTotalElements())`.
2. **Grafo solo de asociaciones a uno** (`@ManyToOne`) en la consulta paginada, y colecciones con `@BatchSize` o `default_batch_fetch_size`.
3. **Proyección DTO** con los campos agregados que necesite la pantalla (por ejemplo, `count` de preguntas) en vez de cargar la colección.

Si `decisiones.md` (P-05) ya fija una, úsala. Si no, pregunta al equipo con estas opciones.

## Dos colecciones `List` en el mismo fetch

Dos `List` con `JOIN FETCH` → `MultipleBagFetchException`. Opciones: usar `Set` en una, hacer dos consultas o un grafo por caso de uso.

## Conversión a DTO

Con `open-in-view: false`, accede a las relaciones dentro del método `@Transactional(readOnly = true)` del servicio y devuelve ya el DTO. Un `LazyInitializationException` en el controlador indica que la conversión está fuera de la transacción.

## Cómo comprobarlo

- `spring.jpa.show-sql` y `format_sql` en dev (o el log `org.hibernate.SQL`) para ver las consultas reales.
- Test de repositorio con datos de varias páginas y relaciones múltiples: sin duplicados ni huecos, y el `totalElements` correcto.
- No afirmes que no hay N+1 sin haber contado las consultas.
