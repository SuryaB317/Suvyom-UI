import { SuvyomFormField } from './../../../ui/src/lib/components/form-field/form-field';
import { SuvyomColorPicker } from './../../../ui/src/lib/components/color-picker/color-picker';
import { SuvyomFileUpload } from './../../../ui/src/lib/components/file-upload/file-upload';
import { SuvyomInputNumber } from './../../../ui/src/lib/components/input-number/input-number';
import { SuvyomAutocomplete, SuvyomAutocompleteOption } from './../../../ui/src/lib/components/autocomplete/autocomplete';
import { SuvyomMultiSelect, SuvyomMultiSelectOption } from './../../../ui/src/lib/components/multi-select/multi-select';
import { SuvyomToggleButton } from './../../../ui/src/lib/components/toggle-button/toggle-button';
import { SuvyomToggleSwitch } from './../../../ui/src/lib/components/toggle-switch/toggle-switch';
import { SuvyomTextarea } from './../../../ui/src/lib/components/textarea/textarea';
import { SuvyomInputTags } from './../../../ui/src/lib/components/input-tags/input-tags';
import { SuvyomInputOtp } from './../../../ui/src/lib/components/input-otp/input-otp';
import { SuvyomSelect, SuvyomSelectOption,   } from './../../../ui/src/lib/components/select/select';
import { SuvyomRadioGroup,  } from './../../../ui/src/lib/components/radio/radio-group';
import type {  SuvyomRadioOption } from './../../../ui/src/lib/components/radio/radio-group';
import { SuvyomDatePicker } from './../../../ui/src/lib/components/date-picker/date-picker';
import { SuvyomCheckbox } from './../../../ui/src/lib/components/checkbox/checkbox';

import { SuvyomCascadeSelect } from './../../../ui/src/lib/components/cascade-select/cascade-select';
import { SuvyomAccordionItem } from './../../../ui/src/lib/components/accordion/accordion-item';
import { SuvyomInput, SuvyomFloatLabel } from './../../../ui/src/lib/components/input/input';
import { SuvyomIcon } from './../../../ui/src/lib/components/icons/icons';
import { SuvyomButton } from './../../../ui/src/lib/components/button/button';
import { Component, input, signal } from '@angular/core';
import { SuvyomAccordion } from '../../../ui/src/lib/components/accordion/accordion';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';

