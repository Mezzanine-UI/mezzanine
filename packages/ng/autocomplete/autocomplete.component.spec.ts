import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { DropdownOption } from '@mezzanine-ui/core/dropdown';
import {
  AutocompleteValue,
  MznAutocomplete,
  MznAutocompletePrefix,
} from './autocomplete.component';

const MOCK_OPTIONS: DropdownOption[] = [
  { id: 'apple', name: 'Apple' },
  { id: 'banana', name: 'Banana' },
  { id: 'cherry', name: 'Cherry' },
];

const CASE_SENSITIVE_OPTIONS: DropdownOption[] = [
  { id: 'colorado', name: 'Colorado' },
  { id: 'virginia', name: 'Virginia' },
];

@Component({
  standalone: true,
  imports: [MznAutocomplete, FormsModule],
  template: `
    <div
      mznAutocomplete
      [options]="options"
      [(ngModel)]="selected"
      placeholder="Search fruits"
    ></div>
  `,
})
class TestHostComponent {
  options = MOCK_OPTIONS;
  selected = '';
}

@Component({
  standalone: true,
  imports: [MznAutocomplete, FormsModule],
  template: `
    <div
      mznAutocomplete
      [clearSearchText]="clearSearchText"
      [options]="options"
      [(ngModel)]="selected"
      placeholder="Search fruits"
    ></div>
  `,
})
class ClearSearchTextHostComponent {
  options = MOCK_OPTIONS;
  selected = '';
  clearSearchText = true;
}

@Component({
  standalone: true,
  imports: [MznAutocomplete, FormsModule],
  template: `
    <div
      mznAutocomplete
      [caseSensitive]="caseSensitive"
      [options]="options"
      [(ngModel)]="selected"
      placeholder="Search states"
    ></div>
  `,
})
class CaseSensitiveFilterHostComponent {
  options = CASE_SENSITIVE_OPTIONS;
  selected = '';
  caseSensitive = false;
}

@Component({
  standalone: true,
  imports: [MznAutocomplete, FormsModule],
  template: `
    <div
      mznAutocomplete
      [addable]="true"
      [caseSensitive]="caseSensitive"
      [onInsert]="onInsert"
      [options]="options"
      [(ngModel)]="selected"
      placeholder="Search states"
    ></div>
  `,
})
class CaseSensitiveCreateHostComponent {
  options: DropdownOption[] = [{ id: 'virginia', name: 'Virginia' }];
  selected = '';
  caseSensitive = false;

  readonly onInsert = (
    text: string,
    currentOptions: ReadonlyArray<DropdownOption>,
  ): ReadonlyArray<DropdownOption> => [
    ...currentOptions,
    { id: text.toLowerCase(), name: text },
  ];
}

@Component({
  standalone: true,
  imports: [MznAutocomplete, FormsModule],
  template: `
    <div
      mznAutocomplete
      [clearable]="true"
      [mode]="mode"
      [options]="options"
      [readOnly]="true"
      [(ngModel)]="selected"
      (valueChange)="changes = changes + 1"
    ></div>
  `,
})
class ReadOnlyHostComponent {
  changes = 0;
  mode: 'single' | 'multiple' = 'single';
  options = MOCK_OPTIONS;
  selected: string | ReadonlyArray<string> = 'apple';
}

@Component({
  standalone: true,
  imports: [MznAutocomplete, FormsModule],
  template: `
    <div
      mznAutocomplete
      [id]="id"
      [mode]="mode"
      [name]="$any(name)"
      [options]="options"
      [(ngModel)]="selected"
    ></div>
  `,
})
class NameIdHostComponent {
  id: string | undefined = undefined;
  mode: 'single' | 'multiple' = 'single';
  name: string | undefined = undefined;
  options = MOCK_OPTIONS;
  selected: string | ReadonlyArray<string> = '';
}

@Component({
  standalone: true,
  imports: [MznAutocomplete, MznAutocompletePrefix, FormsModule],
  template: `
    <div
      mznAutocomplete
      [clearable]="true"
      [mode]="mode"
      [options]="options"
      [readOnly]="readOnly"
      [(ngModel)]="selected"
    >
      @if (withPrefix) {
        <span mznAutocompletePrefix>P</span>
      }
    </div>
  `,
})
class SlimGapHostComponent {
  mode: 'single' | 'multiple' = 'single';
  options = MOCK_OPTIONS;
  readOnly = false;
  selected: string | ReadonlyArray<string> = '';
  withPrefix = false;
}

