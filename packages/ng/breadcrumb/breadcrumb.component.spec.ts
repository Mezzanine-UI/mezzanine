import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DropdownOption } from '@mezzanine-ui/core/dropdown';
import { MznBreadcrumb, BreadcrumbItemData } from './breadcrumb.component';
import { MznBreadcrumbItem } from './breadcrumb-item.component';

@Component({
  standalone: true,
  imports: [MznBreadcrumb],
  template: `<div mznBreadcrumb [items]="items"></div>`,
})
class TestHostComponent {
  items: readonly BreadcrumbItemData[] = [
    { name: '首頁', href: '/' },
    { name: '產品', href: '/products' },
    { name: '目前頁面' },
  ];
}

function createFixture(overrides: Partial<TestHostComponent> = {}): {
  fixture: ComponentFixture<TestHostComponent>;
  host: TestHostComponent;
  getEl: () => HTMLElement;
} {
  const fixture = TestBed.createComponent(TestHostComponent);
  const host = fixture.componentInstance;

  Object.assign(host, overrides);
  fixture.detectChanges();

  return {
    fixture,
    host,
    getEl: (): HTMLElement =>
      fixture.nativeElement.querySelector('[mznBreadcrumb]')!,
  };
}

describe('MznBreadcrumb', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestHostComponent],
    });
  });

  it('should create', () => {
    const { getEl } = createFixture();

    expect(getEl()).toBeTruthy();
    expect(getEl().classList.contains('mzn-breadcrumb')).toBe(true);
  });

  it('should render only the ids its items were given', () => {
    const { getEl } = createFixture({
      items: [
        { id: 'home', name: '首頁', href: '/' },
        { name: '產品', href: '/products' },
        { name: '目前頁面' },
      ],
    });
    const ids = Array.from(
      getEl().querySelectorAll('.mzn-breadcrumb__item'),
      (item) => item.getAttribute('id'),
    );

    expect(ids).toEqual(['home', null, null]);
  });

  it('should list collapsed items that have no id', () => {
    const { fixture, getEl } = createFixture({
      items: ['A', 'B', 'C', 'D', 'E', 'F'].map((name) => ({ name })),
    });

    (getEl().querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();

    const text = document.body.textContent ?? '';

    expect(text).toContain('C');
    expect(text).toContain('D');
    expect(getEl().querySelector('[id="C"]')).toBeNull();
  });

  it('should have aria-label', () => {
    const { getEl } = createFixture();

    expect(getEl().getAttribute('aria-label')).toBe('Breadcrumb');
  });

  it('should render all items', () => {
    const { getEl } = createFixture();
    const items = getEl().querySelectorAll('[mznBreadcrumbItem]');

    expect(items).toHaveLength(3);
  });

  it('should render separator icons between items', () => {
    const { getEl } = createFixture();
    const icons = getEl().querySelectorAll('i[mznIcon]');

    expect(icons).toHaveLength(2);
  });

  it('should mark last item as current', () => {
    const { getEl } = createFixture();
    const items = getEl().querySelectorAll('[mznBreadcrumbItem]');
    const last = items[items.length - 1];

    expect(last.classList.contains('mzn-breadcrumb__item--current')).toBe(true);
  });

  it('should render links for non-current items', () => {
    const { getEl } = createFixture();
    const links = getEl().querySelectorAll('a');

    expect(links).toHaveLength(2);
    expect(links[0].getAttribute('href')).toBe('/');
  });

  it('should render span for current item', () => {
    const { getEl } = createFixture();
    const items = getEl().querySelectorAll('[mznBreadcrumbItem]');
    const last = items[items.length - 1];

    expect(last.querySelector('a')).toBeNull();
    expect(last.textContent).toContain('目前頁面');
  });
});

describe('MznBreadcrumbItem', () => {
  it('should create standalone', () => {
    TestBed.configureTestingModule({
      imports: [MznBreadcrumbItem],
    });

    const fixture = TestBed.createComponent(MznBreadcrumbItem);

    fixture.componentRef.setInput('name', '測試');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('測試');
  });
});

