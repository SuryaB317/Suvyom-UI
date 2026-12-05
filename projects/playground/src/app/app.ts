import { SuvyomSkeleton } from './../../../ui/src/lib/components/skeleton/skeleton';
import { SuvyomCompare, SuvyomCompareItem, SuvyomCompareHandle, SuvyomCompareIndicator } from './../../../ui/src/lib/components/compare/compare';
import { SuvyomGalleryItem, SuvyomGallery } from './../../../ui/src/lib/components/gallery/gallery';
import { SuvyomCarouselItem, SuvyomCarousel } from './../../../ui/src/lib/components/carousel/carousel';
import { SuvyomToast, SuvyomToastService } from './../../../ui/src/lib/components/toast/toast';
import { SuvyomMessage, SuvyomMessageSeverity } from './../../../ui/src/lib/components/message/message';
import { SuvyomMegaMenuSection, SuvyomMegaMenu } from './../../../ui/src/lib/components/mega-menu/mega-menu';
import { SuvyomDockItem, SuvyomDock } from './../../../ui/src/lib/components/dock/dock';
import { SuvyomCommand, SuvyomCommandMenu } from './../../../ui/src/lib/components/command-menu/command-menu';
import { SuvyomContextMenu } from './../../../ui/src/lib/components/context-menu/context-menu';
import { SuvyomMenubar } from './../../../ui/src/lib/components/menubar/menubar';
import { SuvyomMenu, SuvyomMenuItem } from './../../../ui/src/lib/components/menu/menu';
import { SuvyomBreadcrumb } from './../../../ui/src/lib/components/breadcrumb/breadcrumb';
import { SuvyomTooltip } from './../../../ui/src/lib/components/tooltip/tooltip';
import { SuvyomPopover } from './../../../ui/src/lib/components/popover/popover';
import { SuvyomConfirmPopup } from './../../../ui/src/lib/components/confirm-popup/confirm-popup';
import { SuvyomDialog } from './../../../ui/src/lib/components/dialog/dialog';
import { SuvyomConfirmDialog } from './../../../ui/src/lib/components/confirm-dialog/confirm-dialog';
import { SuvyomDrawer } from './../../../ui/src/lib/components/drawer/drawer';
import { SuvyomStep, SuvyomStepper } from './../../../ui/src/lib/components/stepper/stepper';
import { SuvyomTab, SuvyomTabs } from './../../../ui/src/lib/components/tabs/tabs';
import { SuvyomSplitter } from './../../../ui/src/lib/components/splitter/splitter';
import { SuvyomPanel } from './../../../ui/src/lib/components/panel/panel';
import { SuvyomFieldset } from './../../../ui/src/lib/components/fieldset/fieldset';
import { SuvyomDivider } from './../../../ui/src/lib/components/divider/divider';

import { SuvyomCard } from './../../../ui/src/lib/components/card/card';
import {  SuvyomSpeedDial, SuvyomSpeedDialItem } from './../../../ui/src/lib/components/speed-dial/speed-dial';
import { SuvyomTimeline, SuvyomTimelineAlign, SuvyomTimelineItem } from './../../../ui/src/lib/components/timeline/timeline';
import { SuvyomTreeTable, SuvyomTreeTableColumn, SuvyomTreeTableNode } from './../../../ui/src/lib/components/tree-table/tree-table';
import { SuvyomTree } from './../../../ui/src/lib/components/tree/tree';
import { SuvyomTable } from './../../../ui/src/lib/components/table/table';
import { SuvyomPickList, SuvyomPickListMoveEvent } from './../../../ui/src/lib/components/pick-list/pick-list';
import { SuvyomPageEvent, SuvyomPaginator } from './../../../ui/src/lib/components/paginator/paginator';
import { SuvyomOrganizationChart, SuvyomOrganizationChartNode } from './../../../ui/src/lib/components/organization-chart/organization-chart';
import { SuvyomOrderList, SuvyomOrderListReorderEvent } from './../../../ui/src/lib/components/order-list/order-list';
import { SuvyomDataViewItem } from './../../../ui/src/lib/components/data-view/data-view-item.directive';
import { SuvyomDataViewHeader } from './../../../ui/src/lib/components/data-view/data-view-header.directive';
import { SuvyomDataViewFooter } from './../../../ui/src/lib/components/data-view/data-view-footer.directive';
import { SuvyomDataViewEmpty } from './../../../ui/src/lib/components/data-view/data-view-empty.directive';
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
import { Component, inject, input, signal } from '@angular/core';
import { SuvyomAccordion } from '../../../ui/src/lib/components/accordion/accordion';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import { SuvyomDataView } from '../../../ui/src/lib/components/data-view/data-view';
import { CommonModule } from '@angular/common';

