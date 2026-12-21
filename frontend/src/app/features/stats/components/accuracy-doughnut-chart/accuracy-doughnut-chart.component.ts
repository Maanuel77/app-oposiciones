import { DecimalPipe } from '@angular/common';
import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ArcElement, Chart, ChartData, ChartOptions, DoughnutController, Tooltip } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { AccuracyBreakdown } from '../../models/accuracy-stats.model';
import { AccuracyStatsService } from '../../services/accuracy-stats.service';

Chart.register(DoughnutController, ArcElement, Tooltip);

@Component({
  selector: 'app-accuracy-doughnut-chart',
  imports: [BaseChartDirective, DecimalPipe],
  templateUrl: './accuracy-doughnut-chart.component.html',
  styleUrl: './accuracy-doughnut-chart.component.css',
})
export class AccuracyDoughnutChartComponent implements OnInit {
  private readonly service = inject(AccuracyStatsService);
  private readonly destroyRef = inject(DestroyRef);
  readonly loading = signal(true);
  readonly error = signal(false);
  readonly stats = signal<AccuracyBreakdown | null>(null);
  readonly chartData = signal<ChartData<'doughnut'>>({ labels: [], datasets: [] });
  readonly chartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%',
    plugins: { legend: { display: false } },
  };

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(false);
    this.service.getAccuracy().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (stats) => {
        this.stats.set(stats);
        this.chartData.set({
          labels: ['Aciertos', 'Fallos', 'En blanco'],
          datasets: [{
            data: [stats.aciertos, stats.fallos, stats.blancos],
            backgroundColor: ['#16a36a', '#ef6248', '#e9b949'],
            borderWidth: 0,
          }],
        });
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }
}
