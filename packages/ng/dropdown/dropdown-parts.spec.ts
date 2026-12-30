import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DropdownMode, DropdownOption } from '@mezzanine-ui/core/dropdown';
import { FileIcon } from '@mezzanine-ui/icons';
import { OverlayScrollbars } from 'overlayscrollbars';
import { MznDropdownAction } from './dropdown-action.component';
import { MznDropdownItem } from './dropdown-item.component';
import { MznDropdownItemCard } from './dropdown-item-card.component';
import { MznDropdownStatus } from './dropdown-status.component';

const TREE_OPTIONS: DropdownOption[] = [
  {
    id: 'p',
    name: 'Parent',
    children: [
      { id: 'c1', name: 'Child 1' },
      { id: 'c2', name: 'Child 2' },
    ],
  },
];

@Component({
  standalone: true,
  imports: [MznDropdownAction],
  template: `
    <div
      mznDropdownAction
      [mode]="mode()"
      [showActions]="true"
      (cancel)="events.push('cancel')"
      (clear)="events.push('clear')"
      (confirm)="events.push('confirm')"
    ></div>
  `,
})
class ActionHost {
  readonly mode = signal<'clear' | 'custom' | 'default'>('default');
  events: string[] = [];
}

@Component({
  standalone: true,
  imports: [MznDropdownItemCard],
  template: `
    <div
      mznDropdownItemCard
      label="Label"
      [checked]="checked()"
      [defaultChecked]="defaultChecked()"
      [mode]="mode()"
      [name]="name()"
      [toggleCheckedOnClick]="toggleCheckedOnClick()"
      (checkedChange)="events.push('checkedChange')"
      (clicked)="events.push('clicked')"
      (hovered)="events.push('hovered')"
      (mouseEnter)="events.push('mouseEnter')"
    ></div>
  `,
})
class CardHost {
  readonly checked = signal<boolean | undefined>(undefined);
  readonly defaultChecked = signal<boolean | undefined>(undefined);
  readonly mode = signal<DropdownMode>('multiple');
  readonly name = signal<string | undefined>(undefined);
  readonly toggleCheckedOnClick = signal<boolean | undefined>(undefined);
  events: string[] = [];
}

@Component({
  standalone: true,
  imports: [MznDropdownItem],
  template: `
    <ng-template #header>
      <span class="custom-header">Header</span>
      <input class="header-input" value="text" />
    </ng-template>
    <div
      mznDropdownItem
      listboxId="lb"
      [expandedNodes]="expandedNodes()"
      [headerContent]="useHeader() ? header : undefined"
      [mode]="mode()"
      [options]="options()"
      [toggleCheckedOnClick]="toggleCheckedOnClick()"
      [type]="type()"
      (hover)="hovers.push($event)"
      (select)="selected.push($event.id)"
      (toggleExpand)="toggled.push($event)"
    ></div>
  `,
})
class ItemHost {
  readonly expandedNodes = signal<ReadonlySet<string> | undefined>(undefined);
  readonly mode = signal<DropdownMode>('single');
  readonly options = signal<DropdownOption[]>([
    { id: 'a', name: 'A' },
    { id: 'b', name: 'B' },
  ]);
  readonly toggleCheckedOnClick = signal<boolean | undefined>(undefined);
  readonly type = signal<'default' | 'grouped' | 'tree'>('default');
  readonly useHeader = signal(false);
  hovers: number[] = [];
  selected: string[] = [];
  toggled: string[] = [];
}

@Component({
  standalone: true,
  imports: [MznDropdownItemCard],
  template: `
    <div
      mznDropdownItemCard
      checkSite="suffix"
      label="Label"
      mode="single"
      subTitle="Description"
      [appendIcon]="appendIcon"
      [checked]="true"
    ></div>
  `,
})
class CardContentHost {
  readonly appendIcon = FileIcon;
}

function cards(el: HTMLElement): HTMLLIElement[] {
  return Array.from(el.querySelectorAll<HTMLLIElement>('li[role="option"]'));
}

