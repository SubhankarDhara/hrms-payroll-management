import { Component, computed, inject, input, signal } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { ThemeService } from '../../core/services/theme.service';
import { ToastService } from '../../core/services/toast.service';
import { FormModalComponent } from '../dialogs/form-modal.component';

@Component({
  selector: 'app-export-menu',
  standalone: true,
  imports: [FormModalComponent],
  template: `
    <div class="export-group">
      <button type="button" class="btn-export-csv" (click)="exportCsv()">
        CSV
      </button>
      <button type="button" class="btn-export-xls" (click)="exportExcel()">
        Excel
      </button>
      <button type="button" class="btn-export-pdf" (click)="previewOpen.set(true)">
        PDF Report
      </button>
    </div>

    <app-form-modal
      [open]="previewOpen()"
      [title]="reportTitle()"
      subtitle="Executive colorful PDF & print preview"
      [wide]="true"
      (closed)="previewOpen.set(false)"
    >
      <div class="pdf-sheet">
        <div class="pdf-banner">
          <div class="pdf-brand-left">
            @if (authService.user()?.logoDataUrl) {
              <img [src]="authService.user()!.logoDataUrl" alt="Company logo" class="pdf-logo" />
            }
            <div>
              <span class="pdf-tag">{{ authService.user()?.tenantName || 'HRMS & PAYROLL SAAS' }}</span>
              <h2>{{ reportTitle() }}</h2>
              <p>Generated on {{ generatedAt }} · {{ rows().length }} records</p>
            </div>
          </div>
          <div class="pdf-badge">{{ filename().toUpperCase() }}</div>
        </div>

        <div class="pdf-kpis">
          <div class="pdf-kpi indigo">
            <span>Total Records</span>
            <strong>{{ rows().length }}</strong>
          </div>
          <div class="pdf-kpi teal">
            <span>Columns Included</span>
            <strong>{{ headers().length }}</strong>
          </div>
          <div class="pdf-kpi amber">
            <span>Format</span>
            <strong>A4 Landscape / PDF</strong>
          </div>
        </div>

        <div class="pdf-table-wrap">
          <table class="pdf-table">
            <thead>
              <tr>
                @for (h of headers(); track h) {
                  <th>{{ formatHeader(h) }}</th>
                }
              </tr>
            </thead>
            <tbody>
              @for (row of previewRows(); track $index) {
                <tr>
                  @for (h of headers(); track h) {
                    <td>{{ cellValue(row, h) }}</td>
                  }
                </tr>
              }
            </tbody>
          </table>
        </div>

        <div class="pdf-footer">
          <span>Confidential · Multi-Tenant HRMS &amp; Payroll Export</span>
          <div class="pdf-actions">
            <button type="button" class="btn-secondary" (click)="previewOpen.set(false)">Close</button>
            <button type="button" class="btn-export-pdf" (click)="printColoredPdf()">
              Print / Save Colorful PDF
            </button>
          </div>
        </div>
      </div>
    </app-form-modal>
  `,
  styles: [
    `
      .export-group {
        display: inline-flex;
        flex-wrap: wrap;
        gap: 0.4rem;
      }
      .btn-export-csv,
      .btn-export-xls,
      .btn-export-pdf {
        height: 34px;
        min-width: 34px;
        padding: 0 0.78rem;
        border-radius: 8px;
        border: none;
        color: #ffffff;
        font-size: 0.76rem;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.14s ease, box-shadow 0.16s ease;
      }
      .btn-export-csv {
        background: linear-gradient(135deg, #059669, #10b981);
      }
      .btn-export-csv:hover {
        box-shadow: 0 6px 14px rgba(5, 150, 105, 0.28);
        transform: translateY(-1px);
      }
      .btn-export-xls {
        background: linear-gradient(135deg, #0284c7, #0ea5e9);
      }
      .btn-export-xls:hover {
        box-shadow: 0 6px 14px rgba(2, 132, 199, 0.28);
        transform: translateY(-1px);
      }
      .btn-export-pdf {
        background: linear-gradient(135deg, #7c3aed, #ec4899);
      }
      .btn-export-pdf:hover {
        box-shadow: 0 6px 14px rgba(124, 58, 237, 0.3);
        transform: translateY(-1px);
      }
      .pdf-sheet {
        display: grid;
        gap: 0.9rem;
      }
      .pdf-banner {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.75rem;
        padding: 1rem 1.15rem;
        border-radius: 12px;
        color: #ffffff;
        background: linear-gradient(135deg, var(--brand-secondary, #0f766e) 0%, var(--brand-primary, #14a38b) 65%, #0ea5e9 100%);
      }
      .pdf-brand-left {
        display: flex;
        align-items: center;
        gap: 0.75rem;
      }
      .pdf-logo {
        width: 42px;
        height: 42px;
        border-radius: 10px;
        object-fit: contain;
        background: #ffffff;
        padding: 3px;
      }
      .pdf-tag {
        font-size: 0.64rem;
        font-weight: 700;
        letter-spacing: 0.08em;
        color: #c7d2fe;
      }
      .pdf-banner h2 {
        margin: 0.2rem 0 0.15rem;
        font-size: 1.08rem;
      }
      .pdf-banner p {
        margin: 0;
        font-size: 0.74rem;
        color: #e0e7ff;
      }
      .pdf-badge {
        padding: 0.28rem 0.65rem;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.18);
        font-size: 0.68rem;
        font-weight: 700;
      }
      .pdf-kpis {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 0.65rem;
      }
      .pdf-kpi {
        padding: 0.65rem 0.8rem;
        border-radius: 10px;
        color: #ffffff;
        display: flex;
        flex-direction: column;
      }
      .pdf-kpi.indigo { background: linear-gradient(135deg, #4f46e5, #6366f1); }
      .pdf-kpi.teal { background: linear-gradient(135deg, #0d9488, #14b8a6); }
      .pdf-kpi.amber { background: linear-gradient(135deg, #d97706, #f59e0b); }
      .pdf-kpi span { font-size: 0.68rem; opacity: 0.9; }
      .pdf-kpi strong { font-size: 0.96rem; margin-top: 0.15rem; }
      .pdf-table-wrap {
        overflow-x: auto;
        border: 1px solid #e0e7ff;
        border-radius: 10px;
      }
      .pdf-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.72rem;
      }
      .pdf-table th {
        padding: 0.5rem 0.6rem;
        text-align: left;
        background: linear-gradient(90deg, #4338ca, #6366f1);
        color: #ffffff;
        white-space: nowrap;
      }
      .pdf-table td {
        padding: 0.45rem 0.6rem;
        border-bottom: 1px solid #f1f5f9;
        color: #1f2937;
      }
      .pdf-table tbody tr:nth-child(even) {
        background: #f5f7ff;
      }
      .pdf-footer {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: 0.75rem;
        padding-top: 0.5rem;
        border-top: 1px solid #e5e7eb;
        font-size: 0.72rem;
        color: #6b7280;
      }
      .pdf-actions {
        display: flex;
        gap: 0.5rem;
      }
    `,
  ],
})
export class ExportMenuComponent {
  readonly authService = inject(AuthService);
  private readonly themeService = inject(ThemeService);
  private readonly toast = inject(ToastService);

