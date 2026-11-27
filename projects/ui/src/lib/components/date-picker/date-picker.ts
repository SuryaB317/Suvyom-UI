
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  forwardRef,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
} from '@angular/forms';

export type SuvyomDateSelectionMode = 'single' | 'multiple' | 'range';
export type SuvyomDatePickerSize = 'sm' | 'md' | 'lg';
export type SuvyomDatePickerVariant = 'outlined' | 'filled' | 'underlined';
export type SuvyomHourFormat = '12' | '24';
export type SuvyomMonthDisplayFormat = 'short' | 'long' | 'narrow';
export type SuvyomDateValue =
  | Date
  | Date[]
  | [Date | null, Date | null]
  | null;

type TimePart = 'hour' | 'minute' | 'second';

@Component({
  selector: 'suvyom-date-picker',
  standalone: true,
  templateUrl: './date-picker.html',
  styleUrl: './date-picker.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SuvyomDatePicker),
      multi: true,
    },
  ],
  host: {
    '[class.suvyom-date-picker--fluid]': 'fluid()',
  },
})
export class SuvyomDatePicker implements ControlValueAccessor {
  readonly value = model<SuvyomDateValue>(null);

  readonly selectionMode = input<SuvyomDateSelectionMode>('single');
  readonly size = input<SuvyomDatePickerSize>('md');
  readonly variant = input<SuvyomDatePickerVariant>('outlined');

  // Date and time presentation
  readonly dateFormat = input('dd/MM/yyyy');
  readonly monthDisplayFormat = input<SuvyomMonthDisplayFormat>('short');
  readonly showTime = input(false);
  readonly timeOnly = input(false);
  readonly hourFormat = input<SuvyomHourFormat>('24');
  readonly showSeconds = input(false);
  readonly timeStep = input(1);

  // Labels and messages
  readonly label = input('');
  readonly placeholder = input('Select date');
  readonly helperText = input('');
  readonly errorMessage = input('');
  readonly inputId = input(`suvyom-date-picker-${Math.random().toString(36).slice(2, 9)}`);
  readonly name = input('');
  readonly ariaLabel = input<string | undefined>(undefined);
  readonly ariaLabelledBy = input<string | undefined>(undefined);

  // Behaviour and constraints
  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly required = input(false);
  readonly invalid = input(false);
  readonly inline = input(false);
  readonly readonlyInput = input(false);
  readonly fluid = input(false);
  readonly showIcon = input(true);
  readonly showClear = input(true);
  readonly showToday = input(true);
  readonly minDate = input<Date | null>(null);
  readonly maxDate = input<Date | null>(null);
  readonly disabledDates = input<Date[]>([]);
  readonly disabledDays = input<number[]>([]);
  readonly firstDayOfWeek = input(0);
  readonly maxDateCount = input<number | null>(null);
  readonly locale = input('en');

  readonly opened = output<void>();
  readonly closed = output<void>();
  readonly cleared = output<void>();
  readonly dateSelect = output<Date>();

  readonly isOpen = signal(false);
  readonly visibleMonth = signal(this.startOfMonth(new Date()));
  readonly inputText = signal('');
  readonly internalDisabled = signal(false);
  readonly isFocused = signal(false);

  readonly isDisabled = computed(
    () => this.disabled() || this.internalDisabled(),
  );

  readonly isInvalid = computed(
    () => this.invalid() || !!this.errorMessage(),
  );

  readonly monthTitle = computed(() =>
    new Intl.DateTimeFormat(this.locale(), {
      month: this.monthDisplayFormat(),
      year: 'numeric',
    }).format(this.visibleMonth()),
  );

  readonly weekdays = computed(() => {
    const firstDay = this.firstDayOfWeek();
    const formatter = new Intl.DateTimeFormat(this.locale(), {
      weekday: 'short',
    });

    const base = new Date(2023, 0, 1);
    return Array.from({ length: 7 }, (_, index) => {
      const day = new Date(base);
      day.setDate(base.getDate() + ((firstDay + index) % 7));
      return formatter.format(day);
    });
  });

  readonly calendarDays = computed(() => {
    const month = this.visibleMonth();
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const offset = (first.getDay() - this.firstDayOfWeek() + 7) % 7;
    const start = new Date(first);
    start.setDate(first.getDate() - offset);

    return Array.from({ length: 42 }, (_, index) => {
      const day = new Date(start);
      day.setDate(start.getDate() + index);
      return day;
    });
  });

  readonly timeValue = computed(() => {
    const current = this.getPrimaryDate();
    return current ?? new Date();
  });

  private onChange: (value: SuvyomDateValue) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(private readonly host: ElementRef<HTMLElement>) {
    this.inputText.set(this.formatValue(this.value()));
  }

