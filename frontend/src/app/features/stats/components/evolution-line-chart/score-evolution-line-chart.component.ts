import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { BaseChartDirective, provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { ScorePoint } from '../../models/score-evolution.model';
import { buildLineData, buildLineOptions, describeSerie } from './score-evolution-chart.helpers';

/**
 * Gráfico de líneas de la evolución histórica de notas (issue #20, D-05: Chart.js / ng2-charts).
 * Componente de presentación: recibe la serie ya ordenada del backend y no pide datos por su cuenta.
 * Registra los componentes de Chart.js en su propio `providers` para no tocar `app.config.ts`.
 */
@Component({
  selector: 'app-score-evolution-line-chart',
  standalone: true,
  imports: [BaseChartDirective],
  providers: [provideCharts(withDefaultRegisterables())],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="chart-box">
      <canvas baseChart type="line" role="img" [attr.aria-label]="description()"
        [data]="data()" [options]="options()"></canvas>
    </div>
  `,
  styles: `
    :host { display: block; }
    .chart-box { position: relative; height: 21rem; }
    @media (max-width: 560px) { .chart-box { height: 16rem; } }
  `,
})
export class ScoreEvolutionLineChartComponent {
  readonly serie = input.required<ScorePoint[]>();

  protected readonly data = computed(() => buildLineData(this.serie()));
  protected readonly options = computed(() => buildLineOptions(this.serie()));
  protected readonly description = computed(() => describeSerie(this.serie()));
}