function createFixture<T>(
  component: new () => T,
  overrides: Partial<T> = {},
): {
  fixture: ReturnType<typeof TestBed.createComponent<T>>;
  host: T;
} {
  const fixture = TestBed.createComponent(component);

  // Applied before the first pass: mutating a host input afterwards trips
  // NG0100 because the change lands between the check and verify passes.
  Object.assign(fixture.componentInstance as object, overrides);
  fixture.detectChanges();

  return { fixture, host: fixture.componentInstance };
}

describe('MznAutocomplete', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NoopAnimationsModule, TestHostComponent],
    });
  });

  it('should render the trigger with input', () => {
    const { fixture } = createFixture(TestHostComponent);
    const input = fixture.nativeElement.querySelector('input');

    expect(input).toBeTruthy();
    expect(input.placeholder).toBe('Search fruits');
  });

  it('should open dropdown on input focus', () => {
    const { fixture } = createFixture(TestHostComponent);
    const input = fixture.nativeElement.querySelector('input');

    input.dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    fixture.detectChanges();

    const listbox = document.querySelector('[role="listbox"]');

    expect(listbox).toBeTruthy();
  });

  it('should filter options on input', () => {
    const { fixture } = createFixture(TestHostComponent);
    const input = fixture.nativeElement.querySelector(
      'input',
    ) as HTMLInputElement;

    // Open and type
    input.dispatchEvent(new Event('focus'));
    fixture.detectChanges();

    input.value = 'ban';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    fixture.detectChanges();

    const items = document.querySelectorAll('[role="option"]');

    expect(items.length).toBe(1);
    expect(items[0].textContent).toContain('Banana');
  });

  it('should select option and close', async () => {
    const { fixture, host } = createFixture(TestHostComponent);

    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector('input');

    input.dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    fixture.detectChanges();

    const items = document.querySelectorAll<HTMLElement>('[role="option"]');

    items[0].click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(host.selected).toBe('apple');
  });

  describe('caseSensitive', () => {
    it('should match case-insensitively by default ("vir" -> Virginia)', () => {
      const { fixture } = createFixture(CaseSensitiveFilterHostComponent);
      const input = fixture.nativeElement.querySelector(
        'input',
      ) as HTMLInputElement;

      input.dispatchEvent(new Event('focus'));
      fixture.detectChanges();

      input.value = 'vir';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      fixture.detectChanges();

      const items = document.querySelectorAll('[role="option"]');

      expect(items.length).toBe(1);
      expect(items[0].textContent).toContain('Virginia');
    });

    it('should not match "vir" when caseSensitive is true', () => {
      const { fixture } = createFixture(CaseSensitiveFilterHostComponent, {
        caseSensitive: true,
      });

      const input = fixture.nativeElement.querySelector(
        'input',
      ) as HTMLInputElement;

      input.dispatchEvent(new Event('focus'));
      fixture.detectChanges();

      input.value = 'vir';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      fixture.detectChanges();

      const items = document.querySelectorAll('[role="option"]');

      expect(items.length).toBe(0);
    });

    it('should match "Vir" when caseSensitive is true', () => {
      const { fixture } = createFixture(CaseSensitiveFilterHostComponent, {
        caseSensitive: true,
      });

      const input = fixture.nativeElement.querySelector(
        'input',
      ) as HTMLInputElement;

      input.dispatchEvent(new Event('focus'));
      fixture.detectChanges();

      input.value = 'Vir';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      fixture.detectChanges();

      const items = document.querySelectorAll('[role="option"]');

      expect(items.length).toBe(1);
      expect(items[0].textContent).toContain('Virginia');
    });

    it('should hide the create action for an option already visible in the list (case-insensitive default)', () => {
      const { fixture } = createFixture(CaseSensitiveCreateHostComponent);
      const input = fixture.nativeElement.querySelector(
        'input',
      ) as HTMLInputElement;

      input.dispatchEvent(new Event('focus'));
      fixture.detectChanges();

      input.value = 'virginia';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      fixture.detectChanges();

      const buttons = Array.from(
        document.querySelectorAll<HTMLButtonElement>('button'),
      );
      const createButton = buttons.find(
        (button) => button.textContent?.trim() === '建立 "virginia"',
      );

      expect(createButton).toBeUndefined();
    });

    it('should offer to create a differently-cased duplicate when caseSensitive is true', () => {
      const { fixture } = createFixture(CaseSensitiveCreateHostComponent, {
        caseSensitive: true,
      });

      const input = fixture.nativeElement.querySelector(
        'input',
      ) as HTMLInputElement;

      input.dispatchEvent(new Event('focus'));
      fixture.detectChanges();

      input.value = 'virginia';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      fixture.detectChanges();

      const buttons = Array.from(
        document.querySelectorAll<HTMLButtonElement>('button'),
      );
      const createButton = buttons.find(
        (button) => button.textContent?.trim() === '建立 "virginia"',
      );

      expect(createButton).toBeTruthy();
    });
  });

  it('should not select when Enter is pressed during IME composition', () => {
    const { fixture, host } = createFixture(TestHostComponent);
    const input = fixture.nativeElement.querySelector(
      'input',
    ) as HTMLInputElement;

    input.dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    fixture.detectChanges();

    const enterEvent = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
    });

    Object.defineProperty(enterEvent, 'isComposing', { value: true });
    Object.defineProperty(enterEvent, 'keyCode', { value: 229 });

    input.dispatchEvent(enterEvent);
    fixture.detectChanges();

    expect(host.selected).toBe('');
  });

  // After a select the search text must not keep the option name, so the user
  // can search again right away instead of filtering by "<name><char>" (#489).
  describe('regression: single mode re-search after select (#489)', () => {
    type Fixture = ReturnType<
      typeof TestBed.createComponent<ClearSearchTextHostComponent>
    >;

    const optionNames = (): string[] =>
      Array.from(document.querySelectorAll('[role="option"]')).map(
        (el) => el.textContent?.trim() ?? '',
      );

    async function renderAndSelect(clearSearchText = true): Promise<{
      fixture: Fixture;
      host: ClearSearchTextHostComponent;
      input: HTMLInputElement;
    }> {
      const { fixture, host } = createFixture(ClearSearchTextHostComponent, {
        clearSearchText,
      });

      await fixture.whenStable();

      const input = fixture.nativeElement.querySelector(
        'input',
      ) as HTMLInputElement;

      input.dispatchEvent(new Event('focus'));
      fixture.detectChanges();
      input.value = 'ban';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      fixture.detectChanges();

      document.querySelector<HTMLElement>('[role="option"]')!.click();
      fixture.detectChanges();
      await fixture.whenStable();

      expect(host.selected).toBe('banana');
      expect(input.value).toBe('Banana');

      return { fixture, host, input };
    }

    /** Mirrors the browser: keydown first, then the char lands in the input. */
    function pressChar(
      fixture: Fixture,
      input: HTMLInputElement,
      char: string,
    ): void {
      input.dispatchEvent(
        new KeyboardEvent('keydown', { bubbles: true, key: char }),
      );
      input.value += char;
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      fixture.detectChanges();
    }

    it('should reopen with an empty search and the full list when clicked again', async () => {
      const { fixture, input } = await renderAndSelect();

      input.dispatchEvent(new Event('focus'));
      input.click();
      fixture.detectChanges();
      fixture.detectChanges();

      expect(input.value).toBe('');
      expect(input.placeholder).toBe('Banana');
      expect(optionNames()).toEqual(['Apple', 'Banana', 'Cherry']);
    });

    it('should start a fresh search when typing straight after select', async () => {
      const { fixture, input } = await renderAndSelect();

      pressChar(fixture, input, 'c');

      expect(input.value).toBe('c');
      expect(optionNames()).toEqual(['Cherry']);
    });

    it('should show the selected name again when leaving the field while searching', async () => {
      const { fixture, input } = await renderAndSelect();

      input.dispatchEvent(new Event('focus'));
      fixture.detectChanges();

      expect(input.value).toBe('');

      input.dispatchEvent(new Event('blur'));
      fixture.detectChanges();

      expect(input.value).toBe('Banana');
    });

    it('should not keep the option name as search text when clearSearchText is false', async () => {
      const { fixture, input } = await renderAndSelect(false);

      document.body.click();
      fixture.detectChanges();
      await fixture.whenStable();

      expect(input.value).toBe('Banana');

      input.dispatchEvent(new Event('focus'));
      fixture.detectChanges();

      expect(input.value).toBe('');

      pressChar(fixture, input, 'c');

      expect(optionNames()).toEqual(['Cherry']);
    });
  });

  describe('readOnly (#517)', () => {
    const cases = [
      { mode: 'single' as const, selected: 'apple' },
      { mode: 'multiple' as const, selected: ['apple', 'banana'] },
    ];

    it.each(cases)(
      'should not open, search or change in $mode mode',
      async ({ mode, selected }) => {
        const { fixture, host } = createFixture(ReadOnlyHostComponent, {
          mode,
          selected,
        });

        await fixture.whenStable();
        fixture.detectChanges();
        const input = fixture.nativeElement.querySelector(
          'input',
        ) as HTMLInputElement;

        expect(input.readOnly).toBe(true);

        input.dispatchEvent(new Event('focus'));
        input.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        input.value = 'ban';
        input.dispatchEvent(new Event('input'));
        for (const key of ['ArrowDown', 'Enter', 'Backspace', 'Delete']) {
          input.dispatchEvent(
            new KeyboardEvent('keydown', { bubbles: true, key }),
          );
        }
        fixture.detectChanges();
        fixture.detectChanges();

        expect(document.querySelector('[role="listbox"]')).toBeNull();
        expect(host.changes).toBe(0);
        expect(host.selected).toEqual(selected);
      },
    );

    it('should hide the clear button', async () => {
      const { fixture } = createFixture(ReadOnlyHostComponent, {
        mode: 'multiple',
        selected: ['apple'],
      });

      await fixture.whenStable();
      fixture.detectChanges();

      expect(
        fixture.nativeElement.querySelector('button[mznClearActions]'),
      ).toBeNull();
    });
  });
  it('should render the suffix as a div, like React TextField', () => {
    const { fixture } = createFixture(TestHostComponent);

    expect(
      fixture.nativeElement.querySelector('.mzn-text-field__suffix')?.tagName,
    ).toBe('DIV');
  });

  describe('combobox semantics (as React)', () => {
    const trigger = (root: HTMLElement): HTMLElement =>
      root.querySelector('.mzn-select-trigger') as HTMLElement;

    it.each([{ mode: 'single' as const }, { mode: 'multiple' as const }])(
      'should make the input the combobox in $mode mode',
      ({ mode }) => {
        const { fixture } = createFixture(NameIdHostComponent, { mode });
        const root = fixture.nativeElement as HTMLElement;
        const input = root.querySelector('input') as HTMLInputElement;

        expect(input.getAttribute('role')).toBe('combobox');
        expect(input.getAttribute('aria-autocomplete')).toBe('list');
        expect(input.getAttribute('aria-haspopup')).toBe('listbox');
        expect(input.getAttribute('aria-expanded')).toBe('false');
        expect(input.getAttribute('aria-controls')).toBeTruthy();
        expect(input.getAttribute('aria-owns')).toBe(
          input.getAttribute('aria-controls'),
        );

        // The frame is presentational; only the input is a combobox.
        expect(trigger(root).getAttribute('role')).toBe('presentation');
        expect(trigger(root).hasAttribute('aria-haspopup')).toBe(false);
        expect(trigger(root).hasAttribute('aria-expanded')).toBe(false);
      },
    );

    it('should point aria-controls at the open listbox', () => {
      const { fixture } = createFixture(TestHostComponent);
      const input = fixture.nativeElement.querySelector(
        'input',
      ) as HTMLInputElement;

      input.dispatchEvent(new Event('focus'));
      fixture.detectChanges();
      fixture.detectChanges();

      expect(input.getAttribute('aria-expanded')).toBe('true');
      expect(
        document
          .getElementById(input.getAttribute('aria-controls')!)
          ?.getAttribute('role'),
      ).toBe('listbox');
    });
  });

  describe('name / id attributes', () => {
    const modes = [{ mode: 'single' as const }, { mode: 'multiple' as const }];

    // Property-binding `null` to `input.name` / `input.id` stringifies it, so
    // an unset input used to submit a form field literally named "null".
    it.each(modes)(
      'should omit name and id when not provided in $mode mode',
      ({ mode }) => {
        const { fixture } = createFixture(NameIdHostComponent, { mode });
        const input = fixture.nativeElement.querySelector(
          'input',
        ) as HTMLInputElement;

        expect(input.hasAttribute('name')).toBe(false);
        expect(input.hasAttribute('id')).toBe(false);
      },
    );

    it.each(modes)(
      'should forward name and id when provided in $mode mode',
      ({ mode }) => {
        const { fixture } = createFixture(NameIdHostComponent, {
          id: 'fruit-input',
          mode,
          name: 'fruit',
        });
        const input = fixture.nativeElement.querySelector(
          'input',
        ) as HTMLInputElement;

        expect(input.getAttribute('name')).toBe('fruit');
        expect(input.getAttribute('id')).toBe('fruit-input');
      },
    );
  });

  describe('suffix chevron (as React SelectTrigger)', () => {
    // React's chevron Icon has an onClick, so Icon sets a pointer cursor.
    it.each([{ mode: 'single' as const }, { mode: 'multiple' as const }])(
      'should show a pointer cursor on the chevron in $mode mode',
      ({ mode }) => {
        const { fixture } = createFixture(NameIdHostComponent, { mode });
        const chevron = fixture.nativeElement.querySelector(
          'i[data-icon-name="chevron-down"]',
        ) as HTMLElement | null;

        expect(chevron?.style.getPropertyValue('--mzn-icon-cursor')).toBe(
          'pointer',
        );
      },
    );
  });

  describe('slim-gap (as React TextField)', () => {
    const SLIM_GAP = 'mzn-text-field--slim-gap';

    const triggerOf = (fixture: { nativeElement: HTMLElement }): HTMLElement =>
      fixture.nativeElement.querySelector('.mzn-text-field') as HTMLElement;

    it.each([{ mode: 'single' as const }, { mode: 'multiple' as const }])(
      'should add slim-gap when a prefix is set in $mode mode',
      ({ mode }) => {
        const { fixture } = createFixture(SlimGapHostComponent, {
          mode,
          selected: mode === 'multiple' ? [] : '',
          withPrefix: true,
        });

        expect(triggerOf(fixture).classList).toContain(SLIM_GAP);
      },
    );

    it('should not add slim-gap without prefix, value or search text', () => {
      const { fixture } = createFixture(SlimGapHostComponent);

      expect(triggerOf(fixture).classList).not.toContain(SLIM_GAP);
    });

    it('should add slim-gap when the clear icon is enabled by a value', async () => {
      const { fixture } = createFixture(SlimGapHostComponent, {
        selected: 'apple',
      });

      // ngModel writes the value asynchronously.
      await fixture.whenStable();
      fixture.detectChanges();

      expect(triggerOf(fixture).classList).toContain(SLIM_GAP);
    });

    it('should not add slim-gap for a value when readOnly (no clear icon)', async () => {
      const { fixture } = createFixture(SlimGapHostComponent, {
        readOnly: true,
        selected: 'apple',
      });

      await fixture.whenStable();
      fixture.detectChanges();

      expect(triggerOf(fixture).classList).not.toContain(SLIM_GAP);
    });
  });
});

