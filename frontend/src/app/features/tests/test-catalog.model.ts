export interface TestTag {
  id: number;
  nombre: string;
  color: string;
}

export interface TestCatalogItem {
  id: number;
  nombre: string;
  descripcion: string | null;
  tiempoLimiteMinutos: number | null;
  etiquetas: TestTag[];
  numeroPreguntas: number;
  creadorId: number | null;
  creadorNombre: string | null;
}

export interface TestCatalogPage {
  content: TestCatalogItem[];
  page: {
    size: number;
    totalElements: number;
    totalPages: number;
    number: number;
  };
}

export type TestSummary = TestCatalogItem;

export interface StoredUserSummary {
  id: number;
  nombre: string;
  rol: 'USER' | 'ADMIN';
}
