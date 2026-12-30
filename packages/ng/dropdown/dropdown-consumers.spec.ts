import { Component, signal, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { DropdownOption } from '@mezzanine-ui/core/dropdown';
import {
  MznAutocomplete,
  MznAutocompletePrefix,
} from '@mezzanine-ui/ng/autocomplete';
import { MznBaseCard } from '@mezzanine-ui/ng/card';
import { MznDrawer } from '@mezzanine-ui/ng/drawer';
import { MznNotificationCenter } from '@mezzanine-ui/ng/notification-center';
import { MznTable, TableActions, TableColumn } from '@mezzanine-ui/ng/table';
import { MznThumbnailCardInfo } from '@mezzanine-ui/ng/thumbnail-card-info';

const OPTIONS: DropdownOption[] = [
  { id: 'one', name: 'One' },
  { id: 'two', name: 'Two' },
];

abstract class ConsumerHost {
  readonly options = OPTIONS;
  readonly picked: string[] = [];
}

@Component({
  imports: [MznBaseCard],
  template: `
    <div
      mznBaseCard
      title="Card"
      type="overflow"
      [options]="options"
      (optionSelect)="picked.push($event.id)"
    ></div>
  `,
})
class BaseCardHost extends ConsumerHost {}

@Component({
  imports: [MznThumbnailCardInfo],
  template: `
    <div
      mznThumbnailCardInfo
      title="Thumbnail"
      type="overflow"
      [options]="options"
      (optionSelect)="picked.push($event.id)"
    ></div>
  `,
})
class ThumbnailCardInfoHost extends ConsumerHost {}

@Component({
  imports: [MznDrawer],
  template: `
    <div
      mznDrawer
      filterAreaShow
      [filterAreaOptions]="options"
      [open]="true"
      (filterAreaSelect)="picked.push($event.id)"
    ></div>
  `,
})
class DrawerHost extends ConsumerHost {}

@Component({
  imports: [MznNotificationCenter],
  template: `
    <div
      mznNotificationCenter
      reference="ref"
      title="Title"
      type="drawer"
      [options]="options"
      (badgeSelect)="picked.push($event.id)"
    ></div>
  `,
})
class NotificationCenterHost extends ConsumerHost {}

@Component({
  imports: [MznTable],
  template: `
    <div
      mznTable
      [actions]="actions"
      [columns]="columns"
      [dataSource]="dataSource"
    ></div>
  `,
})
class TableRowActionHost extends ConsumerHost {
  readonly actions: TableActions = {
    render: () => [
      {
        key: 'more',
        label: 'More',
        onSelect: (option) => this.picked.push(option.id),
        options: this.options,
        type: 'dropdown' as const,
      },
    ],
  };
  readonly columns: readonly TableColumn[] = [
    { dataIndex: 'name', key: 'name', title: 'Name' },
  ];
  readonly dataSource = [{ key: '1', name: 'Alice' }];
}

@Component({
  imports: [MznTable],
  template: `
    <div mznTable [columns]="columns" [dataSource]="dataSource"></div>
  `,
})
class TableTitleMenuHost extends ConsumerHost {
  readonly columns: readonly TableColumn[] = [
    {
      dataIndex: 'name',
      key: 'name',
      title: 'Name',
      titleMenu: {
        onSelect: (option) => this.picked.push(option.id),
        options: this.options,
      },
    },
  ];
  readonly dataSource = [{ key: '1', name: 'Alice' }];
}

@Component({
  imports: [MznTable],
  template: `
    <div
      mznTable
      [columns]="columns"
      [dataSource]="dataSource"
      [rowSelection]="rowSelection"
    ></div>
  `,
})
class TableBulkActionHost extends ConsumerHost {
  readonly columns: readonly TableColumn[] = [
    { dataIndex: 'name', key: 'name', title: 'Name' },
  ];
  readonly dataSource = [{ key: '1', name: 'Alice' }];
  readonly rowSelection = {
    bulkActions: {
      overflowAction: {
        label: 'More',
        onSelect: (option: DropdownOption): void => {
          this.picked.push(option.id);
        },
        options: this.options,
      },
    },
    mode: 'checkbox' as const,
    onChange: (): void => undefined,
    selectedRowKeys: ['1'],
  };
}

// React wraps every Dropdown trigger in the Dropdown root, so the root carries
// the trigger's box and receives the events that bubble from it.
describe('components that open a Dropdown', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [NoopAnimationsModule] });
  });

  const consumers: ReadonlyArray<[string, Type<ConsumerHost>, string]> = [
    ['BaseCard', BaseCardHost, 'button'],
    ['ThumbnailCardInfo', ThumbnailCardInfoHost, 'button'],
    ['Drawer filter area', DrawerHost, 'button'],
    ['NotificationCenter', NotificationCenterHost, 'button i'],
    ['Table row action', TableRowActionHost, 'button'],
    ['Table title menu', TableTitleMenuHost, 'i'],
    ['Table bulk action', TableBulkActionHost, 'button'],
  ];

  it.each(consumers)(
    '%s wraps its trigger, opens and picks an option',
    (_name, host, triggerSelector) => {
      const fixture: ComponentFixture<ConsumerHost> =
        TestBed.createComponent(host);

      fixture.detectChanges();

      const roots = document.querySelectorAll('.mzn-dropdown');

      expect(roots).toHaveLength(1);

      const trigger = roots[0].querySelector<HTMLElement>(triggerSelector);

      expect(trigger).not.toBeNull();

      trigger?.click();
      fixture.detectChanges();

      const options = document.querySelectorAll<HTMLElement>(
        '[data-mzn-dropdown-popper="true"] [role="option"]',
      );

      const anchor = roots[0].querySelector('[aria-expanded="true"]');

      expect(options).toHaveLength(2);
      expect(anchor).not.toBeNull();

      options[1].click();
      fixture.detectChanges();

      expect(fixture.componentInstance.picked).toEqual(['two']);
      expect(anchor?.getAttribute('aria-expanded')).toBe('false');
    },
  );

  it.each(
    consumers.flatMap(([name, host]) =>
      ['ArrowDown', 'ArrowUp'].map((key) => [name, key, host] as const),
    ),
  )('%s opens on %s and closes on Escape', (_name, key, host) => {
    const fixture: ComponentFixture<ConsumerHost> =
      TestBed.createComponent(host);

    fixture.detectChanges();

    const anchor = document.querySelector(
      '.mzn-dropdown [aria-haspopup="listbox"]',
    )!;
    const press = (pressed: string): void => {
      anchor.dispatchEvent(
        new KeyboardEvent('keydown', {
          bubbles: true,
          cancelable: true,
          key: pressed,
        }),
      );
      fixture.detectChanges();
    };

    press(key);

    expect(anchor.getAttribute('aria-expanded')).toBe('true');

    press('Escape');

    expect(anchor.getAttribute('aria-expanded')).toBe('false');
  });
});

