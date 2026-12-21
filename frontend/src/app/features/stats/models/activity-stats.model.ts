export interface ActivityStatsPoint {
  fecha: string;
  total: number;
}

export interface ActivityStreak {
  dias: number;
}

export interface ActivityStatsResponse {
  serie: ActivityStatsPoint[];
  racha: ActivityStreak;
}
