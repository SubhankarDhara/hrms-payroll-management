import { Component, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-file-upload',
  standalone: true,
  template: `
    <div class="upload-box">
      <label class="upload-label">{{ label() }}</label>
      <input type="file" [accept]="accept()" (change)="onFileSelected($event)" />
      @if (fileName()) {
        <div class="file-meta">Selected: <strong>{{ fileName() }}</strong></div>
      }
    </div>
  `,
  styles: [
    `
      .upload-box {
        border: 1px dashed #94a3b8;
        border-radius: 10px;
        padding: 0.85rem;
        background: #f8fafc;
        display: grid;
        gap: 0.45rem;
      }
      .upload-label {
        font-size: 0.82rem;
        font-weight: 600;
        color: #334155;
      }
      .file-meta {
        font-size: 0.8rem;
        color: #0369a1;
      }
    `,
  ],
})
export class FileUploadComponent {
  readonly label = input<string>('Upload Document');
  readonly accept = input<string>('.pdf,.png,.jpg,.jpeg');
  readonly filePicked = output<File>();

  readonly fileName = signal<string>('');

  onFileSelected(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0];
    if (file) {
      this.fileName.set(`${file.name} (${Math.ceil(file.size / 1024)} KB)`);
      this.filePicked.emit(file);
    }
  }
}
