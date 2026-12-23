/**
 * Entorno de DESARROLLO (dev).
 * Es el que se usa por defecto con `ng serve` / `ng build --configuration development`.
 */
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api',
  tokenStorageKey: 'oposiciones.access_token',
  userStorageKey: 'oposiciones.user',
  defaultPageSize: 10,
};
