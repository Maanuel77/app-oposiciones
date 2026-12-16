// [PROPIA]
export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: 'USER' | 'ADMIN';
  activo: boolean;
  fechaRegistro: string;
}
