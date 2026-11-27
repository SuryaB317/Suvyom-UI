import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy, Component, computed, forwardRef, input, output, signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { SuvyomIcon } from '../icons/icons';


export type SuvyomFileValue = File | File[] | null;

@Component({
  selector: 'suvyom-file-upload',
  standalone: true,
  imports: [CommonModule, SuvyomIcon],
  templateUrl: './file-upload.html',
  styleUrl: './file-upload.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => SuvyomFileUpload),
    multi: true,
  }],
})
export class SuvyomFileUpload implements ControlValueAccessor {
  readonly label = input('Upload files');
  readonly inputId = input(`suvyom-file-upload-${++fileUploadId}`);
  readonly name = input('');
  readonly accept = input('');
  readonly multiple = input(false);
  readonly disabled = input(false);
  readonly required = input(false);
  readonly maxFiles = input(10);
  readonly maxFileSize = input(10 * 1024 * 1024);
  readonly helperText = input('Choose files or drag them here.');
  readonly errorMessage = input('');
  readonly browseLabel = input('Browse files');
  readonly valueChange = output<SuvyomFileValue>();
  readonly filesRejected = output<{ file: File; reason: string }>();

  readonly files = signal<File[]>([]);
  readonly isDisabled = signal(false);
  readonly dragging = signal(false);
  readonly internalError = signal('');
  readonly effectiveDisabled = computed(() => this.disabled() || this.isDisabled());
  readonly displayedError = computed(() => this.errorMessage() || this.internalError());

  private onChange: (value: SuvyomFileValue) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: SuvyomFileValue): void {
    this.files.set(value ? (Array.isArray(value) ? value : [value]) : []);
    this.internalError.set('');
  }
  registerOnChange(fn: (value: SuvyomFileValue) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(disabled: boolean): void { this.isDisabled.set(disabled); }

  openPicker(inputElement: HTMLInputElement): void {
    if (!this.effectiveDisabled()) inputElement.click();
  }

  onInputChange(event: Event): void {
    const element = event.target as HTMLInputElement;
    this.addFiles(element.files ? Array.from(element.files) : []);
    element.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (!this.effectiveDisabled()) this.dragging.set(true);
  }
  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
  }
  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    if (!this.effectiveDisabled()) this.addFiles(Array.from(event.dataTransfer?.files ?? []));
  }

  removeFile(index: number): void {
    if (this.effectiveDisabled()) return;
    const next = this.files().filter((_, i) => i !== index);
    this.updateValue(next);
  }

  markTouched(): void { this.onTouched(); }

  fileSize(file: File): string {
    if (file.size < 1024) return `${file.size} B`;
    if (file.size < 1024 * 1024) return `${(file.size / 1024).toFixed(1)} KB`;
    return `${(file.size / (1024 * 1024)).toFixed(1)} MB`;
  }

  trackFile(index: number, file: File): string { return `${file.name}-${file.size}-${file.lastModified}-${index}`; }

  private addFiles(incoming: File[]): void {
    this.internalError.set('');
    const accepted: File[] = [];
    for (const file of incoming) {
      let reason = '';
      if (this.accept() && !this.matchesAccept(file, this.accept())) reason = 'File type is not accepted';
      else if (file.size > this.maxFileSize()) reason = `File exceeds ${this.fileSizeLimit()}`;
      else if (!this.multiple() && (accepted.length > 0 || this.files().length > 0)) reason = 'Only one file is allowed';
      else if (this.files().length + accepted.length >= this.maxFiles()) reason = `Maximum ${this.maxFiles()} files allowed`;
      if (reason) this.filesRejected.emit({ file, reason });
      else accepted.push(file);
    }
    if (!accepted.length && incoming.length) {
      this.internalError.set('No files were added. Check the file type, size and file limit.');
      return;
    }
    this.updateValue(this.multiple() ? [...this.files(), ...accepted] : accepted.slice(0, 1));
  }

  private updateValue(next: File[]): void {
    this.files.set(next);
    const value: SuvyomFileValue = this.multiple() ? next : (next[0] ?? null);
    this.onChange(value);
    this.valueChange.emit(value);
    this.onTouched();
  }

  private matchesAccept(file: File, accept: string): boolean {
    return accept.split(',').map((item) => item.trim().toLowerCase()).filter(Boolean).some((rule) => {
      if (rule.startsWith('.')) return file.name.toLowerCase().endsWith(rule);
      if (rule.endsWith('/*')) return file.type.startsWith(rule.slice(0, -1));
      return file.type.toLowerCase() === rule;
    });
  }

  private fileSizeLimit(): string {
    const size = this.maxFileSize();
    return size >= 1024 * 1024 ? `${(size / (1024 * 1024)).toFixed(0)} MB` : `${Math.round(size / 1024)} KB`;
  }
}

let fileUploadId = 0;
