export interface TagDto {
  id: number;
  nombre: string;
  color: string;
  uso: number;
}

export interface SaveTagRequestDto {
  nombre: string;
  color: string;
}