  readonly filename = input<string>('hrms-export');
  readonly rows = input.required<object[]>();

  readonly previewOpen = signal(false);
  readonly generatedAt = new Date().toLocaleString('en-IN');

  readonly headers = computed(() => {
    const list = this.rows();
    return list.length ? Object.keys(list[0]).slice(0, 8) : [];
  });

  readonly previewRows = computed(() => this.rows().slice(0, 12));

  readonly reportTitle = computed(() =>
    this.filename()
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase()),
  );

  formatHeader(key: string): string {
    return key.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ').toUpperCase();
  }

  cellValue(row: object, key: string): string {
    const val = (row as Record<string, unknown>)[key];
    return val === null || val === undefined ? '—' : String(val);
  }

  exportCsv(): void {
    const list = this.rows();
    if (!list.length) {
      this.toast.warning('Nothing to export', 'No rows are currently available.');
      return;
    }
    const headers = Object.keys(list[0]);
    const escapeCell = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const csv = [
      headers.join(','),
      ...list.map((row) =>
        headers.map((h) => escapeCell((row as Record<string, unknown>)[h])).join(','),
      ),
    ].join('\n');

    this.downloadBlob(csv, `${this.filename()}.csv`, 'text/csv;charset=utf-8;');
    this.toast.success('CSV exported', `${this.filename()}.csv downloaded.`);
  }

  exportExcel(): void {
    const list = this.rows();
    if (!list.length) {
      this.toast.warning('Nothing to export', 'No rows are currently available.');
      return;
    }
    const headers = Object.keys(list[0]);
    const headerCells = headers
      .map((h) => `<th style="background:#4338ca;color:#fff;padding:8px;border:1px solid #c7d2fe;">${this.escapeHtml(this.formatHeader(h))}</th>`)
      .join('');
    const bodyRows = list
      .map((row, idx) => {
        const bg = idx % 2 === 1 ? '#f5f7ff' : '#ffffff';
        const cells = headers
          .map((h) => `<td style="padding:6px 8px;border:1px solid #e5e7eb;background:${bg};">${this.escapeHtml(this.cellValue(row, h))}</td>`)
          .join('');
        return `<tr>${cells}</tr>`;
      })
      .join('');
    const html = `<html><head><meta charset="utf-8"></head><body><table><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table></body></html>`;
    this.downloadBlob(html, `${this.filename()}.xls`, 'application/vnd.ms-excel');
    this.toast.success('Excel exported', `${this.filename()}.xls downloaded.`);
  }

  printColoredPdf(): void {
    const list = this.rows();
    const headers = this.headers();
    const popup = window.open('', '_blank', 'width=1024,height=760');
    if (!popup) {
      window.print();
      return;
    }
    const ths = headers.map((h) => `<th>${this.escapeHtml(this.formatHeader(h))}</th>`).join('');
    const trs = list
      .map(
        (r) =>
          `<tr>${headers.map((h) => `<td>${this.escapeHtml(this.cellValue(r, h))}</td>`).join('')}</tr>`,
      )
      .join('');
    const p = this.themeService.primaryColor();
    const s = this.themeService.secondaryColor();
    const logoUrl = this.authService.user()?.logoDataUrl;
    const logoImg = logoUrl
      ? `<img src="${logoUrl}" style="width:42px;height:42px;border-radius:8px;background:#fff;padding:3px;object-fit:contain;" />`
      : '';
    const companyName = this.authService.user()?.tenantName || 'HRMS & PAYROLL SAAS';
    popup.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>${this.escapeHtml(this.reportTitle())}</title>
          <style>
            * { box-sizing: border-box; font-family: 'Segoe UI', Arial, sans-serif; }
            body { margin: 24px; color: #111827; }
            .banner { background: linear-gradient(135deg, ${s}, ${p}, #0ea5e9); color: #fff; padding: 18px 22px; border-radius: 12px; display:flex; justify-content:space-between; align-items:center; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .banner-left { display:flex; align-items:center; gap:12px; }
            .banner h1 { margin: 4px 0; font-size: 20px; }
            .banner p { margin: 0; font-size: 12px; opacity: 0.9; }
            .meta { margin: 14px 0; display:flex; gap:12px; }
            .chip { padding: 10px 14px; border-radius: 10px; color:#fff; font-size:12px; flex:1; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .c1 { background:${p}; } .c2 { background:${s}; } .c3 { background:#d97706; }
            table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 11px; }
            th { background: ${p}; color: #fff; padding: 8px; text-align: left; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            td { padding: 7px 8px; border-bottom: 1px solid #e5e7eb; }
            tr:nth-child(even) td { background: #f8fafc; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          </style>
        </head>
        <body>
          <div class="banner">
            <div class="banner-left">${logoImg}<div><small>${this.escapeHtml(companyName)}</small><h1>${this.escapeHtml(this.reportTitle())}</h1><p>Generated: ${this.escapeHtml(this.generatedAt)}</p></div></div>
            <strong>${list.length} Records</strong>
          </div>
          <div class="meta">
            <div class="chip c1"><strong>Report:</strong> ${this.escapeHtml(this.reportTitle())}</div>
            <div class="chip c2"><strong>Total Rows:</strong> ${list.length}</div>
            <div class="chip c3"><strong>Generated:</strong> ${this.escapeHtml(this.generatedAt)}</div>
          </div>
          <table><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>
          <script>window.onload = () => { window.print(); };</script>
        </body>
      </html>
    `);
    popup.document.close();
    this.previewOpen.set(false);
  }

  private downloadBlob(content: string, fileName: string, mime: string): void {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