describe('MznAutocomplete React-named API', () => {
  @Component({
    standalone: true,
    imports: [MznAutocomplete],
    template: `
      <div
        mznAutocomplete
        [addable]="true"
        [clearable]="true"
        [defaultValue]="defaultValue()"
        [inputProps]="inputProps()"
        [mode]="mode()"
        [onInsert]="onInsertFn"
        [options]="options"
        [value]="value()"
        (clear)="clears.push($event)"
        (cleared)="legacyClears = legacyClears + 1"
        (insert)="inserts.push($event.text)"
        (inserted)="legacyInserts.push($event.text)"
        (valueChange)="changes.push($event)"
      ></div>
    `,
  })
  class ReactApiHost {
    readonly defaultValue = signal<AutocompleteValue | undefined>(undefined);
    readonly inputProps = signal<
      Record<string, string | number | boolean | null | undefined> | undefined
    >(undefined);
    readonly mode = signal<'single' | 'multiple'>('multiple');
    readonly value = signal<AutocompleteValue | undefined>(undefined);
    options: DropdownOption[] = [...MOCK_OPTIONS];
    changes: ReadonlyArray<string>[] = [];
    clears: MouseEvent[] = [];
    inserts: string[] = [];
    legacyClears = 0;
    legacyInserts: string[] = [];

    readonly onInsertFn = (
      text: string,
      currentOptions: ReadonlyArray<DropdownOption>,
    ): ReadonlyArray<DropdownOption> => [
      ...currentOptions,
      { id: text.toLowerCase(), name: text },
    ];
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NoopAnimationsModule, ReactApiHost],
    });
  });

  const tagLabels = (el: HTMLElement): string[] =>
    Array.from(el.querySelectorAll('[mznTag]'))
      .map((t) => t.textContent?.trim() ?? '')
      .filter(Boolean);

  it('renders defaultValue (ids or option objects) while value is unset', () => {
    const fixture = TestBed.createComponent(ReactApiHost);

    fixture.componentInstance.defaultValue.set(['apple', MOCK_OPTIONS[1]]);
    fixture.detectChanges();

    expect(tagLabels(fixture.nativeElement)).toEqual(['Apple', 'Banana']);
  });

  it('lets value win over defaultValue and stay controlled', () => {
    const fixture = TestBed.createComponent(ReactApiHost);

    fixture.componentInstance.defaultValue.set(['apple']);
    fixture.componentInstance.value.set(['cherry']);
    fixture.detectChanges();

    expect(tagLabels(fixture.nativeElement)).toEqual(['Cherry']);

    fixture.componentInstance.value.set(null);
    fixture.detectChanges();

    expect(tagLabels(fixture.nativeElement)).toEqual([]);
  });

  it('emits clear with the click event together with cleared', () => {
    const fixture = TestBed.createComponent(ReactApiHost);

    fixture.componentInstance.mode.set('single');
    fixture.componentInstance.defaultValue.set('apple');
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;

    host
      .querySelector('.mzn-text-field')!
      .dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();

    const clearButton = host.querySelector<HTMLButtonElement>(
      'button[mznClearActions]',
    );

    expect(clearButton).toBeTruthy();

    clearButton!.click();

    expect(fixture.componentInstance.clears).toHaveLength(1);
    expect(fixture.componentInstance.clears[0]).toBeInstanceOf(MouseEvent);
    expect(fixture.componentInstance.legacyClears).toBe(1);
  });

  it('emits insert together with inserted when an item is created', () => {
    const fixture = TestBed.createComponent(ReactApiHost);

    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector(
      'input',
    ) as HTMLInputElement;

    input.dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    input.value = 'Durian';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(fixture.componentInstance.inserts).toEqual(['Durian']);
    expect(fixture.componentInstance.legacyInserts).toEqual(['Durian']);
  });

  it('applies inputProps to the native input, with id / name fallbacks', () => {
    const fixture = TestBed.createComponent(ReactApiHost);

    fixture.componentInstance.inputProps.set({
      autocomplete: 'off',
      'data-test': 'x',
      id: 'fruit',
      name: 'fruit-name',
      role: 'textbox',
    });
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector(
      'input',
    ) as HTMLInputElement;

    expect(input.getAttribute('autocomplete')).toBe('off');
    expect(input.getAttribute('data-test')).toBe('x');
    expect(input.getAttribute('id')).toBe('fruit');
    expect(input.getAttribute('name')).toBe('fruit-name');
    expect(input.getAttribute('role')).toBe('combobox');

    fixture.componentInstance.inputProps.set(undefined);
    fixture.detectChanges();

    expect(input.hasAttribute('data-test')).toBe(false);
    expect(input.hasAttribute('id')).toBe(false);
  });
});