@Component({
  imports: [SuvyomButton, SuvyomIcon, SuvyomInput, SuvyomAccordion, SuvyomCascadeSelect, SuvyomDatePicker, SuvyomAccordionItem, SuvyomCheckbox, FormsModule,
    ReactiveFormsModule,
    FormField, SuvyomRadioGroup, SuvyomSelect, SuvyomInputOtp, SuvyomInputTags, SuvyomTextarea, SuvyomToggleSwitch, SuvyomToggleButton,
  SuvyomInputNumber, SuvyomAutocomplete, SuvyomMultiSelect,SuvyomColorPicker, SuvyomFileUpload, SuvyomFormField,],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('playground');
  readonly disabled = input(false);
readonly loading = input(false);

readonly locationOptions = [
  {
    name: 'India',
    code: 'IN',
    children: [
      {
        name: 'Tamil Nadu',
        code: 'TN',
        children: [
          { name: 'Chennai', code: 'CHN' },
          { name: 'Coimbatore', code: 'CBE' },
          { name: 'Madurai', code: 'MDU' },
        ],
      },
      {
        name: 'Karnataka',
        code: 'KA',
        children: [
          { name: 'Bengaluru', code: 'BLR' },
          { name: 'Mysuru', code: 'MYS' },
        ],
      },
    ],
  },
  {
    name: 'United States',
    code: 'US',
    children: [
      {
        name: 'California',
        code: 'CA',
        children: [
          { name: 'Los Angeles', code: 'LA' },
          { name: 'San Francisco', code: 'SF' },
        ],
      },
    ],
  },
];
// Basic checkbox examples
termsAccepted = false;
newsletterEnabled = true;
marketingEnabled = false;

// Checkbox sizes and variants
compactOption = true;
standardOption = false;
largeOption = true;

// Indeterminate checkbox
selectAll = false;
selectedItems = ['item-1'];

readonly checkboxItems = [
  { label: 'First item', value: 'item-1' },
  { label: 'Second item', value: 'item-2' },
  { label: 'Third item', value: 'item-3' },
];

get isPartiallySelected(): boolean {
  return (
    this.selectedItems.length > 0 &&
    this.selectedItems.length < this.checkboxItems.length
  );
}

toggleSelectAll(checked: boolean): void {
  this.selectedItems = checked
    ? this.checkboxItems.map((item) => item.value)
    : [];

  this.selectAll = checked;
}

toggleItem(value: string, checked: boolean): void {
  this.selectedItems = checked
    ? [...this.selectedItems, value]
    : this.selectedItems.filter((item) => item !== value);

  this.selectAll =
    this.selectedItems.length === this.checkboxItems.length;
}

// Template-driven form
templateCheckbox = false;

// Reactive form
reactiveCheckbox = new FormControl(false);

// Signal Forms
signalCheckboxModel = signal({
  acceptTerms: false,
});

signalCheckboxForm = form(this.signalCheckboxModel, (path) => {
  required(path.acceptTerms);
});



selectedDate: Date | null = null;
selectedDateUs: Date | null = null;
selectedDateShort: Date | null = null;
selectedDateTime: Date | null = null;
selectedTime: Date | null = null;



radioOptions: SuvyomRadioOption[] = [
  {
    label: 'Personal',
    value: 'personal',
    description: 'For individual use and personal projects.',
  },
  {
    label: 'Business',
    value: 'business',
    description: 'For teams and professional workflows.',
  },
  {
    label: 'Enterprise',
    value: 'enterprise',
    description: 'For larger organizations.',
  },
];

selectedPlan = 'personal';
selectedLayout = 'monthly';
selectedCard = 'standard';

planOptions: SuvyomRadioOption[] = [
  { label: 'Monthly', value: 'monthly', description: 'Billed every month.' },
  { label: 'Yearly', value: 'yearly', description: 'Billed once a year.' },
];

cardOptions: SuvyomRadioOption[] = [
  { label: 'Standard', value: 'standard', description: 'Essential features.' },
  { label: 'Premium', value: 'premium', description: 'Advanced features.' },
  { label: 'Enterprise', value: 'enterprise', description: 'Custom solutions.', disabled: true },
];
selectOptions: SuvyomSelectOption[] = [
  { label: 'India', value: 'IN', description: 'India', group: 'Asia' },
  { label: 'Japan', value: 'JP', description: 'Japan', group: 'Asia' },
  { label: 'Singapore', value: 'SG', description: 'Singapore', group: 'Asia' },
  { label: 'Germany', value: 'DE', description: 'Germany', group: 'Europe' },
  { label: 'France', value: 'FR', description: 'France', group: 'Europe' },
  { label: 'United Kingdom', value: 'UK', description: 'United Kingdom', group: 'Europe' },
  { label: 'Unavailable option', value: 'NA', disabled: true },
];

selectedCountry = 'IN';
selectedCountries: string[] = ['IN', 'JP'];
selectedSearchCountry: string | number | null = null;
selectedVariant: string | number | null = null;




otpValue = '';
otpNumericValue = '';
otpMaskedValue = '';

tagValues = ['Angular', 'TypeScript'];
tagValuesLimited = ['Design', 'Components'];
tagValuesReadonly = ['Reusable', 'Standalone'];


textareaValue = '';
textareaMessage = 'This is a sample message for the textarea component.';
textareaDescription = '';
textareaLimited = 'A character-limited example.';
noOfRows = 3;


toggleButtonValue = false;
toggleButtonBold = true;
toggleButtonItalic = false;

toggleSwitchValue = true;
toggleNotifications = false;
toggleDarkMode = true;



// Input Number
quantity = 2;
price = 1499.5;
percentage = 25;
currencyAmount = 2500;

// Autocomplete
autocompleteOptions: SuvyomAutocompleteOption[] = [
  { label: 'India', value: 'IN', description: 'South Asia' },
  { label: 'Japan', value: 'JP', description: 'East Asia' },
  { label: 'Singapore', value: 'SG', description: 'Southeast Asia' },
  { label: 'Germany', value: 'DE', description: 'Central Europe' },
  { label: 'France', value: 'FR', description: 'Western Europe' },
  { label: 'United Kingdom', value: 'UK', description: 'Northern Europe' },
  { label: 'Australia', value: 'AU', description: 'Oceania' },
  { label: 'Unavailable option', value: 'NA', disabled: true },
];


multiSelectedCountry: string | number | null = null;

// MultiSelect
multiSelectOptions: SuvyomMultiSelectOption[] = [
  { label: 'Angular', value: 'angular', group: 'Frontend' },
  { label: 'React', value: 'react', group: 'Frontend' },
  { label: 'Vue', value: 'vue', group: 'Frontend' },
  { label: 'Node.js', value: 'node', group: 'Backend' },
  { label: 'Express', value: 'express', group: 'Backend' },
  { label: 'NestJS', value: 'nestjs', group: 'Backend' },
  { label: 'PostgreSQL', value: 'postgres', group: 'Database' },
  { label: 'MongoDB', value: 'mongo', group: 'Database' },
];

selectedTechnologies: Array<string | number> = ['angular', 'node'];

selectedColor = '#6366f1';

selectedColorRgb = '#6366f1';

selectedFiles: File[] = [];

singleFile: File | null = null;

presetColors = [
  '#6366f1',
  '#8b5cf6',
  '#ec4899',
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#14b8a6',
  '#0ea5e9',
  '#64748b',
];

onFilesRejected(event: { file: File; reason: string }): void {
  console.warn('File rejected:', event.file.name, event.reason);
}

onFilesChanged(files: File | File[] | null): void {
  console.log('Selected files:', files);
}

}
