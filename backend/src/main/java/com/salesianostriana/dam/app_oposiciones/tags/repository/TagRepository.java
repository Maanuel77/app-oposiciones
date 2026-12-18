package com.salesianostriana.dam.app_oposiciones.tags.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.salesianostriana.dam.app_oposiciones.tags.dto.TagUsageDto;
import com.salesianostriana.dam.app_oposiciones.tags.entity.Etiqueta;

public interface TagRepository extends JpaRepository<Etiqueta, Long> {

    List<Etiqueta> findAllByOrderByNombreAsc();

    boolean existsByNombreIgnoreCase(String nombre);

    boolean existsByNombreIgnoreCaseAndIdNot(String nombre, Long id);

    @Query("""
            select new com.salesianostriana.dam.app_oposiciones.tags.dto.TagUsageDto(tag.id, count(test.id))
            from Test test join test.etiquetas tag
            where test.activo = true
            group by tag.id
            """)
    List<TagUsageDto> countActiveTestUsageByTag();

    @Query("""
            select count(test.id) from Test test join test.etiquetas tag
            where tag.id = :tagId and test.activo = true
            """)
    long countActiveTestsByTagId(@Param("tagId") Long tagId);

    @Modifying
    @Query(value = "delete from tests_etiquetas where etiqueta_id = :tagId", nativeQuery = true)
    int removeTagFromTests(@Param("tagId") Long tagId);
}
