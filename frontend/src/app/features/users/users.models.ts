export type RolUsuario = 'USER' | 'ADMIN';

export interface UserProfileDto {
  id: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
  activo: boolean;
}

export interface UserSummaryDto {
  id: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
  activo: boolean;
}

export interface ChangePasswordRequestDto {
  passwordActual: string;
  nuevaPassword: string;
  confirmacionPassword: string;
}

export interface UpdateUserRoleDto {
  rol?: RolUsuario;
  activo?: boolean;
}

export interface UsuarioFiltro {
  nombre: string;
  email: string;
  rol: '' | RolUsuario;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface ProblemDetailResponse {
  title?: string;
  status?: number;
  detail?: string;
  errors?: Record<string, string>;
}