@Component({
  standalone: true,
  imports: [MznAutocomplete],
  template: `
    <div
      mznAutocomplete
      [addable]="addable()"
      [asyncData]="asyncData()"
      [disabledOptionsFilter]="disabledOptionsFilter()"
      [inputPosition]="inputPosition()"
      [loading]="loading()"
      [mode]="mode()"
      [onInsert]="onInsert"
      [options]="options()"
      [searchDebounceTime]="searchDebounceTime()"
      [stepByStepBulkCreate]="stepByStepBulkCreate()"
      (searchChange)="searches.push($event)"
      (selectionChange)="picked.push($event.id)"
      (visibilityChange)="visibility.push($event)"
    ></div>
  `,
})
class KeyboardHost {
  readonly addable = signal(false);
  readonly asyncData = signal(false);
  readonly disabledOptionsFilter = signal(false);
  readonly inputPosition = signal<'inside' | 'outside'>('outside');
  readonly loading = signal(false);
  readonly mode = signal<'multiple' | 'single'>('single');
  readonly options = signal(MOCK_OPTIONS);
  readonly searchDebounceTime = signal(0);
  readonly stepByStepBulkCreate = signal(false);
  readonly onInsert = (
    text: string,
    current: ReadonlyArray<DropdownOption>,
  ): ReadonlyArray<DropdownOption> => [...current, { id: text, name: text }];