describe('MznDropdownAction React-named outputs', () => {
  it('emits cancel and confirm once per click', () => {
    const fixture = TestBed.createComponent(ActionHost);

    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll('button');

    buttons[0].click();
    buttons[1].click();

    expect(fixture.componentInstance.events).toEqual(['cancel', 'confirm']);
  });

  it('emits clear once per click', () => {
    const fixture = TestBed.createComponent(ActionHost);

    fixture.componentInstance.mode.set('clear');
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button').click();

    expect(fixture.componentInstance.events).toEqual(['clear']);
  });

  it('sizes the clear icon to 16px like the React Button icon', () => {
    const fixture = TestBed.createComponent(ActionHost);

    fixture.componentInstance.mode.set('clear');
    fixture.detectChanges();

    const icon: HTMLElement =
      fixture.nativeElement.querySelector('button .mzn-icon');

    expect(icon.classList).toContain('mzn-icon--size');
    expect(icon.style.getPropertyValue('--mzn-icon-size')).toBe('16px');
  });

  it.each([
    ['default', 2],
    ['clear', 1],
    ['custom', 1],
  ] as const)(
    'should not submit a surrounding form from a %s action',
    (mode, count) => {
      const fixture = TestBed.createComponent(ActionHost);

      fixture.componentInstance.mode.set(mode);
      fixture.detectChanges();

      const buttons: HTMLButtonElement[] = Array.from(
        fixture.nativeElement.querySelectorAll('button'),
      );

      expect(buttons.map((button) => button.type)).toEqual(
        Array(count).fill('button'),
      );
    },
  );
});

describe('MznDropdownItemCard content (as React)', () => {
  it('renders the description with the default Typography variant', () => {
    const fixture = TestBed.createComponent(CardContentHost);

    fixture.detectChanges();

    const description: HTMLElement = fixture.nativeElement.querySelector(
      '.mzn-dropdown-item-card-description',
    );

    expect(description.classList).toContain('mzn-typography--body');
    expect(description.classList).not.toContain('mzn-typography--caption');
  });

  it('sizes only the checked icon, not the append icon', () => {
    const fixture = TestBed.createComponent(CardContentHost);

    fixture.detectChanges();

    const icons: HTMLElement[] = Array.from(
      fixture.nativeElement.querySelectorAll(
        '.mzn-dropdown-item-card-append-content .mzn-icon',
      ),
    );

    expect(
      icons.map((icon) => icon.classList.contains('mzn-icon--size')),
    ).toEqual([false, true]);
  });
});

describe('MznDropdownItemCard new API', () => {
  it('emits mouseEnter with hovered', () => {
    const fixture = TestBed.createComponent(CardHost);

    fixture.detectChanges();
    cards(fixture.nativeElement)[0].dispatchEvent(new MouseEvent('mouseenter'));

    expect(fixture.componentInstance.events).toEqual(['hovered', 'mouseEnter']);
  });

  it('keeps the previous click behaviour when toggleCheckedOnClick is unset', () => {
    const fixture = TestBed.createComponent(CardHost);

    fixture.detectChanges();
    cards(fixture.nativeElement)[0].click();

    expect(fixture.componentInstance.events).toEqual(['clicked']);
  });

  it('toggles on row click in multiple mode when toggleCheckedOnClick is true', () => {
    const fixture = TestBed.createComponent(CardHost);

    fixture.componentInstance.toggleCheckedOnClick.set(true);
    fixture.detectChanges();
    cards(fixture.nativeElement)[0].click();

    expect(fixture.componentInstance.events).toEqual([
      'checkedChange',
      'clicked',
    ]);
  });

  it('does not toggle in single mode even when toggleCheckedOnClick is true', () => {
    const fixture = TestBed.createComponent(CardHost);

    fixture.componentInstance.mode.set('single');
    fixture.componentInstance.toggleCheckedOnClick.set(true);
    fixture.detectChanges();
    cards(fixture.nativeElement)[0].click();

    expect(fixture.componentInstance.events).toEqual(['clicked']);
  });

  it('uses defaultChecked as uncontrolled state and toggles it', () => {
    const fixture = TestBed.createComponent(CardHost);

    fixture.componentInstance.defaultChecked.set(true);
    fixture.componentInstance.toggleCheckedOnClick.set(true);
    fixture.detectChanges();

    const li = cards(fixture.nativeElement)[0];

    expect(li.getAttribute('aria-selected')).toBe('true');

    li.click();
    fixture.detectChanges();

    expect(li.getAttribute('aria-selected')).toBe('false');
  });

  it('lets checked win over defaultChecked', () => {
    const fixture = TestBed.createComponent(CardHost);

    fixture.componentInstance.checked.set(false);
    fixture.componentInstance.defaultChecked.set(true);
    fixture.componentInstance.toggleCheckedOnClick.set(true);
    fixture.detectChanges();

    const li = cards(fixture.nativeElement)[0];

    expect(li.getAttribute('aria-selected')).toBe('false');

    li.click();
    fixture.detectChanges();

    expect(li.getAttribute('aria-selected')).toBe('false');
  });

  it('renders aria-label only when name differs from label', () => {
    const fixture = TestBed.createComponent(CardHost);

    fixture.detectChanges();

    const li = cards(fixture.nativeElement)[0];

    expect(li.hasAttribute('aria-label')).toBe(false);

    fixture.componentInstance.name.set('Accessible');
    fixture.detectChanges();

    expect(li.getAttribute('aria-label')).toBe('Accessible');
  });
});

