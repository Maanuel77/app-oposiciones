import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ChartConfiguration } from 'chart.js';
import { BaseChartDirective, provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { ActivityStatsPoint, ActivityStatsResponse } from '../../models/activity-stats.model';
import { ActivityStatsService } from '../../services/activity-stats.service';

@Component({
  selector: 'app-activity-bar-chart',
  standalone: true,
  imports: [BaseChartDirective],
  providers: [provideCharts(withDefaultRegisterables())],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './activity-bar-chart.component.html',
  styleUrl: './activity-bar-chart.component.css',
})
export class ActivityBarChartComponent implements OnInit {
  private readonly service = inject(ActivityStatsService);
  private readonly destroyRef = inject(DestroyRef);
  readonly dias = signal(7);
  readonly loading = signal(true);
  readonly errorMensaje = signal<string | null>(null);
  readonly datos = signal<ActivityStatsResponse | null>(null);
  readonly sinActividad = signal(false);
  readonly chartData = signal<ChartConfiguration<'bar'>['data']>({
    labels: [],
    datasets: [],
  });
  readonly chartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (contexto) => {
            const cantidad = contexto.parsed.y ?? 0;
            return cantidad === 1 ? '1 test realizado' : `${cantidad} tests realizados`;
          },
        },
      },
    },
    scales: {
      x: { grid: { display: false } },
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1, precision: 0 },
        grid: { color: '#e9efec' },
      },
    },
  };

  ngOnInit(): void {
    this.load();
  }

  cambiarPeriodo(evento: Event): void {
    const selector = evento.target as HTMLSelectElement;
    this.dias.set(Number(selector.value));
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.errorMensaje.set(null);
    this.service.getActivity(this.dias()).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (respuesta) => {
        const serie = respuesta.serie ?? [];
        const hayActividad = serie.some((punto) => punto.total > 0);
        this.datos.set(respuesta);
        this.sinActividad.set(serie.length === 0 || !hayActividad);
        this.actualizarGrafico(serie);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        const detalle = error instanceof HttpErrorResponse
          ? (error.error as { detail?: unknown } | null)?.detail
          : null;
        this.errorMensaje.set(
          typeof detalle === 'string' && detalle.trim().length > 0
            ? detalle
            : 'No se pudo cargar la actividad.'
        );
        this.loading.set(false);
      },
    });
  }

  private actualizarGrafico(serie: ActivityStatsPoint[]): void {
    this.chartData.set({
      labels: serie.map((punto) => this.formatearEtiqueta(punto.fecha)),
      datasets: [{
        label: 'Tests realizados',
        data: serie.map((punto) => punto.total),
        backgroundColor: serie.map((_, indice) =>
          indice === serie.length - 1 ? '#03543b' : '#4a7c6b'
        ),
        borderRadius: { topLeft: 8, topRight: 8, bottomLeft: 0, bottomRight: 0 },
        borderSkipped: 'bottom',
        maxBarThickness: 44,
      }],
    });
  }

  private formatearEtiqueta(fechaIso: string): string {
    const fecha = new Date(`${fechaIso}T00:00:00`);
    if (Number.isNaN(fecha.getTime())) {
      return fechaIso;
    }
    if (this.dias() > 7) {
      return fecha.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' });
    }
    const texto = fecha.toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', '');
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }
}