  readonly picked: string[] = [];
  readonly searches: string[] = [];
  readonly visibility: boolean[] = [];
}

describe('MznAutocomplete keyboard (as React)', () => {
  let fixture: ReturnType<typeof TestBed.createComponent<KeyboardHost>>;
  let host: KeyboardHost;

  const input = (): HTMLInputElement => {
    const inputs = document.querySelectorAll<HTMLInputElement>(
      'input[role="combobox"]',
    );

    return inputs[inputs.length - 1];
  };
  const optionEls = (): HTMLElement[] =>
    Array.from(document.querySelectorAll<HTMLElement>('[role="option"]'));
  const isOpen = (): boolean =>
    input().getAttribute('aria-expanded') === 'true';
  const highlighted = (): string | undefined => {
    const id = input().getAttribute('aria-activedescendant');

    return id ? document.getElementById(id)?.textContent?.trim() : undefined;
  };
  const settle = (): void => {
    fixture.detectChanges();
    TestBed.tick();
    fixture.detectChanges();
  };
  const press = (key: string): KeyboardEvent => {
    const event = new KeyboardEvent('keydown', {
      bubbles: true,
      cancelable: true,
      key,
    });

    input().dispatchEvent(event);
    settle();

    return event;
  };
  const search = (text: string): void => {
    input().value = text;
    input().dispatchEvent(new Event('input', { bubbles: true }));
    settle();
  };
  const open = (): void => {
    input().focus();
    settle();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NoopAnimationsModule, KeyboardHost],
    });
    fixture = TestBed.createComponent(KeyboardHost);
    host = fixture.componentInstance;
    document.body.appendChild(fixture.nativeElement);
    settle();
  });

  afterEach(() => {
    fixture.destroy();
    jest.useRealTimers();
  });

  it.each([
    { expected: 'Apple', key: 'ArrowDown' },
    { expected: 'Cherry', key: 'ArrowUp' },
  ])('should highlight $expected when $key opens the list', (testCase) => {
    open();
    press('Enter');

    expect(isOpen()).toBe(false);

    press(testCase.key);

    expect(isOpen()).toBe(true);
    expect(highlighted()).toBe(testCase.expected);
  });

  it('should move through the options and wrap around', () => {
    open();

    expect(highlighted()).toBeUndefined();

    press('ArrowDown');
    expect(highlighted()).toBe('Apple');

    press('ArrowUp');
    expect(highlighted()).toBe('Cherry');

    press('ArrowDown');
    expect(highlighted()).toBe('Apple');
  });

  it('should scroll the highlighted option into view', () => {
    const scrollIntoView = jest.fn();

    open();
    optionEls()[0].scrollIntoView = scrollIntoView;
    press('ArrowDown');

    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest' });
  });

  it('should pick the highlighted option on Enter', () => {
    open();
    press('ArrowDown');
    press('ArrowDown');
    press('Enter');

    expect(host.picked).toEqual(['banana']);
    expect(isOpen()).toBe(false);
  });

  it.each(['single', 'multiple'] as const)(
    'should pick the first option on Enter with none highlighted in %s mode',
    (mode) => {
      host.mode.set(mode);
      settle();
      open();

      const event = press('Enter');

      expect(host.picked).toEqual(['apple']);
      expect(event.defaultPrevented).toBe(true);
      expect(isOpen()).toBe(mode === 'multiple');
    },
  );

  it('should pick the first match of the typed text on Enter', () => {
    open();
    search('an');
    press('Enter');

    expect(host.picked).toEqual(['banana']);
  });

  it('should leave Enter alone while the list is closed or empty', () => {
    open();
    press('Enter');
    host.picked.length = 0;

    expect(press('Enter').defaultPrevented).toBe(false);

    search('zzz');

    expect(press('Enter').defaultPrevented).toBe(false);
    expect(host.picked).toEqual([]);
  });

  it('should ignore the pointer when picking with Enter', () => {
    open();
    optionEls()[2].dispatchEvent(new MouseEvent('mouseenter'));
    settle();
    press('Enter');

    expect(host.picked).toEqual(['apple']);
  });

  it.each(['Home', 'End', 'ArrowLeft', 'ArrowRight'])(
    'should clear the highlight on %s and leave the key to the caret',
    (key) => {
      open();
      press('ArrowDown');

      const event = press(key);

      expect(highlighted()).toBeUndefined();
      expect(event.defaultPrevented).toBe(false);
    },
  );

  it('should not open an empty list on the arrow keys', () => {
    host.options.set([]);
    settle();
    host.visibility.length = 0;
    press('ArrowDown');

    expect(isOpen()).toBe(false);
    expect(host.visibility).toEqual([]);
  });

  it('should forget the highlight once the list closes', () => {
    open();
    press('ArrowDown');
    press('ArrowDown');
    press('Enter');
    input().click();
    settle();

    expect(isOpen()).toBe(true);
    expect(highlighted()).toBeUndefined();
  });

  it('should keep the highlight within the options', () => {
    open();
    press('ArrowUp');
    search('an');

    expect(highlighted()).toBe('Banana');
  });

  it.each(['outside', 'inside'] as const)(
    'should close and leave the input on Escape with the input %s',
    (inputPosition) => {
      const onDocument = jest.fn();

      document.addEventListener('keydown', onDocument);
      host.inputPosition.set(inputPosition);
      settle();
      open();

      expect(document.activeElement).toBe(input());

      press('Escape');
      document.removeEventListener('keydown', onDocument);

      expect(isOpen()).toBe(false);
      expect(document.activeElement).not.toBe(input());
      expect(onDocument).not.toHaveBeenCalled();
    },
  );

  it('should pick nothing on Enter until an async search has returned', () => {
    jest.useFakeTimers();
    host.asyncData.set(true);
    host.disabledOptionsFilter.set(true);
    host.searchDebounceTime.set(50);
    settle();
    open();
    search('10');
    press('Enter');

    expect(host.searches).toEqual([]);

    jest.advanceTimersByTime(50);
    host.loading.set(true);
    settle();
    press('Enter');

    expect(host.searches).toEqual(['10']);
    expect(host.picked).toEqual([]);
    expect(isOpen()).toBe(true);

    host.loading.set(false);
    host.options.set([{ id: 'ten', name: '10' }]);
    settle();
    press('Enter');

    expect(host.picked).toEqual(['ten']);
  });

  it('should pick nothing on Enter while a search replacing the options is due', () => {
    jest.useFakeTimers();
    host.disabledOptionsFilter.set(true);
    host.searchDebounceTime.set(50);
    settle();
    open();
    search('10');
    press('Enter');

    expect(host.picked).toEqual([]);

    jest.advanceTimersByTime(50);
    press('Enter');

    expect(host.picked).toEqual(['apple']);
  });

  it.each(['single', 'multiple'] as const)(
    'should only close in single mode when Enter creates an option (%s)',
    (mode) => {
      host.addable.set(true);
      host.mode.set(mode);
      settle();
      open();
      search('Durian');
      press('Enter');

      expect(isOpen()).toBe(mode === 'multiple');
    },
  );

  it('should pick an existing option on Enter when creating step by step', () => {
    host.addable.set(true);
    host.mode.set('multiple');
    host.stepByStepBulkCreate.set(true);
    settle();
    open();
    search('Banana');
    press('Enter');

    expect(host.picked).toEqual(['banana']);
  });
});
