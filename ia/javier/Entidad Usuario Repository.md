## Entidad Usuario Repository [URL 🔗](https://gemini.google.com/app/974c317cb8f32694)

[https://gemini.google.com/app/974c317cb8f32694](https://gemini.google.com/app/974c317cb8f32694)

User prompt: Actúa como programador Java 25 con Spring Boot 4.2.0, JPA y Lombok. Crea la entidad Usuario (tabla users) y UsuarioRepository en el paquete com.salesianostriana.dam.app_oposiciones.users, marcando con // [IA] lo que generes: - Usuario: id, nombre, email único, passwordHash (columna password_hash), rol (enum Rol con USER y ADMIN guardado como texto), activo (true), fechaRegistro (columna fecha_registro) y listas @OneToMany LAZY hacia Test y Attempt. Usa @Getter y @Setter, sin @Data. - UsuarioRepository: extiende JpaRepository con findByEmail y existsByEmail. Es para la gestión de usuarios de la app de oposiciones (Issue #01). Devuelve únicamente el código de ambas clases sin crear servicios ni controladores.

```
Response: // [IA]
package com.salesianostriana.dam.app_oposiciones.users;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
// [IA] Importar Test y Attempt desde sus respectivos paquetes cuando estén definidos
@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Usuario { // [IA]
@Id
@GeneratedValue(strategy = GenerationType.IDENTITY)
private Long id; // [IA]
@Column(nullable = false)
private String nombre; // [IA]
@Column(nullable = false, unique = true)
private String email; // [IA]
@Column(name = "password_hash", nullable = false)
private String passwordHash; // [IA]
@Enumerated(EnumType.STRING)
@Column(nullable = false)
private Rol rol; // [IA]
@Builder.Default
@Column(nullable = false)
private boolean activo = true; // [IA]
@Builder.Default
@Column(name = "fecha_registro", nullable = false)
private LocalDateTime fechaRegistro = LocalDateTime.now(); // [IA]
@Builder.Default
@OneToMany(mappedBy = "usuario", fetch = FetchType.LAZY)
private List<Test> tests = new ArrayList<>(); // [IA]
@Builder.Default
@OneToMany(mappedBy = "usuario", fetch = FetchType.LAZY)
private List<Attempt> attempts = new ArrayList<>(); // [IA]
public enum Rol { // [IA]
USER,
ADMIN
}
}
// [IA]
package com.salesianostriana.dam.app_oposiciones.users;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
public interface UsuarioRepository extends JpaRepository<Usuario, Long> { // [IA]
```


```
Optional<Usuario> findByEmail(String email); // [IA]
boolean existsByEmail(String email); // [IA]
}
```

User prompt: Haz el archivo data.sql completo para el perfil dev y pon -- [IA] en los comentarios: - Bloque "-- 1. USUARIOS (Javier)" en tabla users con 1 ADMIN (admin@opos.es) y 2 USER (javier@opos.es, laura@opos.es), hash BCrypt para 'password' y CURRENT_TIMESTAMP. - Debajo deja comentados "-- 2. TESTS Y ETIQUETAS", "-- 3. PREGUNTAS Y RESPUESTAS" y "-- 4. INTENTOS Y RESULTADOS". Es para los datos de prueba en H2 de la app de oposiciones (Issue #01). Devuelve únicamente el código SQL.

```
Response: -- [IA] Datos de prueba para el perfil dev (H2) - App Oposiciones (Issue #01)
```

-- 1. USUARIOS (Javier) -- [IA]

INSERT INTO users (nombre, email, password_hash, rol, activo, fecha_registro) VALUES

('Administrador', 'admin@opos.es', '\$2a\$10\$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BG', 'ADMIN', true, CU

('Javier', 'javier@opos.es', '\$2a\$10\$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BG', 'USER', true, CURRENT_T

('Laura', 'laura@opos.es', '\$2a\$10\$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BG', 'USER', true, CURRENT_TIM

-- 2. TESTS Y ETIQUETAS -- [IA]

-- 3. PREGUNTAS Y RESPUESTAS -- [IA]

-- 4. INTENTOS Y RESULTADOS -- [IA]

User prompt: Actúa como programador Angular y TypeScript. Crea src/app/core/models/auth.model.ts y marca con // [IA] las interfaces: - LoginRequest (email, password). - RegisterRequest (nombre, email, password). - AuthResponse (token, usuario). Es para el login y registro con JWT de la app de oposiciones (Issue #01). Devuelve únicamente el código TypeScript.

```
Response: // [IA]
export interface LoginRequest { // [IA]
email: string;
password: string;
}
export interface RegisterRequest { // [IA]
nombre: string;
email: string;
password: string;
}
export interface Usuario { // [IA]
id: number;
nombre: string;
email: string;
rol: 'USER' | 'ADMIN';
activo?: boolean;
fechaRegistro?: string;
}
export interface AuthResponse { // [IA]
token: string;
usuario: Usuario;
}
```