  writeValue(value: SuvyomDateValue): void {
    this.value.set(value);
    this.inputText.set(this.formatValue(value));
    if (value instanceof Date) {
      this.visibleMonth.set(this.startOfMonth(value));
    }
  }

  registerOnChange(fn: (value: SuvyomDateValue) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.internalDisabled.set(disabled);
  }

  open(): void {
    if (this.isDisabled() || this.readonly() || this.isOpen()) return;

    const selected = this.getPrimaryDate();
    this.visibleMonth.set(this.startOfMonth(selected ?? new Date()));
    this.isOpen.set(true);
    this.opened.emit();
  }

  close(): void {
    if (!this.isOpen()) return;

    this.isOpen.set(false);
    this.onTouched();
    this.closed.emit();
  }

  toggle(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  previousMonth(): void {
    const current = this.visibleMonth();
    this.visibleMonth.set(
      new Date(current.getFullYear(), current.getMonth() - 1, 1),
    );
  }

  nextMonth(): void {
    const current = this.visibleMonth();
    this.visibleMonth.set(
      new Date(current.getFullYear(), current.getMonth() + 1, 1),
    );
  }

  selectDate(date: Date): void {
    if (this.isDateDisabled(date)) return;

    const selectedDate = this.copyDate(date);
    const mode = this.selectionMode();
    const current = this.value();

    if (mode === 'single') {
      this.commitValue(selectedDate);
      this.dateSelect.emit(selectedDate);

      if (!this.inline() && !this.showTime()) this.close();
      return;
    }

    if (mode === 'multiple') {
      const selected: any[] = Array.isArray(current)
        ? current.filter((item): item is Date => item instanceof Date)
        : [];

      const index = selected.findIndex((item) =>
        this.isSameDate(item, selectedDate),
      );

      if (index >= 0) {
        selected.splice(index, 1);
      } else {
        const max = this.maxDateCount();
        if (max !== null && selected.length >= max) return;
        selected.push(selectedDate);
      }

      selected.sort((a, b) => a.getTime() - b.getTime());
      this.commitValue(selected);
      this.dateSelect.emit(selectedDate);
      return;
    }

   const range: [Date | null, Date | null] = Array.isArray(current)
  ? (current as [Date | null, Date | null])
  : [null, null];

const start = range[0];
const end = range[1];

if (!start || end) {
  this.commitValue([selectedDate, null]);
  return;
}

const completedRange: [Date, Date] =
  selectedDate < start
    ? [selectedDate, start]
    : [start, selectedDate];

this.commitValue(completedRange);
this.dateSelect.emit(selectedDate);

if (!this.inline()) this.close();

  }

  selectToday(): void {
    this.selectDate(new Date());
  }

  clear(): void {
    if (this.isDisabled() || this.readonly()) return;

    this.commitValue(null);
    this.cleared.emit();
  }

  isDateDisabled(date: Date): boolean {
    const day = this.startOfDay(date);
    const min = this.minDate();
    const max = this.maxDate();

    if (min && day < this.startOfDay(min)) return true;
    if (max && day > this.startOfDay(max)) return true;
    if (this.disabledDays().includes(date.getDay())) return true;

    return this.disabledDates().some((item) =>
      this.isSameDate(item, date),
    );
  }

  isSelected(date: Date): boolean {
    const current = this.value();

    if (current instanceof Date) {
      return this.isSameDate(current, date);
    }

    if (Array.isArray(current)) {
      return current.some(
        (item) => item instanceof Date && this.isSameDate(item, date),
      );
    }

    return false;
  }

  isInRange(date: Date): boolean {
    if (this.selectionMode() !== 'range') return false;

    const current = this.value();
    if (!Array.isArray(current)) return false;

    const [start, end] = current as [Date | null, Date | null];
    if (!start || !end) return false;

    const day = this.startOfDay(date).getTime();
    return day >= this.startOfDay(start).getTime()
      && day <= this.startOfDay(end).getTime();
  }

  isRangeStart(date: Date): boolean {
    const current = this.value();
    return this.selectionMode() === 'range'
      && Array.isArray(current)
      && !!current[0]
      && this.isSameDate(current[0], date);
  }

  isRangeEnd(date: Date): boolean {
    const current = this.value();
    return this.selectionMode() === 'range'
      && Array.isArray(current)
      && !!current[1]
      && this.isSameDate(current[1], date);
  }

  isCurrentMonth(date: Date): boolean {
    const month = this.visibleMonth();
    return date.getMonth() === month.getMonth()
      && date.getFullYear() === month.getFullYear();
  }


updateTime(part: TimePart, rawValue: string): void {
  const parsed = Number.parseInt(rawValue, 10);
  if (!Number.isFinite(parsed)) return;

  const date = this.getPrimaryDate() ?? new Date();
  const updated = new Date(date);

  if (part === 'hour') {
    if (this.hourFormat() === '12') {
      const hour = Math.max(1, Math.min(12, parsed));
      updated.setHours(
        (hour % 12) + (updated.getHours() >= 12 ? 12 : 0),
      );
    } else {
      updated.setHours(Math.max(0, Math.min(23, parsed)));
    }
  } else if (part === 'minute') {
    updated.setMinutes(Math.max(0, Math.min(59, parsed)));
  } else {
    updated.setSeconds(Math.max(0, Math.min(59, parsed)));
  }

  this.commitValue(updated);
}

updateMeridiem(value: string): void {
  const date = this.getPrimaryDate() ?? new Date();
  const updated = new Date(date);
  const hour = updated.getHours();

  if (value === 'AM' && hour >= 12) {
    updated.setHours(hour - 12);
  } else if (value === 'PM' && hour < 12) {
    updated.setHours(hour + 12);
  }

  this.commitValue(updated);
}

  onInput(value: string): void {
    this.inputText.set(value);

    if (this.timeOnly()) {
      const parsedTime = this.parseTime(value);
      if (parsedTime) this.commitValue(parsedTime);
      return;
    }

    const parsed = this.parseDate(value);
    if (parsed) {
      this.commitValue(parsed);
      this.visibleMonth.set(this.startOfMonth(parsed));
    }
  }

  onInputBlur(): void {
    this.isFocused.set(false);
    this.inputText.set(this.formatValue(this.value()));
    this.onTouched();
  }

  onInputFocus(): void {
    this.isFocused.set(true);
    if (!this.readonlyInput()) this.open();
  }

  onInputKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' && !this.isOpen()) {
      event.preventDefault();
      this.open();
    } else if (event.key === 'Escape' && this.isOpen()) {
      event.preventDefault();
      this.close();
    } else if (event.key === 'Enter' && this.isOpen()) {
      event.preventDefault();
      const today = this.getPrimaryDate() ?? new Date();
      this.selectDate(today);
    }
  }

  focus(): void {
    this.host.nativeElement.querySelector('input')?.focus();
  }