describe('MznDropdownItem new API', () => {
  it('emits hover with the option index', () => {
    const fixture = TestBed.createComponent(ItemHost);

    fixture.detectChanges();
    cards(fixture.nativeElement)[1].dispatchEvent(new MouseEvent('mouseenter'));

    expect(fixture.componentInstance.hovers).toEqual([1]);
  });

  it('renders headerContent as the list header', () => {
    const fixture = TestBed.createComponent(ItemHost);

    fixture.componentInstance.useHeader.set(true);
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('.custom-header')?.textContent,
    ).toBe('Header');
  });

  it('emits select once per picked option', () => {
    const fixture = TestBed.createComponent(ItemHost);

    fixture.detectChanges();
    cards(fixture.nativeElement)[1].click();

    expect(fixture.componentInstance.selected).toEqual(['b']);
  });

  // Selecting text in a field fires a bubbling native `select`.
  it('keeps the native select of a header input away from (select)', () => {
    const fixture = TestBed.createComponent(ItemHost);

    fixture.componentInstance.useHeader.set(true);
    fixture.detectChanges();
    fixture.nativeElement
      .querySelector('.header-input')
      .dispatchEvent(new Event('select', { bubbles: true }));

    // A native event has no `id`, and toEqual([]) would accept [undefined].
    expect(fixture.componentInstance.selected).toHaveLength(0);
  });

  it('emits toggleExpand and expands internally when expandedNodes is unset', () => {
    const fixture = TestBed.createComponent(ItemHost);

    fixture.componentInstance.type.set('tree');
    fixture.componentInstance.options.set(TREE_OPTIONS);
    fixture.detectChanges();
    cards(fixture.nativeElement)[0].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.toggled).toEqual(['p']);
    expect(cards(fixture.nativeElement)).toHaveLength(3);
  });

  it('renders from controlled expandedNodes and does not expand internally', () => {
    const fixture = TestBed.createComponent(ItemHost);

    fixture.componentInstance.type.set('tree');
    fixture.componentInstance.options.set(TREE_OPTIONS);
    fixture.componentInstance.expandedNodes.set(new Set(['p']));
    fixture.detectChanges();

    expect(cards(fixture.nativeElement)).toHaveLength(3);

    cards(fixture.nativeElement)[0].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.toggled).toEqual(['p']);
    expect(cards(fixture.nativeElement)).toHaveLength(3);

    fixture.componentInstance.expandedNodes.set(new Set());
    fixture.detectChanges();

    expect(cards(fixture.nativeElement)).toHaveLength(1);
  });

  it('selects a tree leaf on row click in multiple mode only when toggleCheckedOnClick is true', () => {
    const fixture = TestBed.createComponent(ItemHost);

    fixture.componentInstance.type.set('tree');
    fixture.componentInstance.mode.set('multiple');
    fixture.componentInstance.options.set(TREE_OPTIONS);
    fixture.componentInstance.expandedNodes.set(new Set(['p']));
    fixture.detectChanges();

    cards(fixture.nativeElement)[1].click();
    expect(fixture.componentInstance.selected).toEqual([]);

    fixture.componentInstance.toggleCheckedOnClick.set(true);
    fixture.detectChanges();
    cards(fixture.nativeElement)[1].click();

    expect(fixture.componentInstance.selected).toEqual(['c1']);
  });
});

