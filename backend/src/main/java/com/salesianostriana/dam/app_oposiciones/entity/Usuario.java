package com.salesianostriana.dam.app_oposiciones.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

// [IA MODIFICADA] Se elimina el enum Rol interno para usar el archivo propio Rol.java del paquete users
@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // [IA]
    @Column(nullable = false)
    private String nombre;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Rol rol;

    @Builder.Default
    @Column(nullable = false)
    private boolean activo = true;

    @Builder.Default
    @Column(name = "fecha_registro", nullable = false)
    private LocalDateTime fechaRegistro = LocalDateTime.now();

    // [IA MODIFICADA] Colecciones FetchType.LAZY comentadas temporalmente hasta que Test y Attempt existan en develop
    /*
    @Builder.Default
    @OneToMany(mappedBy = "usuario", fetch = FetchType.LAZY)
    private java.util.List<Test> tests = new java.util.ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "usuario", fetch = FetchType.LAZY)
    private java.util.List<Attempt> attempts = new java.util.ArrayList<>();
    */

}