formatValue(value: SuvyomDateValue): string {
  if (!value) return '';

  if (value instanceof Date) {
    return this.formatDate(value);
  }

  if (this.selectionMode() === 'multiple') {
    return (value as Date[])
      .filter((item): item is Date => item instanceof Date)
      .map((item) => this.formatDate(item))
      .join(', ');
  }

  if (Array.isArray(value)) {
    const [start, end] = value as [Date | null, Date | null];

    if (!start) return '';
    if (!end) return this.formatDate(start);

    return `${this.formatDate(start)} - ${this.formatDate(end)}`;
  }

  return '';
}

  formatDate(date: Date): string {
    if (this.timeOnly()) return this.formatTime(date);

    const tokens: Record<string, string> = {
      yyyy: String(date.getFullYear()).padStart(4, '0'),
      yy: String(date.getFullYear()).slice(-2),
      MM: String(date.getMonth() + 1).padStart(2, '0'),
      M: String(date.getMonth() + 1),
      dd: String(date.getDate()).padStart(2, '0'),
      d: String(date.getDate()),
      MMM: new Intl.DateTimeFormat(this.locale(), { month: 'short' }).format(date),
      MMMM: new Intl.DateTimeFormat(this.locale(), { month: 'long' }).format(date),
    };

    const dateText = this.dateFormat().replace(
      /yyyy|yy|MMMM|MMM|MM|M|dd|d/g,
      (token) => tokens[token] ?? token,
    );

    return this.showTime()
      ? `${dateText} ${this.formatTime(date)}`
      : dateText;
  }

  private formatTime(date: Date): string {
    const hour = date.getHours();
    const displayHour = this.hourFormat() === '12'
      ? (hour % 12 || 12)
      : hour;

    const time = [
      String(displayHour).padStart(2, '0'),
      String(date.getMinutes()).padStart(2, '0'),
    ];

    if (this.showSeconds()) {
      time.push(String(date.getSeconds()).padStart(2, '0'));
    }

    return this.hourFormat() === '12'
      ? `${time.join(':')} ${hour >= 12 ? 'PM' : 'AM'}`
      : time.join(':');
  }

  private parseDate(value: string): Date | null {
    const trimmed = value.trim();
    if (!trimmed) return null;

    const datePart = this.showTime()
      ? trimmed.split(/\s+/)[0]
      : trimmed;

    const formatTokens = this.dateFormat().match(/yyyy|yy|MMMM|MMM|MM|M|dd|d/g);
    if (!formatTokens) return null;

    const tokenPattern: Record<string, string> = {
      yyyy: '(\\d{4})',
      yy: '(\\d{2})',
      MM: '(\\d{1,2})',
      M: '(\\d{1,2})',
      dd: '(\\d{1,2})',
      d: '(\\d{1,2})',
      MMM: '([\\p{L}.]+)',
      MMMM: '([\\p{L}.]+)',
    };

    let pattern = this.dateFormat();
    for (const token of [...formatTokens].sort((a, b) => b.length - a.length)) {
      pattern = pattern.replace(token, tokenPattern[token]);
    }

    const match = new RegExp(`^${pattern}$`, 'iu').exec(datePart);
    if (!match) return null;

    const parts: Record<string, string> = {};
    formatTokens.forEach((token, index) => {
      parts[token] = match[index + 1];
    });


    const yearValue = parts['yyyy'] ?? parts['yy'];
const monthShort = parts['MMM'];
const monthLong = parts['MMMM'];
const monthNumeric = parts['MM'] ?? parts['M'];
const dayValue = parts['dd'] ?? parts['d'];

if (!yearValue || !monthShort && !monthLong && !monthNumeric || !dayValue) {
  return null;
}

let year = Number(yearValue);

if (parts['yy']) {
  year += year >= 50 ? 1900 : 2000;
}

let month: number;

if (monthShort || monthLong) {
  month = this.parseMonthName(monthShort ?? monthLong ?? '');
} else {
  month = Number(monthNumeric) - 1;
}

const day = Number(dayValue);

if (
  !Number.isInteger(year) ||
  !Number.isInteger(month) ||
  month < 0 ||
  month > 11 ||
  !Number.isInteger(day) ||
  day < 1 ||
  day > 31
) {
  return null;
}

    const date = new Date(year, month, day);
    if (
      date.getFullYear() !== year
      || date.getMonth() !== month
      || date.getDate() !== day
    ) {
      return null;
    }

    if (this.showTime()) {
      const timePart = trimmed.slice(datePart.length).trim();
      const parsedTime = this.parseTime(timePart);
      if (parsedTime) {
        date.setHours(
          parsedTime.getHours(),
          parsedTime.getMinutes(),
          parsedTime.getSeconds(),
        );
      }
    }

    return date;
  }

  private parseMonthName(value: string): number {
    const normalized = value.toLocaleLowerCase(this.locale()).replace(/\.$/, '');

    for (let month = 0; month < 12; month++) {
      const date = new Date(2020, month, 1);
      const names = [
        new Intl.DateTimeFormat(this.locale(), { month: 'short' }).format(date),
        new Intl.DateTimeFormat(this.locale(), { month: 'long' }).format(date),
      ];

      if (names.some((name) =>
        name.toLocaleLowerCase(this.locale()).replace(/\.$/, '') === normalized,
      )) {
        return month;
      }
    }

    return -1;
  }

  private parseTime(value: string): Date | null {
    const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i.exec(value.trim());
    if (!match) return null;

    let hour = Number(match[1]);
    const minute = Number(match[2]);
    const second = Number(match[3] ?? 0);
    const meridiem = match[4]?.toUpperCase();

    if (minute > 59 || second > 59 || hour > (meridiem ? 12 : 23)) return null;

    if (meridiem) {
      if (hour < 1 || hour > 12) return null;
      hour = (hour % 12) + (meridiem === 'PM' ? 12 : 0);
    }

    const date = this.getPrimaryDate() ?? new Date();
    date.setHours(hour, minute, second, 0);
    return date;
  }

  private getPrimaryDate(): Date | null {
    const current = this.value();

    if (current instanceof Date) return current;
    if (Array.isArray(current)) {
      if (this.selectionMode() === 'range') {
        return current[0] instanceof Date ? current[0] : null;
      }
      return current.find((item): item is Date => item instanceof Date) ?? null;
    }

    return null;
  }

  private commitValue(value: SuvyomDateValue): void {
    this.value.set(value);
    this.inputText.set(this.formatValue(value));
    this.onChange(value);
  }

  private startOfMonth(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), 1);
  }

  private startOfDay(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  private copyDate(date: Date): Date {
    return new Date(date);
  }

  private isSameDate(first: Date, second: Date): boolean {
    return first.getFullYear() === second.getFullYear()
      && first.getMonth() === second.getMonth()
      && first.getDate() === second.getDate();
  }

  @HostListener('document:pointerdown', ['$event'])
  onDocumentPointerDown(event: PointerEvent): void {
    if (
      this.isOpen()
      && !this.host.nativeElement.contains(event.target as Node)
    ) {
      this.close();
    }
  }
}
