import { Component, ContentChild, TemplateRef, computed, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatusBadgeComponent } from '../components/status-badge.component';

export interface TableColumn<T> {
  key: keyof T & string;
  label: string;
  type?: 'text' | 'currency' | 'date' | 'badge';
  align?: 'left' | 'right';
}

@Component({
  selector: 'app-dynamic-data-table',
  standalone: true,
  imports: [CommonModule, StatusBadgeComponent],
  template: `
    <div class="table-shell">
      @if (searchable() || title()) {
        <div class="table-toolbar">
          @if (title()) {
            <h3 class="table-title">{{ title() }}</h3>
          }
          @if (searchable()) {
            <input
              type="search"
              class="table-search"
              [placeholder]="searchPlaceholder()"
              [value]="query()"
              (input)="onSearch($event)"
            />
          }
        </div>
      }

      <div class="table-scroll">
        <table class="data-table">
          <thead>
            <tr>
              @for (col of columns(); track col.key) {
                <th [class.text-right]="col.align === 'right'" (click)="toggleSort(col.key)">
                  <span>{{ col.label }}</span>
                  @if (sortKey() === col.key) {
                    <span class="sort-indicator">{{ sortDir() === 'asc' ? '▲' : '▼' }}</span>
                  }
                </th>
              }
              @if (actionsTemplate) {
                <th class="text-right">Actions</th>
              }
            </tr>
          </thead>
          <tbody>
            @if (loading()) {
              <tr>
                <td [attr.colspan]="columns().length + (actionsTemplate ? 1 : 0)" class="empty-cell">
                  Loading records...
                </td>
              </tr>
            } @else if (filteredRows().length === 0) {
              <tr>
                <td [attr.colspan]="columns().length + (actionsTemplate ? 1 : 0)" class="empty-cell">
                  {{ emptyMessage() }}
                </td>
              </tr>
            } @else {
              @for (row of filteredRows(); track $index) {
                <tr (click)="rowClick.emit(row)">
                  @for (col of columns(); track col.key) {
                    <td [class.text-right]="col.align === 'right'">
                      @switch (col.type) {
                        @case ('badge') {
                          <app-status-badge [status]="asString(row[col.key])" />
                        }
                        @case ('currency') {
                          {{ formatInr(row[col.key]) }}
                        }
                        @case ('date') {
                          {{ asString(row[col.key]) | slice: 0 : 10 }}
                        }
                        @default {
                          {{ row[col.key] ?? '—' }}
                        }
                      }
                    </td>
                  }
                  @if (actionsTemplate) {
                    <td class="text-right actions-cell" (click)="$event.stopPropagation()">
                      <ng-container *ngTemplateOutlet="actionsTemplate; context: { $implicit: row }" />
                    </td>
                  }
                </tr>
              }
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [
    `
      .table-shell {
        background: #ffffff;
        border: 1px solid #e5e7eb;
        border-radius: 12px;
        overflow: hidden;
        animation: hrmsRiseIn 0.36s cubic-bezier(0.22, 1, 0.36, 1) both;
        box-shadow: 0 2px 10px rgba(17, 24, 39, 0.04);
      }
      .table-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.65rem;
        padding: 0.72rem 1rem;
        border-bottom: 1px solid #e5e7eb;
        background: linear-gradient(180deg, #ffffff 0%, #fafbff 100%);
      }
      .table-title {
        margin: 0;
        font-size: 0.88rem;
        font-weight: 700;
        color: #111827;
      }
      .table-search {
        min-width: 230px;
        height: 34px;
        padding: 0 0.72rem;
        border: 1px solid #d1d5db;
        border-radius: 8px;
        font-size: 0.8rem;
        transition: border-color 0.16s ease, box-shadow 0.16s ease;
      }
      .table-search:hover {
        border-color: var(--brand-primary);
        box-shadow: 0 0 0 3px var(--brand-soft);
      }
      .table-search:focus {
        outline: none;
        border-color: var(--brand-primary);
        box-shadow: 0 0 0 3px var(--brand-ring);
      }
      .table-scroll {
        overflow-x: auto;
      }
      .data-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.78rem;
      }
      .data-table th {
        text-align: left;
        padding: 0.58rem 0.85rem;
        background: var(--brand-soft);
        color: var(--brand-primary-hover);
        font-weight: 700;
        font-size: 0.7rem;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        border-bottom: 1px solid var(--brand-soft-border);
        cursor: pointer;
        user-select: none;
        white-space: nowrap;
      }
      .data-table td {
        padding: 0.56rem 0.85rem;
        border-bottom: 1px solid #f3f4f6;
        color: #1f2937;
        vertical-align: middle;
      }
      .data-table tbody tr {
        transition: background-color 0.15s ease;
        animation: hrmsFadeSlide 0.24s ease both;
      }
      .data-table tbody tr:hover {
        background: var(--brand-soft);
      }
      .text-right {
        text-align: right !important;
      }
      .actions-cell {
        white-space: nowrap;
      }
      .empty-cell {
        text-align: center;
        padding: 2rem 1rem !important;
        color: #64748b;
      }
      .sort-indicator {
        margin-left: 0.35rem;
        font-size: 0.7rem;
      }
    `,
  ],
})
export class DynamicDataTableComponent<T extends object> {
  readonly title = input<string>('');
  readonly rows = input.required<T[]>();
  readonly columns = input.required<TableColumn<T>[]>();
  readonly searchable = input<boolean>(true);
  readonly searchPlaceholder = input<string>('Filter records...');
  readonly emptyMessage = input<string>('No records found.');
  readonly loading = input<boolean>(false);
  readonly rowClick = output<T>();

  @ContentChild('actions') actionsTemplate?: TemplateRef<{ $implicit: T }>;

  readonly query = signal('');
  readonly sortKey = signal<string | null>(null);
  readonly sortDir = signal<'asc' | 'desc'>('asc');

  private readonly inrFmt = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  });

  readonly filteredRows = computed(() => {
    const q = this.query().trim().toLowerCase();
    const list = this.rows();
    const filtered = q
      ? list.filter((row) =>
          this.columns().some((col) =>
            String(row[col.key] ?? '')
              .toLowerCase()
              .includes(q),
          ),
        )
      : [...list];

    const key = this.sortKey();
    if (!key) return filtered;
    const dir = this.sortDir() === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const av = (a as Record<string, unknown>)[key];
      const bv = (b as Record<string, unknown>)[key];
      if (typeof av === 'number' && typeof bv === 'number') {
        return (av - bv) * dir;
      }
      return String(av ?? '').localeCompare(String(bv ?? '')) * dir;
    });
  });

  onSearch(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    this.query.set(inputEl.value);
  }

  toggleSort(key: string): void {
    if (this.sortKey() === key) {
      this.sortDir.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortKey.set(key);
      this.sortDir.set('asc');
    }
  }

  asString(value: unknown): string {
    return value === null || value === undefined ? '' : String(value);
  }

  formatInr(value: unknown): string {
    const num = Number(value);
    return Number.isFinite(num) ? this.inrFmt.format(num) : '₹0';
  }
}
