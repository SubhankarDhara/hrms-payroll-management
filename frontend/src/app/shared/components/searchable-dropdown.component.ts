import { Component, computed, input, output, signal } from '@angular/core';

export interface DropdownOption {
  label: string;
  value: string;
}

@Component({
  selector: 'app-searchable-dropdown',
  standalone: true,
  template: `
    <div class="dropdown-wrap">
      @if (label()) {
        <label class="dropdown-label">{{ label() }}</label>
      }
      <input
        type="text"
        class="dropdown-input"
        [placeholder]="placeholder()"
        [value]="searchText()"
        (focus)="open.set(true)"
        (input)="onInput($event)"
      />
      @if (open()) {
        <div class="dropdown-menu">
          @for (opt of filtered(); track opt.value) {
            <button type="button" class="dropdown-item" (click)="selectOption(opt)">
              {{ opt.label }}
            </button>
          } @empty {
            <div class="dropdown-empty">No matching options</div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .dropdown-wrap {
        position: relative;
      }
      .dropdown-label {
        display: block;
        font-size: 0.8rem;
        font-weight: 600;
        color: #334155;
        margin-bottom: 0.35rem;
      }
      .dropdown-input {
        width: 100%;
        padding: 0.52rem 0.75rem;
        border: 1px solid #cbd5e1;
        border-radius: 8px;
        font-size: 0.88rem;
      }
      .dropdown-menu {
        position: absolute;
        left: 0;
        right: 0;
        top: calc(100% + 4px);
        background: #ffffff;
        border: 1px solid #cbd5e1;
        border-radius: 10px;
        max-height: 200px;
        overflow-y: auto;
        z-index: 40;
        box-shadow: 0 10px 24px rgba(15, 23, 42, 0.12);
      }
      .dropdown-item {
        width: 100%;
        text-align: left;
        border: none;
        background: transparent;
        padding: 0.55rem 0.8rem;
        font-size: 0.86rem;
        cursor: pointer;
      }
      .dropdown-item:hover {
        background: #f1f5f9;
      }
      .dropdown-empty {
        padding: 0.65rem 0.8rem;
        font-size: 0.82rem;
        color: #64748b;
      }
    `,
  ],
})
export class SearchableDropdownComponent {
  readonly label = input<string>('');
  readonly placeholder = input<string>('Search...');
  readonly options = input.required<DropdownOption[]>();
  readonly selected = output<DropdownOption>();

  readonly open = signal(false);
  readonly searchText = signal('');

  readonly filtered = computed(() => {
    const q = this.searchText().trim().toLowerCase();
    return this.options().filter((o) => o.label.toLowerCase().includes(q));
  });

  onInput(event: Event): void {
    this.searchText.set((event.target as HTMLInputElement).value);
    this.open.set(true);
  }

  selectOption(opt: DropdownOption): void {
    this.searchText.set(opt.label);
    this.open.set(false);
    this.selected.emit(opt);
  }
}