const options: DropdownOption[] = [
  { id: 'a', name: 'Alpha' },
  { id: 'b', name: 'Beta' },
];

const list = (): HTMLElement | null =>
  document.querySelector('.mzn-dropdown-list');

describe.each([
  ['in the breadcrumb', 'mzn-breadcrumb__item', false],
  ['in the overflow menu', 'mzn-breadcrumb__overflow-menu-item', true],
] as const)('a data item with a dropdown %s', (_, itemClass, collapsed) => {
  @Component({
    standalone: true,
    imports: [MznBreadcrumb],
    template: `
      <nav mznBreadcrumb [condensed]="condensed" [items]="items()"></nav>
    `,
  })
  class DropdownHostComponent {
    readonly condensed = collapsed;
    readonly items = signal<BreadcrumbItemData[]>([]);
  }

  const setup = (
    props: Partial<BreadcrumbItemData> = {},
  ): {
    click: () => void;
    detect: () => void;
    item: HTMLElement;
    trigger: HTMLButtonElement;
    update: (next: Partial<BreadcrumbItemData>) => void;
  } => {
    const fixture = TestBed.createComponent(DropdownHostComponent);
    const update = (next: Partial<BreadcrumbItemData>): void => {
      const item = { id: 'tab', name: 'Tab', options, ...next };

      fixture.componentInstance.items.set(
        collapsed
          ? [item, { name: 'Parent' }, { name: 'Current' }]
          : [{ name: 'Home' }, item],
      );
      fixture.detectChanges();
      fixture.detectChanges();
    };

    update(props);

    if (collapsed) {
      fixture.nativeElement.querySelector('button').click();
      fixture.detectChanges();
    }

    const trigger: HTMLButtonElement = fixture.nativeElement.querySelector(
      `.${itemClass} button`,
    );
    const detect = (): void => {
      fixture.detectChanges();
      fixture.detectChanges();
    };

    return {
      click: () => {
        trigger.click();
        detect();
      },
      detect,
      item: trigger.closest(`.${itemClass}`) as HTMLElement,
      trigger,
      update,
    };
  };

  afterEach(() => {
    TestBed.resetTestingModule();
    document
      .querySelectorAll('.cdk-overlay-container')
      .forEach((el) => el.replaceChildren());
  });

  const isExpanded = (item: HTMLElement): boolean =>
    item.classList.contains(`${itemClass}--expanded`);

  it('should put the id on the dropdown, not on the item', () => {
    const { item } = setup();

    expect(item.hasAttribute('id')).toBe(false);
    expect(item.firstElementChild?.id).toBe('tab');
    expect(item.firstElementChild?.classList).toContain('mzn-dropdown');
  });

  it('should keep its own state without `open`', () => {
    const { click, item } = setup();

    expect([isExpanded(item), !!list()]).toEqual([false, false]);
    click();
    expect([isExpanded(item), !!list()]).toEqual([true, true]);
    click();
    expect(isExpanded(item)).toBe(false);
  });

  it('should open and close the list with `open`', () => {
    const { item, update } = setup({ open: true });

    expect([isExpanded(item), !!list()]).toEqual([true, true]);
    update({ open: false });
    expect(isExpanded(item)).toBe(false);
  });

  it('should only ask to open while `open` is false', () => {
    const onClick = jest.fn();
    const onVisibilityChange = jest.fn();
    const { click, item } = setup({ onClick, onVisibilityChange, open: false });

    click();

    expect([isExpanded(item), !!list()]).toEqual([false, false]);
    expect(onVisibilityChange.mock.calls).toEqual([[true]]);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('should report opening, selecting and closing once each', () => {
    const calls: string[] = [];
    const { click, detect, item } = setup({
      onClick: () => calls.push('click'),
      onClose: () => calls.push('close'),
      onOpen: () => calls.push('open'),
      onSelect: (option) => calls.push(`select ${option.name}`),
      onVisibilityChange: (open) => calls.push(`visibility ${open}`),
    });

    click();
    expect(calls).toEqual(['click', 'visibility true', 'open']);

    calls.length = 0;
    (
      document.querySelectorAll('.mzn-dropdown-item-card')[1] as HTMLElement
    ).click();
    detect();

    expect(calls).toEqual(['select Beta', 'visibility false', 'close']);
    expect(isExpanded(item)).toBe(false);
  });

  it('should open with the arrow keys and close with Escape', () => {
    const { detect, item, trigger } = setup();
    const press = (key: string): void => {
      trigger.dispatchEvent(
        new KeyboardEvent('keydown', { bubbles: true, key }),
      );
      detect();
    };

    press('ArrowDown');
    expect(isExpanded(item)).toBe(true);
    press('Escape');
    expect(isExpanded(item)).toBe(false);
  });
});

describe('the overflow menu', () => {
  // ClickAwayService registers its document listeners on the next frame.
  const nextFrame = (): Promise<void> =>
    new Promise((resolve) => requestAnimationFrame(() => resolve()));

  it('should stay open on a click inside it and close on one outside', async () => {
    const fixture = TestBed.createComponent(MznBreadcrumb);

    fixture.componentRef.setInput('condensed', true);
    fixture.componentRef.setInput('items', [
      { name: 'Tab', options },
      { name: 'Parent' },
      { name: 'Current' },
    ]);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    const menu = (): HTMLElement | null =>
      host.querySelector('.mzn-breadcrumb__menu');

    host.querySelector('button')!.click();
    fixture.detectChanges();
    await nextFrame();
    expect(menu()).not.toBeNull();

    menu()!.querySelector('button')!.click();
    fixture.detectChanges();
    expect(menu()).not.toBeNull();
    expect(list()).not.toBeNull();

    document.body.click();
    fixture.detectChanges();
    expect(menu()).toBeNull();
  });
});

describe('MznBreadcrumbItem with options', () => {
  @Component({
    standalone: true,
    imports: [MznBreadcrumbItem],
    template: `
      <span
        mznBreadcrumbItem
        itemId="tab"
        name="Tab"
        [current]="true"
        [open]="open()"
        [options]="options"
        (itemClick)="calls.push('itemClick')"
        (select)="calls.push('select ' + $event.name)"
        (visibilityChange)="calls.push('visibility ' + $event)"
      ></span>
    `,
  })
  class ItemHostComponent {
    readonly calls: string[] = [];
    readonly open = signal<boolean | undefined>(undefined);
    readonly options = options;
  }

  afterEach(() => {
    TestBed.resetTestingModule();
    document
      .querySelectorAll('.cdk-overlay-container')
      .forEach((el) => el.replaceChildren());
  });

  it('should render and drive the dropdown', () => {
    const fixture = TestBed.createComponent(ItemHostComponent);
    const detect = (): void => {
      fixture.detectChanges();
      fixture.detectChanges();
    };

    detect();

    const item: HTMLElement = fixture.nativeElement.querySelector(
      '[mznBreadcrumbItem]',
    );
    const { calls } = fixture.componentInstance;

    expect(item.className).toBe(
      'mzn-breadcrumb__item mzn-breadcrumb__item--current',
    );
    expect(item.hasAttribute('id')).toBe(false);
    expect(item.firstElementChild?.id).toBe('tab');

    item.querySelector('button')!.click();
    detect();
    expect(item.classList).toContain('mzn-breadcrumb__item--expanded');

    (document.querySelector('.mzn-dropdown-item-card') as HTMLElement).click();
    detect();
    expect(item.classList).not.toContain('mzn-breadcrumb__item--expanded');
    expect(calls).toEqual([
      'itemClick',
      'visibility true',
      'select Alpha',
      'visibility false',
    ]);

    fixture.componentInstance.open.set(true);
    detect();
    expect(item.classList).toContain('mzn-breadcrumb__item--expanded');
  });
});
