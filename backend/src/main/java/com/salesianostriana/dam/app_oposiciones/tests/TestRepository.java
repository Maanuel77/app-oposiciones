package com.salesianostriana.dam.app_oposiciones.tests;

import java.util.List;
import java.util.Set;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TestRepository extends JpaRepository<Test, Long> {

    @Query(value = """
            select t.id from Test t
            where t.activo = true
              and (:texto = '' or lower(t.nombre) like lower(concat('%', :texto, '%'))
                   or lower(coalesce(t.descripcion, '')) like lower(concat('%', :texto, '%')))
            and (:filtrarEtiquetas = false or exists (
                   select e.id from Test t2 join t2.etiquetas e
                   where t2.id = t.id and e.id in :etiquetaIds))
            """,
            countQuery = """
                    select count(t) from Test t
                    where t.activo = true
                      and (:texto = '' or lower(t.nombre) like lower(concat('%', :texto, '%'))
                           or lower(coalesce(t.descripcion, '')) like lower(concat('%', :texto, '%')))
                      and (:filtrarEtiquetas = false or exists (
                           select e.id from Test t2 join t2.etiquetas e
                           where t2.id = t.id and e.id in :etiquetaIds))
                    """)
    Page<Long> findCatalogIds(
            @Param("texto") String texto,
            @Param("filtrarEtiquetas") boolean filtrarEtiquetas,
            @Param("etiquetaIds") Set<Long> etiquetaIds,
            Pageable pageable);

    @Query(value = """
            select t.id from Test t left join t.usuario u
            where (:admin = true or lower(u.email) = lower(:email))
              and (:texto = '' or lower(t.nombre) like lower(concat('%', :texto, '%'))
                   or lower(coalesce(t.descripcion, '')) like lower(concat('%', :texto, '%')))
              and (:filtrarEtiquetas = false or exists (
                   select e.id from Test t2 join t2.etiquetas e
                   where t2.id = t.id and e.id in :etiquetaIds))
            """,
            countQuery = """
            select count(t) from Test t left join t.usuario u
            where (:admin = true or lower(u.email) = lower(:email))
              and (:texto = '' or lower(t.nombre) like lower(concat('%', :texto, '%'))
                   or lower(coalesce(t.descripcion, '')) like lower(concat('%', :texto, '%')))
              and (:filtrarEtiquetas = false or exists (
                   select e.id from Test t2 join t2.etiquetas e
                   where t2.id = t.id and e.id in :etiquetaIds))
            """)
    Page<Long> findManagedIds(@Param("email") String email, @Param("admin") boolean admin,
            @Param("texto") String texto, @Param("filtrarEtiquetas") boolean filtrarEtiquetas,
            @Param("etiquetaIds") Set<Long> etiquetaIds, Pageable pageable);

    @EntityGraph(attributePaths = {"etiquetas", "usuario"})
    @Query("select distinct t from Test t where t.id in :ids and t.activo = true")
    List<Test> findCatalogEntriesWithRelations(@Param("ids") List<Long> ids);

    @EntityGraph(attributePaths = {"etiquetas", "usuario"})
    @Query("select distinct t from Test t where t.id in :ids")
    List<Test> findManagedEntriesWithRelations(@Param("ids") List<Long> ids);

    @EntityGraph(attributePaths = {"etiquetas", "usuario"})
    @Query("select distinct t from Test t where t.id = :id and t.activo = true")
    java.util.Optional<Test> findActiveWithRelationsById(@Param("id") Long id);

    java.util.Optional<Test> findByIdAndActivoTrue(Long id);

    @EntityGraph(attributePaths = {"etiquetas", "usuario"})
    @Query("select distinct t from Test t where t.id = :id")
    java.util.Optional<Test> findForManagementById(@Param("id") Long id);

    @EntityGraph(attributePaths = {"etiquetas", "usuario"})
    @Query("select distinct t from Test t where t.id = :id and t.activo = true")
    java.util.Optional<Test> findActiveForManagementById(@Param("id") Long id);

    @Query("select p.test.id, count(p) from TestPregunta p where p.test.id in :ids and p.pregunta.archivada = false group by p.test.id")
    List<Object[]> countQuestionsByTestIds(@Param("ids") List<Long> ids);

    @Query("select count(p) from TestPregunta p where p.test.id = :id and p.pregunta.archivada = false")
    long countQuestionsByTestId(@Param("id") Long id);

    @Query("select sum(p.puntuacion) from TestPregunta p where p.test.id = :id and p.pregunta.archivada = false")
    java.math.BigDecimal sumActiveQuestionPoints(@Param("id") Long id);

    @Query("select count(r) from RealizacionTest r where r.test.id = :id")
    long countAttempts(@Param("id") Long id);
}
