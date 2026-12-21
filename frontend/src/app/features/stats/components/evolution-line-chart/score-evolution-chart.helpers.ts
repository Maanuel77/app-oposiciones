import { ChartConfiguration } from 'chart.js';
import { ScorePoint } from '../../models/score-evolution.model';

const dayFormat = new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: 'short' });
const fullFormat = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium', timeStyle: 'short' });

/** Etiqueta corta del eje X («15 dic»). Se formatea en la zona del navegador. */
export function shortDate(iso: string): string {
  return dayFormat.format(new Date(iso));
}

/** Fecha y hora completas para el tooltip. */
export function fullDate(iso: string): string {
  return fullFormat.format(new Date(iso));
}

/**
 * Convierte la serie del backend en datos de Chart.js. No reordena ni recalcula nada: el orden
 * cronológico y las notas son los del servidor. El eje X es categórico (un punto por intento) para que
 * dos intentos del mismo día no se superpongan.
 */
export function buildLineData(serie: ScorePoint[]): ChartConfiguration<'line'>['data'] {
  return {
    labels: serie.map((p) => shortDate(p.fecha)),
    datasets: [
      {
        data: serie.map((p) => p.notaSobreDiez),
        label: 'Nota sobre 10',
        borderColor: '#0d4b38',
        backgroundColor: 'rgba(13, 75, 56, 0.12)',
        pointBackgroundColor: '#0d4b38',
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.25,
        fill: true,
      },
    ],
  };
}

/** Opciones del gráfico: escala fija 0–10 y tooltip con el test y la fecha completa de cada intento. */
export function buildLineOptions(serie: ScorePoint[]): ChartConfiguration<'line'>['options'] {
  return {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: { min: 0, max: 10, ticks: { stepSize: 1 }, title: { display: true, text: 'Nota' } },
      x: { title: { display: true, text: 'Intento' } },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          title: (items) => (items.length ? serie[items[0].dataIndex]?.testNombre ?? '' : ''),
          afterTitle: (items) => {
            const fecha = items.length ? serie[items[0].dataIndex]?.fecha : undefined;
            return fecha ? fullDate(fecha) : '';
          },
          label: (item) => `Nota: ${item.parsed.y}`,
        },
      },
    },
  };
}

/** Resumen para lectores de pantalla: el <canvas> no tiene contenido accesible por sí mismo. */
export function describeSerie(serie: ScorePoint[]): string {
  if (serie.length === 0) {
    return 'Sin intentos: no hay evolución de notas que mostrar.';
  }
  const first = serie[0].notaSobreDiez;
  const last = serie[serie.length - 1].notaSobreDiez;
  const intentos = serie.length === 1 ? '1 intento' : `${serie.length} intentos`;
  return `Evolución de notas en ${intentos}: de ${first} a ${last} sobre 10.`;
}