@Component({
  standalone: true,
  imports: [MznDropdownStatus],
  template: `
    <div mznDropdownStatus status="loading"></div>
    <div mznDropdownStatus status="empty"></div>
  `,
})
class DropdownStatusHostComponent {}

// React renders the status text with a default Typography, i.e. a <p>.
describe('MznDropdownStatus text (as React)', () => {
  it('should render the status text in a <p>', () => {
    TestBed.configureTestingModule({
      imports: [DropdownStatusHostComponent],
    });
    const fixture = TestBed.createComponent(DropdownStatusHostComponent);

    fixture.detectChanges();

    const texts = Array.from(
      fixture.nativeElement.querySelectorAll('.mzn-dropdown-status-text'),
    ) as HTMLElement[];

    expect(texts.map((text) => text.tagName)).toEqual(['P', 'P']);
    expect(texts.map((text) => text.textContent?.trim())).toEqual([
      'Loading...',
      'No matching options.',
    ]);
  });
});

@Component({
  imports: [MznDropdownItem],
  template: `
    <div
      mznDropdownItem
      [maxHeight]="maxHeight()"
      [options]="options"
      [scrollbarDefer]="false"
      [scrollbarDisabled]="scrollbarDisabled()"
      [scrollbarMaxWidth]="300"
      (leaveBottom)="events.push('leaveBottom')"
      (reachBottom)="events.push('reachBottom')"
      (scroll)="events.push('scroll:' + $event.scrollTop)"
    ></div>
  `,
})
class ScrollHost {
  readonly events: string[] = [];
  readonly maxHeight = signal<number | string | undefined>(120);
  readonly options: DropdownOption[] = [{ id: 'a', name: 'A' }];
  readonly scrollbarDisabled = signal(false);
}

describe('MznDropdownItem scrolling', () => {
  const wrapper = (root: HTMLElement): HTMLElement =>
    root.querySelector('.mzn-dropdown-list-wrapper') as HTMLElement;

  /** Gives an element a scroll geometry, which jsdom does not compute. */
  function scrollTo(el: HTMLElement, scrollTop: number): void {
    for (const [key, value] of Object.entries({
      clientHeight: 100,
      scrollHeight: 300,
      scrollTop,
    })) {
      Object.defineProperty(el, key, { configurable: true, value });
    }

    el.dispatchEvent(new Event('scroll'));
  }

  it('uses the custom scrollbar with maxHeight', () => {
    const fixture = TestBed.createComponent(ScrollHost);

    fixture.detectChanges();

    const el = wrapper(fixture.nativeElement);

    expect(el.classList).toContain('mzn-scrollbar');
    expect(el.style.maxHeight).toBe('120px');
    expect(el.style.maxWidth).toBe('300px');
  });

  it('scrolls natively with scrollbarDisabled, and not at all without maxHeight', () => {
    const fixture = TestBed.createComponent(ScrollHost);

    fixture.componentInstance.scrollbarDisabled.set(true);
    fixture.detectChanges();

    expect(wrapper(fixture.nativeElement).classList).not.toContain(
      'mzn-scrollbar',
    );

    fixture.componentInstance.maxHeight.set(undefined);
    fixture.detectChanges();

    expect(wrapper(fixture.nativeElement)).toBeNull();
  });

  it.each([false, true])(
    'reports scrolling and both edges (scrollbarDisabled: %s)',
    (disabled) => {
      const fixture = TestBed.createComponent(ScrollHost);

      fixture.componentInstance.scrollbarDisabled.set(disabled);
      fixture.detectChanges();

      const el = wrapper(fixture.nativeElement);
      const viewport = disabled
        ? el
        : (OverlayScrollbars(el)?.elements().viewport as HTMLElement);
      const { events } = fixture.componentInstance;

      scrollTo(viewport, 50);
      events.length = 0;
      scrollTo(viewport, 200);
      scrollTo(viewport, 120);

      expect(events).toEqual([
        'scroll:200',
        'reachBottom',
        'scroll:120',
        'leaveBottom',
      ]);
    },
  );
});
