import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective, provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { TagPerformance } from '../../models/tag-performance.model';
import { TagStatsService } from '../../services/tag-stats.service';

/** Barras horizontales de nota media, con una categoría por etiqueta histórica del test. */
@Component({
  selector: 'app-tag-performance-radar-chart',
  standalone: true,
  imports: [BaseChartDirective, DecimalPipe],
  providers: [provideCharts(withDefaultRegisterables())],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="tag-card" aria-label="Rendimiento por etiqueta">
      @if (loading()) {
        <p role="status">Cargando rendimiento por etiqueta…</p>
      } @else if (error()) {
        <p role="alert">No se pudo cargar el rendimiento por etiqueta.</p>
        <button type="button" class="btn btn-outline-success" (click)="load()">Reintentar</button>
      } @else if (tags(); as data) {
        @if (data.length === 0) {
          <p>Aún no hay intentos para mostrar. Realiza un test para ver tu rendimiento por etiqueta.</p>
        } @else {
          <div class="chart-wrap">
            <canvas baseChart type="bar" [data]="chartData()" [options]="chartOptions"
              role="img" [attr.aria-label]="chartDescription()"></canvas>
          </div>
          <ul class="tag-list" aria-label="Intentos por etiqueta">
            @for (tag of data; track tag.etiquetaId) {
              <li><span>{{ tag.etiquetaNombre }}</span>
                <strong>{{ tag.notaMedia | number:'1.0-2' }} / 10 · {{ tag.totalIntentos }}
                  {{ tag.totalIntentos === 1 ? 'intento' : 'intentos' }}</strong></li>
            }
          </ul>
        }
      }
    </section>
  `,
  styles: `
    :host { display: block; color: #123b32; }
    .tag-card { min-height: 12rem; padding: .8rem; border: 1px solid #cbd9ce; border-radius: .8rem; background: #fbfdfb; }
    .tag-card > p { margin: 0; padding: 2rem 1rem; border-radius: .55rem; color: #405d4e; background: #edf4ef; text-align: center; line-height: 1.55; }
    .tag-card > p[role='alert'] { border: 1px solid #ad3929; color: #74251b; background: #fff0ec; }
    .chart-wrap { position: relative; height: 15rem; padding: .25rem .4rem; }
    .tag-list { list-style: none; padding: 0; margin: .8rem 0 0; display: grid; gap: .45rem; }
    .tag-list li { display: flex; justify-content: space-between; gap: 1rem; padding: .55rem .7rem; border: 1px solid #d3dfd6; border-radius: .55rem; color: #354f44; background: #fff; }
    .tag-list strong { color: #123b32; text-align: right; }
    button { font: inherit; }
    button:focus-visible { outline: 3px solid #247350; outline-offset: 3px; }
  `,
})
export class TagPerformanceRadarChartComponent implements OnInit {
  private readonly service = inject(TagStatsService);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(true);
  readonly error = signal(false);
  readonly tags = signal<TagPerformance[] | null>(null);
  readonly chartData = signal<ChartData<'bar'>>({ labels: [], datasets: [] });
  readonly chartOptions: ChartOptions<'bar'> = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: { min: 0, max: 10, grid: { color: '#d9e5dc' }, ticks: { color: '#405d4e', stepSize: 2 }, title: { display: true, text: 'Nota media sobre 10', color: '#354f44', font: { weight: 'bold' } } },
      y: { grid: { display: false }, ticks: { color: '#243f33', font: { weight: 'bold' } } },
    },
    plugins: { legend: { display: false } },
  };

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(false);
    this.service.getByTag().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (tags) => {
        this.tags.set(tags);
        this.chartData.set({
          labels: tags.map((tag) => tag.etiquetaNombre),
          datasets: [{
            data: tags.map((tag) => tag.notaMedia),
            backgroundColor: '#0b6848',
            borderColor: '#06452f',
            borderWidth: 1,
            borderRadius: 5,
            barThickness: 18,
          }],
        });
        this.loading.set(false);
      },
      error: () => {
        this.tags.set(null);
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }

  protected chartDescription(): string {
    const data = this.tags() ?? [];
    return `Nota media por etiqueta: ${data.map((tag) => `${tag.etiquetaNombre}, ${tag.notaMedia} sobre 10`).join('; ')}`;
  }
}