@Component({
  imports: [MznAutocomplete, MznAutocompletePrefix],
  template: `
    <div mznAutocomplete [inputPosition]="inputPosition" [options]="options">
      <span class="prefix" mznAutocompletePrefix>P</span>
    </div>
  `,
})
class AutocompleteHost {
  inputPosition: 'inside' | 'outside' = 'outside';
  readonly options = OPTIONS;
}

describe('MznAutocomplete Dropdown structure', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [NoopAnimationsModule] });
  });

  function render(inputPosition: 'inside' | 'outside'): HTMLElement {
    const fixture = TestBed.createComponent(AutocompleteHost);

    fixture.componentInstance.inputPosition = inputPosition;
    fixture.detectChanges();

    return fixture.nativeElement.querySelector('[mznAutocomplete]');
  }

  it('wraps the trigger in the Dropdown root', () => {
    const el = render('outside');

    expect(el.children).toHaveLength(1);
    expect(el.children[0].className).toBe('mzn-dropdown mzn-dropdown--outside');
    expect(
      el.querySelector('.mzn-dropdown > .mzn-select-trigger'),
    ).not.toBeNull();
    expect(el.querySelector('.prefix')).not.toBeNull();
  });

  it('renders only the Dropdown, without a prefix, when the input is inside', () => {
    const el = render('inside');

    expect(el.children).toHaveLength(1);
    expect(el.children[0].className).toBe('mzn-dropdown mzn-dropdown--inside');
    expect(el.querySelector('.prefix')).toBeNull();
  });
});

describe('MznTable title menu trigger', () => {
  it('is the icon itself, exposed as a combobox like React', () => {
    const fixture = TestBed.createComponent(TableTitleMenuHost);

    fixture.detectChanges();

    const icon = document.querySelector('.mzn-dropdown > i.mzn-icon');

    expect(icon?.getAttribute('role')).toBe('combobox');
    expect(icon?.getAttribute('aria-haspopup')).toBe('listbox');
  });
});

@Component({
  imports: [MznAutocomplete],
  template: `
    <div
      id="field"
      mznAutocomplete
      name="field"
      placeholder="Pick"
      [clearable]="true"
      [error]="error()"
      [inputPosition]="inputPosition()"
      [inputProps]="{ 'data-testid': 'search' }"
      [loading]="loading()"
      [asyncData]="asyncData()"
      [mode]="mode()"
      [open]="open()"
      [options]="options"
      [readOnly]="readOnly()"
      [value]="value()"
      (clear)="cleared = cleared + 1"
      (visibilityChange)="visibility.push($event)"
    ></div>
  `,
})
class AutocompleteInputsHost {
  readonly asyncData = signal(false);
  readonly error = signal(false);
  readonly inputPosition = signal<'inside' | 'outside'>('outside');
  readonly loading = signal(false);
  readonly mode = signal<'multiple' | 'single'>('multiple');
  readonly open = signal<boolean | undefined>(undefined);
  readonly options = OPTIONS;
  readonly readOnly = signal(false);
  readonly value = signal<ReadonlyArray<string>>([]);
  cleared = 0;
  readonly visibility: boolean[] = [];
}

