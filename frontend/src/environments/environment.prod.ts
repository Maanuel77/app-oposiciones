/**
 * Entorno de PRODUCCIÓN (prod).
 * Sustituye a environment.ts al compilar con `ng build` (configuración "production"),
 * mediante fileReplacements en angular.json.
 */
export const environment = {
  production: true,
  // TODO: cambiar por la URL real del backend desplegado
  apiUrl: 'https://api.oposiciones.example.com/api',
  tokenStorageKey: 'oposiciones.access_token',
  userStorageKey: 'oposiciones.user',
  defaultPageSize: 10,
};