interface Products {
  id: number;
  name: string;
  category: string;
  price: number;
  quantity: number;
  status: string;
}

@Component({
  imports: [SuvyomButton, SuvyomIcon, SuvyomInput, SuvyomAccordion, SuvyomCascadeSelect, SuvyomDatePicker, SuvyomAccordionItem, SuvyomCheckbox, FormsModule,
    ReactiveFormsModule, CommonModule, FormField, SuvyomRadioGroup, SuvyomSelect, SuvyomInputOtp, SuvyomInputTags, SuvyomTextarea, SuvyomToggleSwitch, SuvyomToggleButton,
    SuvyomInputNumber, SuvyomAutocomplete, SuvyomMultiSelect, SuvyomColorPicker, SuvyomFileUpload, SuvyomFormField,
    SuvyomDataViewItem, SuvyomDataViewHeader, SuvyomDataViewFooter, SuvyomDataViewEmpty, SuvyomPaginator, SuvyomPickList,
    SuvyomDataView, SuvyomOrderList, SuvyomOrganizationChart, SuvyomTable, SuvyomTree, SuvyomTreeTable, SuvyomTimeline, SuvyomSpeedDial,
    SuvyomCard, SuvyomDivider, SuvyomFieldset, SuvyomPanel, SuvyomSplitter, SuvyomTabs, SuvyomTab,
    SuvyomStep, SuvyomStepper, SuvyomDrawer, SuvyomConfirmDialog, SuvyomDialog, SuvyomConfirmPopup, SuvyomPopover, SuvyomTooltip, SuvyomBreadcrumb,
    SuvyomMenu, SuvyomMenubar, SuvyomContextMenu, SuvyomCommandMenu, SuvyomDock, SuvyomMegaMenu,SuvyomSkeleton, SuvyomMessage, SuvyomToast, SuvyomCarousel, SuvyomGallery, SuvyomCompare, SuvyomCompareItem, SuvyomCompareHandle, SuvyomCompareIndicator],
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



products = [
  {
    name: 'Laptop',
    description: 'High performance laptop',
    price: 75000,
  },
  {
    name: 'Keyboard',
    description: 'Mechanical keyboard',
    price: 4500,
  },
  {
    name: 'Monitor',
    description: '27 inch monitor',
    price: 18000,
  },
];

layout: 'list' | 'grid' = 'grid';

first = 0;
rows = 10;

sortOptions = [
  { label: 'Name', field: 'name', order: 1 as const },
  { label: 'Price: Low to High', field: 'price', order: 1 as const },
  { label: 'Price: High to Low', field: 'price', order: -1 as const },
];

orderItems = [
  'Angular',
  'React',
  'Vue',
  'Svelte',
  'Solid'
];

orderProducts = [
  'Laptop',
  'Mobile',
  'Keyboard',
  'Mouse',
  'Monitor'
];

selectedOrderItems: string[] = [];
selectedProducts: string[] = [];

onOrderChange(event: SuvyomOrderListReorderEvent): void {
  console.log('Reordered:', event.value);
  console.log('Previous positions:', event.from);
  console.log('New positions:', event.to);
}


organization: SuvyomOrganizationChartNode[] = [
  {
    key: 'ceo',
    label: 'CEO',
    data: { role: 'Chief Executive Officer' },
    children: [
      {
        key: 'cto',
        label: 'CTO',
        data: { role: 'Technology' },
        children: [
          {
            key: 'frontend',
            label: 'Frontend Team',
            data: { role: 'Engineering' }
          },
          {
            key: 'backend',
            label: 'Backend Team',
            data: { role: 'Engineering' }
          }
        ]
      },
      {
        key: 'cfo',
        label: 'CFO',
        data: { role: 'Finance' },
        children: [
          {
            key: 'accounting',
            label: 'Accounting',
            data: { role: 'Finance Team' }
          },
          {
            key: 'payroll',
            label: 'Payroll',
            data: { role: 'Finance Team' }
          }
        ]
      },
      {
        key: 'coo',
        label: 'COO',
        data: { role: 'Operations' },
        children: [
          {
            key: 'hr',
            label: 'Human Resources',
            data: { role: 'HR Team' }
          }
        ]
      }
    ]
  }
];

selectedNodes: SuvyomOrganizationChartNode[] = [];

onNodeSelected(node: SuvyomOrganizationChartNode): void {
  console.log('Selected:', node);
}

onNodeExpanded(node: SuvyomOrganizationChartNode): void {
  console.log('Expanded:', node);
}

onNodeCollapsed(node: SuvyomOrganizationChartNode): void {
  console.log('Collapsed:', node);
}


firstLarge = 0;
rowsLarge = 10;

firstSimple = 0;
rowsSimple = 10;

onPageChange(event: SuvyomPageEvent): void {
  console.log('First record index:', event.first);
  console.log('Rows per page:', event.rows);
  console.log('Current page:', event.page);
  console.log('Total pages:', event.pageCount);
}

  availableFrameworks = [
    'Angular',
    'React',
    'Vue',
    'Svelte',
    'Solid',
    'Next.js',
    'Nuxt'
  ];

  selectedFrameworks = [
    'TypeScript'
  ];

  availableProducts = [
    { name: 'Laptop', category: 'Electronics' },
    { name: 'Keyboard', category: 'Accessories' },
    { name: 'Monitor', category: 'Electronics' },
    { name: 'Mouse', category: 'Accessories' }
  ];

  selectedProductss = [
    { name: 'Headphones', category: 'Audio' }
  ];

  onFrameworkMove(event: SuvyomPickListMoveEvent): void {
    console.log('Items moved:', event);
  }







  readonly tableColumns = [
    { field: 'id', header: 'ID', sortable: true, filterable: true },
    { field: 'name', header: 'Product', sortable: true, filterable: true },
    { field: 'category', header: 'Category', sortable: true, filterable: true },
    { field: 'price', header: 'Price', sortable: true, filterable: true },
    { field: 'quantity', header: 'Quantity', sortable: true, filterable: true },
    { field: 'status', header: 'Status', sortable: true, filterable: true }
  ];

  productsTab: Products[] = [
    { id: 1, name: 'Laptop', category: 'Electronics', price: 75000, quantity: 12, status: 'Available' },
    { id: 2, name: 'Wireless Mouse', category: 'Accessories', price: 1200, quantity: 45, status: 'Available' },
    { id: 3, name: 'Mechanical Keyboard', category: 'Accessories', price: 4500, quantity: 8, status: 'Low Stock' },
    { id: 4, name: 'Monitor', category: 'Electronics', price: 18000, quantity: 15, status: 'Available' },
    { id: 5, name: 'USB Hub', category: 'Accessories', price: 900, quantity: 0, status: 'Out of Stock' },
    { id: 6, name: 'Webcam', category: 'Electronics', price: 3200, quantity: 22, status: 'Available' },
    { id: 7, name: 'Headphones', category: 'Audio', price: 2800, quantity: 5, status: 'Low Stock' },
    { id: 8, name: 'Microphone', category: 'Audio', price: 5500, quantity: 10, status: 'Available' },
    { id: 9, name: 'Laptop Stand', category: 'Accessories', price: 1500, quantity: 18, status: 'Available' },
    { id: 10, name: 'External SSD', category: 'Storage', price: 8500, quantity: 7, status: 'Low Stock' },
    { id: 11, name: 'Graphics Tablet', category: 'Electronics', price: 12000, quantity: 4, status: 'Low Stock' },
    { id: 12, name: 'USB Cable', category: 'Accessories', price: 350, quantity: 60, status: 'Available' }
  ];

  selectedProductstable: Products[] = [];

  onRowSelect(event: unknown): void {
    console.log('Row selected:', event);
  }

  onRowUnselect(event: unknown): void {
    console.log('Row unselected:', event);
  }

  onSelectionChange(selection: Products[]): void {
    this.selectedProductstable = selection;
    console.log('Selection changed:', selection);
  }

  onTableSort(event: unknown): void {
    console.log('Table sorted:', event);
  }

  onTableFilter(event: unknown): void {
    console.log('Table filtered:', event);
  }

  onTablePage(event: unknown): void {
    console.log('Page changed:', event);
  }


readonly treeNodes: any[] = [
  {
    key: 'documents',
    label: 'Documents',
    icon: 'folder',
    children: [
      {
        key: 'projects',
        label: 'Projects',
        icon: 'folder',
        children: [
          {
            key: 'project-a',
            label: 'Project A',
            icon: 'file-text',
          },
          {
            key: 'project-b',
            label: 'Project B',
            icon: 'file-text',
          },
        ],
      },
      {
        key: 'reports',
        label: 'Reports',
        icon: 'folder',
        children: [
          {
            key: 'annual-report',
            label: 'Annual Report',
            icon: 'file-text',
          },
          {
            key: 'monthly-report',
            label: 'Monthly Report',
            icon: 'file-text',
          },
        ],
      },
    ],
  },
  {
    key: 'images',
    label: 'Images',
    icon: 'folder',
    children: [
      {
        key: 'image-1',
        label: 'Image 1',
        icon: 'image',
      },
      {
        key: 'image-2',
        label: 'Image 2',
        icon: 'image',
      },
    ],
  },
  {
    key: 'settings',
    label: 'Settings',
    icon: 'settings',
    disabled: true,
  },
];

selectedTreeNodes: any[] = [];

readonly treeExpandedKeys: Record<string, boolean> = {
  documents: true,
};


treeTableColumns: SuvyomTreeTableColumn [] = [
  { field: 'name', header: 'Name', sortable: true, minWidth: '240px' },
  { field: 'size', header: 'Size', sortable: true },
  { field: 'type', header: 'Type', sortable: true },
  { field: 'modified', header: 'Last Modified', sortable: true }
];

treeTableData: SuvyomTreeTableNode[] = [
  {
    key: 'documents',
    data: {
      name: 'Documents',
      size: '—',
      type: 'Folder',
      modified: 'Nov 20, 2026'
    },
    expanded: true,
    children: [
      {
        key: 'reports',
        data: {
          name: 'Reports',
          size: '—',
          type: 'Folder',
          modified: 'Nov 18, 2026'
        },
        children: [
          {
            key: 'annual-report',
            data: {
              name: 'Annual Report.pdf',
              size: '2.4 MB',
              type: 'PDF',
              modified: 'Nov 15, 2026'
            }
          },
          {
            key: 'financial-report',
            data: {
              name: 'Financial Report.xlsx',
              size: '1.8 MB',
              type: 'Excel',
              modified: 'Nov 12, 2026'
            }
          }
        ]
      },
      {
        key: 'presentations',
        data: {
          name: 'Presentations',
          size: '—',
          type: 'Folder',
          modified: 'Nov 19, 2026'
        },
        children: [
          {
            key: 'product-demo',
            data: {
              name: 'Product Demo.pptx',
              size: '5.2 MB',
              type: 'PowerPoint',
              modified: 'Nov 19, 2026'
            }
          }
        ]
      }
    ]
  },
  {
    key: 'images',
    data: {
      name: 'Images',
      size: '—',
      type: 'Folder',
      modified: 'Nov 21, 2026'
    },
    children: [
      {
        key: 'logo',
        data: {
          name: 'Logo.png',
          size: '420 KB',
          type: 'Image',
          modified: 'Nov 21, 2026'
        }
      }
    ]
  }
];

selectedTreeTableNodes: SuvyomTreeTableNode[] = [];



timelineEvents: SuvyomTimelineItem[] = [
  {
    id: 1,
    title: 'Project Started',
    date: 'November 10, 2026',
    content: 'The project was officially initiated.'
  },
  {
    id: 2,
    title: 'Design Completed',
    date: 'November 15, 2026',
    content: 'The initial design and component architecture were completed.',
    icon: 'check',
    color: '#16a34a'
  },
  {
    id: 3,
    title: 'Development',
    date: 'November 20, 2026',
    content: 'Core components are being developed and tested.',
    icon: 'settings',
    color: '#4f46e5'
  },
  {
    id: 4,
    title: 'Release',
    date: 'December 10, 2026',
    content: 'Planned first release of the component library.',
    icon: 'star',
    color: '#d97706'
  }
];

orderEvents: SuvyomTimelineItem[] = [
  {
    id: 1,
    title: 'Order Placed',
    date: '10:30 AM',
    content: 'Your order has been received.',
    icon: 'check',
    color: '#16a34a'
  },
  {
    id: 2,
    title: 'Processing',
    date: '11:00 AM',
    content: 'Your order is being prepared.',
    icon: 'settings',
    color: '#4f46e5'
  },
  {
    id: 3,
    title: 'Shipped',
    date: '02:30 PM',
    content: 'Your order has been shipped.',
    icon: 'upload',
    color: '#d97706'
  },
  {
    id: 4,
    title: 'Delivered',
    date: 'Expected tomorrow',
    content: 'Your package will arrive soon.',
    icon: 'check',
    color: '#16a34a'
  }
];



speedDialItems: SuvyomSpeedDialItem[] = [
  {
    id: 1,
    label: 'New',
    icon: 'plus',
    command: () => console.log('New clicked')
  },
  {
    id: 2,
    label: 'Edit',
    icon: 'pencil',
    command: () => console.log('Edit clicked')
  },
  {
    id: 3,
    label: 'Delete',
    icon: 'trash-2',
    command: () => console.log('Delete clicked')
  },
  {
    id: 4,
    label: 'Share',
    icon: 'external-link',
    command: () => console.log('Share clicked')
  }
];
settingsCollapsed = false;
splitterSize = 40;
activeTabIndex  = 1;
activeStep = 0;

   drawerOpen = false;
  leftDrawerOpen = false;
  rightDrawerOpen = false;
  topDrawerOpen = false;
  bottomDrawerOpen = false;
  nonModalDrawerOpen = false;

  deleteDialogOpen = false;
  discardDialogOpen = false;
  successDialogOpen = false;
  isDeleting = false;

  onDeleteConfirmed(): void {
    // Perform your delete operation here.
    console.log('Delete confirmed');
    this.deleteDialogOpen = false;
  }

  onDiscardConfirmed(): void {
    console.log('Changes discarded');
    this.discardDialogOpen = false;
  }

  dialogOpen= false;
  confirmDialogOpen = false;
positionDialogOpen = false;
headlessDialogOpen = false;

basicDialogOpen = false;
positionDialogOpenn = false;
headlessDialogOpenn = false;
draggableDialogOpen = false;
resizableDialogOpen = false;

onPopupSave(): void {
  console.log('Save confirmed');
}

onPopupDelete(): void {
  console.log('Delete confirmed');
}

onPopupPublish(): void {
  console.log('Publish confirmed');
}
menuItems: SuvyomMenuItem[] = [
  {
    label: 'New',
    command: () => console.log('New selected'),
  },
  {
    label: 'Open',
    command: () => console.log('Open selected'),
  },
  {
    label: 'File Options',
    items: [
      { label: 'Rename', command: () => console.log('Rename') },
      { label: 'Duplicate', command: () => console.log('Duplicate') },
      {
        label: 'More Options',
        items: [
          { label: 'Archive' },
          { label: 'Move' },
        ],
      },
    ],
  },
  { separator: true, label: '' },
  {
    label: 'Disabled Item',
    disabled: true,
  },
  {
    label: 'Delete',
    command: () => console.log('Delete selected'),
  },
];

menuBarItems: SuvyomMenuItem[] = [
  {
    label: 'File',
    items: [
      { label: 'New', command: () => console.log('New') },
      { label: 'Open', command: () => console.log('Open') },
      { separator: true, label: '' },
      { label: 'Save', command: () => console.log('Save') },
    ],
  },
  {
    label: 'Edit',
    items: [
      { label: 'Undo', command: () => console.log('Undo') },
      { label: 'Redo', command: () => console.log('Redo') },
    ],
  },
  {
    label: 'View',
    items: [
      { label: 'Zoom In' },
      { label: 'Zoom Out' },
    ],
  },
  {
    label: 'Help',
    command: () => console.log('Help'),
  },
];

contextMenuItems: SuvyomMenuItem[] = [
  {
    label: 'View',
    icon: 'eye',
    command: () => console.log('View'),
  },
  {
    label: 'Edit',
    icon: 'pencil',
    command: () => console.log('Edit'),
  },
  {
    label: 'Copy',
    icon: 'copy',
    command: () => console.log('Copy'),
  },
  { label: '', separator: true },
  {
    label: 'Delete',
    icon: 'trash-2',
    command: () => console.log('Delete'),
  },
];

commands: SuvyomCommand[] = [
  {
    id: 'new-file',
    label: 'Create New File',
    icon: 'file',
    group: 'File',
    keywords: ['new', 'create'],
    shortcut: 'Ctrl + N',
    command: () => console.log('Create new file'),
  },
  {
    id: 'save',
    label: 'Save',
    icon: 'save',
    group: 'File',
    shortcut: 'Ctrl + S',
    command: () => console.log('Save'),
  },
  {
    id: 'settings',
    label: 'Open Settings',
    icon: 'settings',
    group: 'Preferences',
    command: () => console.log('Settings'),
  },
  {
    id: 'profile',
    label: 'Open Profile',
    icon: 'user',
    group: 'Navigation',
    command: () => console.log('Profile'),
  },
  {
    id: 'disabled',
    label: 'Unavailable Command',
    group: 'Other',
    disabled: true,
  },
];
dockItems: SuvyomDockItem[] = [
  {
    id: 'home',
    label: 'Home',
    icon: 'house',
    command: () => console.log('Home'),
  },
  {
    id: 'search',
    label: 'Search',
    icon: 'search',
    command: () => console.log('Search'),
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: 'settings',
    command: () => console.log('Settings'),
  },
  {
    id: 'profile',
    label: 'Profile',
    icon: 'user',
    command: () => console.log('Profile'),
  },
];

megaMenuSections: SuvyomMegaMenuSection[] = [
  {
    id: 'products',
    label: 'Products',
    icon: 'plus',
    columns: [
      {
        id: 'products-main',
        title: 'Explore Products',
        items: [
          { id: 'overview', label: 'Overview', icon: 'house' },
          { id: 'features', label: 'Features', icon: 'star' },
        ],
      },
      {
        id: 'products-tools',
        title: 'Tools',
        items: [
          { id: 'analytics', label: 'Analytics', icon: 'filter' },
          { id: 'settings', label: 'Settings', icon: 'settings' },
        ],
      },
    ],
  },
  {
    id: 'resources',
    label: 'Resources',
    icon: 'folder',
    columns: [
      {
        id: 'resources-learn',
        title: 'Learn',
        items: [
          { id: 'docs', label: 'Documentation', icon: 'file-text' },
          { id: 'guides', label: 'Guides', icon: 'file' },
        ],
      },
    ],
  },
];
messageSeverities: SuvyomMessageSeverity[] = [
  'success',
  'info',
  'warn',
  'error',
  'secondary',
  'contrast',
];

private readonly toastService = inject(SuvyomToastService);

showSuccessToast(): void {
  this.toastService.add({
    severity: 'success',
    summary: 'Success',
    detail: 'Your changes have been saved.',
  });
}

showErrorToast(): void {
  this.toastService.add({
    severity: 'error',
    summary: 'Error',
    detail: 'Something went wrong.',
    life: 5000,
  });
}

showStickyToast(): void {
  this.toastService.add({
    severity: 'warn',
    summary: 'Attention',
    detail: 'This notification stays until dismissed.',
    sticky: true,
  });
}

showMultipleToasts(): void {
  this.toastService.addAll([
    { severity: 'success', summary: 'First notification' },
    { severity: 'info', summary: 'Second notification' },
    { severity: 'warn', summary: 'Third notification' },
  ]);
}
carouselItems: SuvyomCarouselItem[] = [
  {
    id: 'one',
    title: 'Mountain Escape',
    description: 'Explore beautiful mountain landscapes.',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b',
    alt: 'Mountain landscape',
  },
  {
    id: 'two',
    title: 'Ocean Views',
    description: 'Enjoy the beauty of the ocean.',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e',
    alt: 'Ocean beach',
  },
  {
    id: 'three',
    title: 'Forest Trails',
    description: 'Discover peaceful forest trails.',
    image: 'https://images.unsplash.com/photo-1448375240586-882707db888b',
    alt: 'Green forest',
  },
  {
    id: 'four',
    title: 'Desert Adventure',
    description: 'Experience the beauty of the desert.',
    image: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35',
    alt: 'Desert landscape',
  },
];galleryItems: SuvyomGalleryItem[] = [
  {
    id: 'one',
    title: 'Mountain Landscape',
    src: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b',
    alt: 'Mountain landscape',
  },
  {
    id: 'two',
    title: 'Ocean',
    src: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e',
    alt: 'Ocean and beach',
  },
  {
    id: 'three',
    title: 'Forest',
    src: 'https://images.unsplash.com/photo-1448375240586-882707db888b',
    alt: 'Green forest',
  },
  {
    id: 'four',
    title: 'Desert',
    src: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35',
    alt: 'Desert landscape',
  },
  {
    id: 'five',
    title: 'Waterfall',
    src: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9',
    alt: 'Waterfall',
  },
];

beforeImage =
  'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=1200';

afterImage =
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200';
}