describe('MznAutocomplete inputs', () => {
  let fixture: ComponentFixture<AutocompleteInputsHost>;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [NoopAnimationsModule] });
    fixture = TestBed.createComponent(AutocompleteInputsHost);
    document.body.appendChild(fixture.nativeElement);
  });

  afterEach(() => fixture.nativeElement.remove());

  const inputs = (): HTMLInputElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('input'));

  describe('outside, multiple', () => {
    it('shows one plain input without a selection', () => {
      fixture.detectChanges();

      expect(inputs().map(({ type }) => type)).toEqual(['text']);
      expect(inputs()[0].parentElement?.className).toContain(
        'mzn-select-trigger',
      );
      expect(inputs()[0].placeholder).toBe('Pick');
      expect(inputs()[0].id).toBe('field');
    });

    it('adds the search input after the tags, which takes over id and name', () => {
      fixture.componentInstance.value.set(['one']);
      fixture.detectChanges();

      const [plain, search] = inputs();

      expect(inputs().map(({ type }) => type)).toEqual(['text', 'search']);
      expect(search.closest('.mzn-select-trigger__tags-input')).not.toBeNull();
      expect([plain.id, plain.name]).toEqual(['', '']);
      expect([search.id, search.name]).toEqual(['field', 'field']);
    });

    it('applies inputProps to both inputs', () => {
      fixture.componentInstance.value.set(['one']);
      fixture.detectChanges();

      expect(inputs().map((el) => el.dataset['testid'])).toEqual([
        'search',
        'search',
      ]);
    });

    it('moves the focus to the visible input when tags appear or go', () => {
      fixture.detectChanges();
      inputs()[0].focus();
      fixture.detectChanges();
      fixture.componentInstance.visibility.length = 0;

      fixture.componentInstance.value.set(['one']);
      fixture.detectChanges();

      expect(document.activeElement).toBe(inputs()[1]);

      fixture.componentInstance.value.set([]);
      fixture.detectChanges();

      expect(document.activeElement).toBe(inputs()[0]);
      // Moving between its own inputs is not a new focus of the field.
      expect(fixture.componentInstance.visibility).toEqual([]);
    });

    const pressArrow = (): void => {
      inputs()[0].dispatchEvent(
        new KeyboardEvent('keydown', {
          bubbles: true,
          cancelable: true,
          key: 'ArrowDown',
        }),
      );
      fixture.detectChanges();
    };

    it('opens on an arrow key while closed', () => {
      fixture.detectChanges();
      pressArrow();

      expect(inputs()[0].getAttribute('aria-expanded')).toBe('true');
      expect(fixture.componentInstance.visibility).toEqual([true]);
    });

    it('stays closed on an arrow key while read-only', () => {
      fixture.componentInstance.readOnly.set(true);
      fixture.detectChanges();
      pressArrow();

      expect(inputs()[0].getAttribute('aria-expanded')).toBe('false');
      expect(fixture.componentInstance.visibility).toEqual([]);
    });

    it('leaves the focus alone when it is elsewhere', () => {
      fixture.detectChanges();
      fixture.componentInstance.value.set(['one']);
      fixture.detectChanges();

      expect(document.activeElement).toBe(document.body);
    });
  });

  describe('inside', () => {
    beforeEach(() => {
      fixture.componentInstance.inputPosition.set('inside');
      fixture.componentInstance.open.set(true);
    });

    it('renders the DOM of Input with the native input as the combobox', async () => {
      fixture.detectChanges();
      await fixture.whenStable();

      const field = fixture.nativeElement.querySelector(
        '.mzn-input-container > .mzn-input > .mzn-input__field.mzn-input--main',
      ) as HTMLElement;

      expect(field.getAttribute('role')).toBe('presentation');
      expect(field.hasAttribute('aria-haspopup')).toBe(false);
      expect(inputs()[0].getAttribute('role')).toBe('combobox');
      expect(
        document.getElementById(inputs()[0].getAttribute('aria-controls')!)
          ?.tagName,
      ).toBe('UL');
    });

    it('clears the selection with the clear button', () => {
      fixture.componentInstance.value.set(['one']);
      fixture.detectChanges();

      fixture.nativeElement
        .querySelector('.mzn-text-field__clear-icon')
        .click();

      expect(fixture.componentInstance.cleared).toBe(1);
    });

    it('shows the error state', () => {
      fixture.componentInstance.error.set(true);
      fixture.detectChanges();

      expect(
        fixture.nativeElement.querySelector('.mzn-text-field--error'),
      ).not.toBeNull();
    });

    it('is disabled while loading, unless the data is async', () => {
      fixture.componentInstance.loading.set(true);
      fixture.detectChanges();

      expect(inputs()[0].disabled).toBe(true);

      fixture.componentInstance.asyncData.set(true);
      fixture.detectChanges();

      expect(inputs()[0].disabled).toBe(false);
    });
  });
});
