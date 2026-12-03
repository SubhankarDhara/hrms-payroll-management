import { Component, computed, input } from '@angular/core';

export interface ChartPoint {
  label: string;
  value: number;
  secondary?: number;
}

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

@Component({
  selector: 'app-area-trend-chart',
  standalone: true,
  template: `
    <div class="card chart-card">
      <div class="chart-head">
        <h3 class="card-title">{{ title() }}</h3>
      </div>
      <svg viewBox="0 0 320 155" class="svg-chart" role="img" [attr.aria-label]="title()">
        <defs>
          <linearGradient [id]="gradId" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" style="stop-color: var(--brand-primary, #14a38b); stop-opacity: 0.34" />
            <stop offset="100%" style="stop-color: var(--brand-primary, #14a38b); stop-opacity: 0.02" />
          </linearGradient>
        </defs>

        @for (y of gridLines; track y) {
          <line x1="28" [attr.y1]="y" x2="306" [attr.y2]="y" stroke="#f1f5f9" stroke-width="1" />
        }

        <path [attr.d]="areaPath()" [attr.fill]="'url(#' + gradId + ')'" />
        <path [attr.d]="linePath()" fill="none" style="stroke: var(--brand-primary, #14a38b)" stroke-width="2.4" stroke-linecap="round" />

        @for (pt of plotted(); track pt.label) {
          <circle [attr.cx]="pt.x" [attr.cy]="pt.y" r="3.6" style="fill: var(--brand-primary, #14a38b)" stroke="#ffffff" stroke-width="1.5">
            <title>{{ pt.label }}: {{ pt.value }}</title>
          </circle>
          <text [attr.x]="pt.x" y="146" text-anchor="middle" class="axis-lbl">{{ pt.label }}</text>
        }
      </svg>
    </div>
  `,
  styles: [
    `
      .chart-card { height: 100%; display: flex; flex-direction: column; }
      .chart-head .card-title { margin-bottom: 0.4rem; }
      .svg-chart { width: 100%; height: auto; display: block; }
      .axis-lbl { font-size: 9.5px; fill: #6b7280; }
    `,
  ],
})
export class AreaTrendChartComponent {
  readonly title = input.required<string>();
  readonly data = input.required<ChartPoint[]>();
  readonly gradId = 'tealArea_' + Math.random().toString(36).slice(2, 8);
  readonly gridLines = [20, 48, 76, 104, 130];

  readonly plotted = computed(() => {
    const pts = this.data();
    if (!pts.length) return [];
    const max = Math.max(1, ...pts.map((p) => p.value));
    const step = pts.length > 1 ? 268 / (pts.length - 1) : 0;
    return pts.map((p, i) => ({
      ...p,
      x: Math.round(34 + i * step),
      y: Math.round(126 - (p.value / max) * 100),
    }));
  });

  readonly linePath = computed(() => {
    const pts = this.plotted();
    if (!pts.length) return '';
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  });

  readonly areaPath = computed(() => {
    const pts = this.plotted();
    if (!pts.length) return '';
    const line = this.linePath();
    const last = pts[pts.length - 1];
    const first = pts[0];
    return `${line} L${last.x},130 L${first.x},130 Z`;
  });
}

@Component({
  selector: 'app-donut-chart',
  standalone: true,
  template: `
    <div class="card chart-card">
      <h3 class="card-title">{{ title() }}</h3>
      <div class="donut-layout">
        <svg viewBox="0 0 140 140" class="donut-svg" role="img" [attr.aria-label]="title()">
          @for (seg of segments(); track seg.label) {
            <circle
              cx="70"
              cy="70"
              r="50"
              fill="transparent"
              [attr.stroke]="seg.color"
              stroke-width="22"
              [attr.stroke-dasharray]="seg.dashArray"
              [attr.stroke-dashoffset]="seg.dashOffset"
              transform="rotate(-90 70 70)"
            >
              <title>{{ seg.label }}: {{ seg.pct }}%</title>
            </circle>
          }
          <text x="70" y="74" text-anchor="middle" class="center-val">{{ centerLabel() }}</text>
        </svg>

        <ul class="legend">
          @for (seg of segments(); track seg.label) {
            <li>
              <span class="dot" [style.background]="seg.color"></span>
              <span class="lbl">{{ seg.label }}</span>
              <strong>{{ seg.pct }}%</strong>
            </li>
          }
        </ul>
      </div>
    </div>
  `,
  styles: [
    `
      .chart-card { height: 100%; display: flex; flex-direction: column; }
      .donut-layout {
        display: grid;
        grid-template-columns: 126px 1fr;
        align-items: center;
        gap: 0.75rem;
        margin: auto 0;
      }
      .donut-svg { width: 126px; height: 126px; }
      .center-val { font-size: 12px; font-weight: 800; fill: #111827; }
      .legend { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.42rem; font-size: 0.75rem; }
      .legend li { display: grid; grid-template-columns: 10px 1fr auto; align-items: center; gap: 0.45rem; }
      .dot { width: 9px; height: 9px; border-radius: 3px; }
      .lbl { color: #374151; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .legend strong { color: #111827; font-size: 0.74rem; }
    `,
  ],
})
export class DonutChartComponent {
  readonly title = input.required<string>();
  readonly centerLabel = input.required<string>();
  readonly slices = input.required<DonutSlice[]>();

  readonly segments = computed(() => {
    const list = this.slices();
    const total = Math.max(1, list.reduce((s, item) => s + item.value, 0));
    const circumference = 2 * Math.PI * 50;
    let accumulated = 0;

    return list.map((item) => {
      const fraction = item.value / total;
      const length = fraction * circumference;
      const offset = -accumulated;
      accumulated += length;
      return {
        ...item,
        pct: Math.round(fraction * 100),
        dashArray: `${length} ${circumference - length}`,
        dashOffset: offset,
      };
    });
  });
}

