import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AccuracyDoughnutChartComponent } from '../components/accuracy-doughnut-chart/accuracy-doughnut-chart.component';
import { ScoreEvolutionLineChartComponent } from '../components/evolution-line-chart/score-evolution-line-chart.component';
import { TagPerformanceRadarChartComponent } from '../components/tag-radar-chart/tag-performance-radar-chart.component';
import { ScoreEvolution } from '../models/score-evolution.model';
import { EvolutionStatsService } from '../services/evolution-stats.service';

/**
 * Marco del dashboard de estadísticas (issue #20). Las tarjetas y el gráfico de evolución son de Manuel;
 * los otros tres espacios están reservados, cada uno en su <section>, para que Javier (#8), Daniel (#12) y
 * Miguel Ángel (#16) integren su componente sin tocar el resto ni pisarse en Git.
 * Los datos son siempre los del usuario autenticado (el JWT los acota en el servidor).
 */
@Component({
  selector: 'app-stats-dashboard-page',
  standalone: true,
  imports: [
    DecimalPipe,
    RouterLink,
    ScoreEvolutionLineChartComponent,
    AccuracyDoughnutChartComponent,
    TagPerformanceRadarChartComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="dashboard">
      <header>
        <h1>Estadísticas</h1>
        <p class="lead">Tu progreso en los tests que has realizado.</p>
      </header>

      @if (evolution(); as ev) {
        <div class="kpis" aria-label="Resumen">
          <article class="kpi" data-testid="kpi-media">
            <h2>Nota media</h2>
            <p class="value">{{ ev.notaMedia == null ? '—' : (ev.notaMedia | number: '1.0-2') }}<small>@if (ev.notaMedia != null) { / 10 }</small></p>
          </article>
          <article class="kpi" data-testid="kpi-mejor">
            <h2>Mejor nota</h2>
            <p class="value">{{ ev.mejorNota == null ? '—' : (ev.mejorNota | number: '1.0-2') }}<small>@if (ev.mejorNota != null) { / 10 }</small></p>
          </article>
          <article class="kpi" data-testid="kpi-total">
            <h2>Tests completados</h2>
            <p class="value">{{ ev.totalTestsCompletados }}</p>
            <p class="hint">Cada intento cuenta, también los repetidos.</p>
          </article>
        </div>
      }

      <!-- Cuatro espacios independientes: cada uno gestiona su propia carga y sus propios errores. -->
      <div class="grid">
        <!-- Espacio 1 · Javier (#8): sustituir el <p class="pending"> por <app-activity-bar-chart /> -->
        <section class="slot" id="slot-activity" aria-labelledby="slot-activity-title">
          <h2 id="slot-activity-title">Actividad</h2>
          <p class="pending" data-testid="slot-pending">Pendiente de integrar (Javier, #8).</p>
        </section>

        <!-- Espacio 2 · Daniel (#12): rendimiento por etiqueta, con carga y estados propios. -->
        <section class="slot" id="slot-tags" aria-labelledby="slot-tags-title">
          <h2 id="slot-tags-title">Rendimiento por etiqueta</h2>
          <app-tag-performance-radar-chart />
        </section>

        <!-- Espacio 3 · Miguel Ángel (#16): su componente carga sus propios datos y gestiona sus propios estados -->
        <section class="slot" id="slot-accuracy" aria-labelledby="slot-accuracy-title">
          <h2 id="slot-accuracy-title">Precisión</h2>
          <app-accuracy-doughnut-chart />
        </section>

        <!-- Espacio 4 · Manuel (#20) -->
        <section class="slot" id="slot-evolution" aria-labelledby="slot-evolution-title">
          <h2 id="slot-evolution-title">Evolución de notas</h2>
          @if (loading()) {
            <p class="pending" role="status">Cargando estadísticas…</p>
          } @else if (loadError()) {
            <div class="empty error" role="alert">
              <p>No se pudieron cargar las estadísticas.</p>
              <button type="button" (click)="load()">Reintentar</button>
            </div>
          } @else if (evolution(); as ev) {
            @if (ev.serie.length === 0) {
              <div class="empty" data-testid="evolution-empty">
                <p>Aún no has completado ningún test, así que no hay evolución que mostrar.</p>
                <a routerLink="/tests">Hacer un test</a>
              </div>
            } @else {
              <app-score-evolution-line-chart [serie]="ev.serie" />
            }
          }
        </section>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; color: #123d32; }
    .dashboard { display: grid; gap: 1.2rem; max-width: 70rem; margin: auto; }
    h1, h2 { margin: 0; font-weight: 740; }
    h1 { font-size: clamp(1.8rem, 3vw, 2.2rem); }
    h2 { font-size: 1.05rem; }
    .lead { margin: .2rem 0 0; color: #65756e; }
    .empty.error { color: #8a1f17; }
    .empty button { padding: .4rem .9rem; border: 0; border-radius: .5rem; color: #fff; background: #006142; font: inherit; cursor: pointer; }
    .kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr)); gap: 1rem; }
    .kpi { padding: 1.1rem 1.3rem; border: 1px solid #edf0ed; border-radius: 1rem; background: #fff; }
    .kpi h2 { color: #65756e; font-size: .78rem; font-weight: 650; letter-spacing: .04em; text-transform: uppercase; }
    .kpi .value { margin: .3rem 0 0; font-size: 2.2rem; font-weight: 740; line-height: 1.1; letter-spacing: -.03em; }
    .kpi .value small { margin-left: .25rem; color: #65756e; font-size: .9rem; font-weight: 560; }
    .kpi .hint { margin: .35rem 0 0; color: #65756e; font-size: .75rem; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(22rem, 1fr)); gap: 1rem; }
    .slot { min-height: 12rem; padding: 1.1rem 1.3rem; border: 1px solid #edf0ed; border-radius: 1rem; background: #fff; }
    #slot-evolution { grid-column: 1 / -1; }
    .slot h2 { margin-bottom: .8rem; }
    .pending { margin: 0; padding: 2.2rem 1rem; border: 1px dashed #c9d6cf; border-radius: .7rem; color: #65756e; text-align: center; font-size: .86rem; }
    .empty { padding: 1.6rem 1rem; text-align: center; color: #4b625a; }
    .empty a { display: inline-block; margin-top: .4rem; padding: .6rem 1rem; border-radius: .55rem; color: #fff; background: #006142; font-size: .86rem; font-weight: 650; text-decoration: none; }
  `,
})
export class StatsDashboardPageComponent implements OnInit {
  private readonly stats = inject(EvolutionStatsService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly loading = signal(true);
  protected readonly loadError = signal(false);
  protected readonly evolution = signal<ScoreEvolution | null>(null);

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.loadError.set(false);
    this.stats
      .getEvolution()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (ev) => {
          this.evolution.set(ev);
          this.loading.set(false);
        },
        error: () => {
          this.evolution.set(null);
          this.loadError.set(true);
          this.loading.set(false);
        },
      });
  }
}