@Component({
  selector: 'app-horizontal-bar-chart',
  standalone: true,
  template: `
    <div class="card chart-card">
      <h3 class="card-title">{{ title() }}</h3>
      <div class="hbar-list">
        @for (row of bars(); track row.label) {
          <div class="hbar-row">
            <span class="hbar-label">{{ row.label }}</span>
            <div class="hbar-track">
              <div class="hbar-fill" [style.width.%]="row.pct"></div>
            </div>
            <strong class="hbar-val">{{ row.display }}</strong>
          </div>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .chart-card { height: 100%; display: flex; flex-direction: column; }
      .hbar-list { display: grid; gap: 0.65rem; margin: auto 0; }
      .hbar-row { display: grid; grid-template-columns: 92px 1fr 48px; align-items: center; gap: 0.55rem; font-size: 0.75rem; }
      .hbar-label { color: #374151; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .hbar-track { height: 14px; background: #f1f5f9; border-radius: 4px; overflow: hidden; }
      .hbar-fill { height: 100%; background: linear-gradient(90deg, var(--brand-primary, #14a38b), var(--brand-secondary, #0f766e)); border-radius: 4px; transition: width 0.45s ease; }
      .hbar-val { text-align: right; color: #111827; font-size: 0.74rem; }
    `,
  ],
})
export class HorizontalBarChartComponent {
  readonly title = input.required<string>();
  readonly data = input.required<ChartPoint[]>();
  readonly unitSuffix = input<string>('');

  readonly bars = computed(() => {
    const list = this.data();
    const max = Math.max(1, ...list.map((d) => d.value));
    return list.map((d) => ({
      label: d.label,
      pct: Math.round((d.value / max) * 100),
      display: `${d.value}${this.unitSuffix()}`,
    }));
  });
}

@Component({
  selector: 'app-combo-bar-line-chart',
  standalone: true,
  template: `
    <div class="card chart-card">
      <div class="combo-head">
        <h3 class="card-title">{{ title() }}</h3>
        <div class="combo-legend">
          <span><i class="lg-bar"></i>{{ barLabel() }}</span>
          <span><i class="lg-line"></i>{{ lineLabel() }}</span>
        </div>
      </div>

      <svg viewBox="0 0 320 150" class="svg-chart" role="img" [attr.aria-label]="title()">
        @for (y of gridLines; track y) {
          <line x1="24" [attr.y1]="y" x2="306" [attr.y2]="y" stroke="#f1f5f9" stroke-width="1" />
        }

        @for (item of plotted(); track item.label) {
          <rect
            [attr.x]="item.x - 11"
            [attr.y]="item.barY"
            width="22"
            [attr.height]="item.barH"
            rx="3"
            style="fill: var(--brand-primary, #14a38b)"
          >
            <title>{{ item.label }} {{ barLabel() }}: {{ item.value }}</title>
          </rect>
          <text [attr.x]="item.x" y="143" text-anchor="middle" class="axis-lbl">{{ item.label }}</text>
        }

        <path [attr.d]="linePath()" fill="none" style="stroke: var(--brand-secondary, #0284c7)" stroke-width="2.2" stroke-linecap="round" />
        @for (item of plotted(); track item.label) {
          <circle [attr.cx]="item.x" [attr.cy]="item.lineY" r="3.4" style="fill: var(--brand-secondary, #0284c7)" stroke="#ffffff" stroke-width="1.4">
            <title>{{ item.label }} {{ lineLabel() }}: {{ item.secondary }}</title>
          </circle>
        }
      </svg>
    </div>
  `,
  styles: [
    `
      .chart-card { height: 100%; display: flex; flex-direction: column; }
      .combo-head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 0.3rem; }
      .combo-head .card-title { margin: 0; }
      .combo-legend { display: flex; gap: 0.7rem; font-size: 0.68rem; color: #6b7280; }
      .combo-legend span { display: inline-flex; align-items: center; gap: 0.28rem; }
      .lg-bar { width: 10px; height: 8px; border-radius: 2px; background: var(--brand-primary, #14a38b); display: inline-block; }
      .lg-line { width: 12px; height: 3px; border-radius: 2px; background: var(--brand-secondary, #0284c7); display: inline-block; }
      .svg-chart { width: 100%; height: auto; display: block; }
      .axis-lbl { font-size: 9.5px; fill: #6b7280; }
    `,
  ],
})
export class ComboBarLineChartComponent {
  readonly title = input.required<string>();
  readonly barLabel = input<string>('Count');
  readonly lineLabel = input<string>('Trend');
  readonly data = input.required<ChartPoint[]>();
  readonly gridLines = [22, 50, 78, 106, 128];

  readonly plotted = computed(() => {
    const list = this.data();
    if (!list.length) return [];
    const maxBar = Math.max(1, ...list.map((d) => d.value));
    const maxLine = Math.max(1, ...list.map((d) => d.secondary ?? d.value));
    const step = list.length > 1 ? 240 / (list.length - 1) : 0;

    return list.map((d, i) => {
      const x = Math.round(44 + i * step);
      const barH = Math.max(6, Math.round((d.value / maxBar) * 92));
      const barY = 128 - barH;
      const lineVal = d.secondary ?? d.value;
      const lineY = Math.round(124 - (lineVal / maxLine) * 95);
      return { ...d, x, barH, barY, lineY };
    });
  });

  readonly linePath = computed(() => {
    const list = this.plotted();
    if (!list.length) return '';
    return list.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.lineY}`).join(' ');
  });
}
