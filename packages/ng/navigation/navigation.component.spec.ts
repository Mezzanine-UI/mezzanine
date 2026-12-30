import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MznNavigation, NavigationItemConfig } from './navigation.component';
import { MznNavigationOption } from './navigation-option.component';
import { MznNavigationHeader } from './navigation-header.component';
import { MznNavigationFooter } from './navigation-footer.component';
import { MznNavigationOptionCategory } from './navigation-option-category.component';

@Component({
  standalone: true,
  imports: [
    MznNavigation,
    MznNavigationOption,
    MznNavigationHeader,
    MznNavigationFooter,
    MznNavigationOptionCategory,
  ],
  template: `
    <div mznNavigation [collapsed]="collapsed">
      <div mznNavigationHeader>
        <span title>App</span>
      </div>
      <li mznNavigationOption title="首頁" href="/"></li>
      <li mznNavigationOption title="設定" [hasChildren]="true">
        <ng-container>
          <li mznNavigationOption title="一般" href="/settings/general"></li>
        </ng-container>
      </li>
      <li mznNavigationOptionCategory title="管理">
        <ng-container>
          <li mznNavigationOption title="使用者" href="/users"></li>
        </ng-container>
      </li>
      <div mznNavigationFooter>
        <span>Footer</span>
      </div>
    </div>
  `,
})
class TestHostComponent {
  collapsed = false;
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
      fixture.nativeElement.querySelector('[mznNavigation]')!,
  };
}

describe('MznNavigation', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestHostComponent],
    });
  });

  it('should create', () => {
    const { getEl } = createFixture();

    expect(getEl()).toBeTruthy();
    expect(getEl().classList.contains('mzn-navigation')).toBe(true);
  });

  it('should apply expand class by default', () => {
    const { getEl } = createFixture();

    expect(getEl().classList.contains('mzn-navigation--expand')).toBe(true);
  });

  it('should apply collapsed class', () => {
    const { getEl } = createFixture({ collapsed: true });

    expect(getEl().classList.contains('mzn-navigation--collapsed')).toBe(true);
  });

  it('should render header', () => {
    const { getEl } = createFixture();

    expect(getEl().querySelector('[mznNavigationHeader]')).toBeTruthy();
  });

  it('should render footer', () => {
    const { getEl } = createFixture();

    expect(getEl().querySelector('[mznNavigationFooter]')).toBeTruthy();
    expect(getEl().textContent).toContain('Footer');
  });

  it('should render options', () => {
    const { getEl } = createFixture();
    const options = getEl().querySelectorAll('li[mznNavigationOption]');

    // 首頁, 設定, 一般(子), 使用者(分類內)
    expect(options.length).toBeGreaterThanOrEqual(3);
  });

  it('should render option category', () => {
    const { getEl } = createFixture();
    const category = getEl().querySelector('li[mznNavigationOptionCategory]');

    expect(category).toBeTruthy();
    expect(category?.textContent).toContain('管理');
  });

  it('should apply basic class for leaf options', () => {
    const { getEl } = createFixture();
    const homeOption = getEl().querySelector('li[data-id="首頁"]');

    expect(homeOption?.classList.contains('mzn-navigation-option--basic')).toBe(
      true,
    );
  });

  it('should not show children of collapsed group option', () => {
    const { getEl } = createFixture();
    const settingsOption = getEl().querySelector('li[data-id="設定"]');

    // Children should not be visible when not open
    expect(settingsOption?.querySelector('ul')).toBeNull();
  });

  it('should toggle group option on click', () => {
    const { fixture, getEl } = createFixture();
    const settingsOption = getEl().querySelector('li[data-id="設定"]');
    const trigger = settingsOption?.querySelector(
      '.mzn-navigation-option__content',
    ) as HTMLElement;

    trigger?.click();
    fixture.detectChanges();

    expect(settingsOption?.querySelector('ul')).toBeTruthy();
  });

  it('should activate option on click', () => {
    const { fixture, getEl } = createFixture();
    const homeOption = getEl().querySelector('li[data-id="首頁"]');
    const trigger = homeOption?.querySelector(
      '.mzn-navigation-option__content',
    ) as HTMLElement;

    trigger?.click();
    fixture.detectChanges();

    expect(
      homeOption?.classList.contains('mzn-navigation-option--active'),
    ).toBe(true);
  });
  it('should not claim menuitem anywhere in the navigation', () => {
    const { getEl } = createFixture();

    // `menuitem` requires a menu/menubar/group ancestor Navigation never
    // renders, and promises a keyboard model this component does not have.
    expect(getEl().querySelectorAll('[role="menuitem"]').length).toBe(0);
  });

  it('should render a leaf option with href as a real anchor', () => {
    const { getEl } = createFixture();
    const home = getEl().querySelector('li[data-id="首頁"]')!;
    const content = home.querySelector('.mzn-navigation-option__content')!;

    // Mirrors React NavigationOption: a leaf with an href is a link and carries
    // the native link role rather than role="button".
    expect(content.tagName).toBe('A');
    expect(content.getAttribute('href')).toBe('/');
    expect(content.getAttribute('role')).toBeNull();
  });

  it('should expose a group option trigger as a button', () => {
    const { getEl } = createFixture();
    const settings = getEl().querySelector('li[data-id="設定"]')!;
    const content = settings.querySelector('.mzn-navigation-option__content')!;

    expect(content.tagName).toBe('DIV');
    expect(content.getAttribute('role')).toBe('button');
  });

  it('should still project the badge slot in the anchor form', () => {
    const { getEl } = createFixture();
    const home = getEl().querySelector('li[data-id="首頁"]')!;

    // The badge slot is a selected <ng-content>; stamping the shared template
    // into two branches must not drop it.
    expect(
      home.querySelector('.mzn-navigation-option__title')?.textContent,
    ).toBe('首頁');
  });

  it('should keep native list semantics on the option category', () => {
    const { getEl } = createFixture();
    const category = getEl().querySelector(
      '.mzn-navigation-option-category',
    ) as HTMLElement;

    expect(category.getAttribute('role')).toBeNull();
    expect(category.tagName).toBe('LI');
  });

  it('should label the nested option list with the category title', () => {
    const { getEl } = createFixture();
    const category = getEl().querySelector(
      '.mzn-navigation-option-category',
    ) as HTMLElement;
    const nestedList = category.querySelector('ul') as HTMLElement;
    const labelledBy = nestedList.getAttribute('aria-labelledby');

    expect(labelledBy).toBeTruthy();
    expect(category.querySelector(`#${labelledBy}`)?.textContent).toBe('管理');
  });
  it('should name the collapse toggle and report its state', () => {
    const { getEl } = createFixture();
    const toggle = getEl().querySelector(
      '.mzn-navigation-icon-button',
    ) as HTMLElement;

    expect(toggle.getAttribute('aria-label')).toBe('Toggle navigation');
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
  });

  it('should report aria-expanded on a group option', () => {
    const { fixture, getEl } = createFixture();
    const settings = getEl().querySelector('li[data-id="設定"]')!;
    const content = settings.querySelector(
      '.mzn-navigation-option__content',
    ) as HTMLElement;

    expect(content.getAttribute('aria-expanded')).toBe('false');

    content.click();
    fixture.detectChanges();

    expect(content.getAttribute('aria-expanded')).toBe('true');
  });

  it('should not put aria-expanded on a leaf option', () => {
    const { getEl } = createFixture();
    const home = getEl().querySelector('li[data-id="首頁"]')!;
    const content = home.querySelector(
      '.mzn-navigation-option__content',
    ) as HTMLElement;

    expect(content.getAttribute('aria-expanded')).toBeNull();
  });
});

@Component({
  standalone: true,
  imports: [MznNavigation],
  template: `<nav mznNavigation></nav><div mznNavigation></div>`,
})
class NavigationHostsComponent {}

// React renders a bare <nav>; its implicit role is already navigation.
describe('MznNavigation role (as React)', () => {
  it('should leave the implicit role to a <nav> host and keep it on others', () => {
    TestBed.configureTestingModule({ imports: [NavigationHostsComponent] });
    const fixture = TestBed.createComponent(NavigationHostsComponent);

    fixture.detectChanges();

    const [nav, div] = Array.from(
      fixture.nativeElement.querySelectorAll('[mznNavigation]'),
    ) as HTMLElement[];

    expect(nav.hasAttribute('role')).toBe(false);
    expect(div.getAttribute('role')).toBe('navigation');
  });
});

/** Every element child of every `<ul>` must be an `<li>`. */
function nonListItems(root: HTMLElement): string[] {
  return Array.from(root.querySelectorAll('ul > *'))
    .filter((el) => el.tagName !== 'LI')
    .map((el) => el.tagName);
}

@Component({
  standalone: true,
  imports: [MznNavigation],
  template: `<nav mznNavigation [items]="items"></nav>`,
})
class NavigationItemsComponent {
  readonly items: readonly NavigationItemConfig[] = [
    {
      title: '設定',
      children: [{ title: '一般', children: [{ title: '語言' }] }],
    },
    {
      type: 'category',
      title: '管理',
      children: [{ title: '使用者', children: [{ title: '角色' }] }],
    },
  ];
}

describe('MznNavigation list structure (as React)', () => {
  it('should host options and categories on the <li> itself', () => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
    const { getEl } = createFixture();
    const option = getEl().querySelector('li[mznNavigationOption]')!;
    const category = getEl().querySelector('li[mznNavigationOptionCategory]')!;

    expect(option.classList.contains('mzn-navigation-option')).toBe(true);
    expect(option.getAttribute('data-id')).toBe('首頁');
    expect(category.classList.contains('mzn-navigation-option-category')).toBe(
      true,
    );
    expect(getEl().querySelectorAll('li > li').length).toBe(0);
  });

  it('should only put <li> in its lists when options are projected', () => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
    const { fixture, getEl } = createFixture();

    (
      getEl().querySelector(
        'li[data-id="設定"] > .mzn-navigation-option__content',
      ) as HTMLElement
    ).click();
    fixture.detectChanges();

    expect(getEl().querySelector('li[data-id="一般"]')).toBeTruthy();
    expect(nonListItems(getEl())).toEqual([]);
  });

  it('should only put <li> in its lists when options come from items', () => {
    TestBed.configureTestingModule({ imports: [NavigationItemsComponent] });
    const fixture = TestBed.createComponent(NavigationItemsComponent);
    const el = fixture.nativeElement as HTMLElement;

    fixture.detectChanges();

    for (const key of ['設定', '一般', '使用者']) {
      (
        el.querySelector(
          `li[data-id="${key}"] > .mzn-navigation-option__content`,
        ) as HTMLElement
      ).click();
      fixture.detectChanges();
    }

    expect(el.querySelector('li[data-id="語言"]')).toBeTruthy();
    expect(el.querySelector('li[data-id="角色"]')).toBeTruthy();
    expect(nonListItems(el)).toEqual([]);
  });

  it('should not leave native title or href attributes on the <li>', () => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
    const { getEl } = createFixture();

    // A leftover `title` would show the browser tooltip next to MznTooltip.
    expect(getEl().querySelectorAll('li[title], li[href]').length).toBe(0);
  });
});

describe('MznNavigationOption tooltip and name (as React)', () => {
  const shownTooltip = (): HTMLElement | undefined =>
    Array.from(document.querySelectorAll<HTMLElement>('[role="tooltip"]')).find(
      (el) => el.style.display !== 'none',
    );

  const contentOf = (el: HTMLElement, key: string): HTMLElement =>
    el.querySelector(
      `li[data-id="${key}"] > .mzn-navigation-option__content`,
    ) as HTMLElement;

  const mockTitleWidth = (scrollWidth: number, clientWidth: number): void => {
    jest
      .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
      .mockReturnValue(scrollWidth);
    jest
      .spyOn(HTMLElement.prototype, 'clientWidth', 'get')
      .mockReturnValue(clientWidth);
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    document.querySelectorAll('[role="tooltip"]').forEach((el) => el.remove());
  });

  it('should name the options by their full title while collapsed', () => {
    const { getEl } = createFixture({ collapsed: true });

    expect(contentOf(getEl(), '首頁').getAttribute('aria-label')).toBe('首頁');
    expect(contentOf(getEl(), '設定').getAttribute('aria-label')).toBe('設定');
  });

  it('should leave the name to the visible title while expanded', () => {
    const { getEl } = createFixture();

    expect(contentOf(getEl(), '首頁').hasAttribute('aria-label')).toBe(false);
    expect(contentOf(getEl(), '設定').hasAttribute('aria-label')).toBe(false);
  });

  it.each(['首頁', '設定'])(
    'should show the title of %s in a tooltip while collapsed',
    (key) => {
      const { getEl } = createFixture({ collapsed: true });

      contentOf(getEl(), key).dispatchEvent(new MouseEvent('mouseenter'));

      expect(shownTooltip()?.textContent).toContain(key);
    },
  );

  it('should not show a tooltip while expanded and the title fits', () => {
    const { getEl } = createFixture();

    contentOf(getEl(), '首頁').dispatchEvent(new MouseEvent('mouseenter'));

    expect(shownTooltip()).toBeUndefined();
  });

  it('should show a tooltip while expanded when the title is cut off', () => {
    mockTitleWidth(200, 100);
    const { fixture, getEl } = createFixture();

    fixture.detectChanges();
    contentOf(getEl(), '首頁').dispatchEvent(new MouseEvent('mouseenter'));

    expect(shownTooltip()?.textContent).toContain('首頁');
  });
});

describe('MznNavigationOption sub-option transition (as React)', () => {
  const wrapperOf = (el: HTMLElement): HTMLElement | null =>
    el.querySelector('.mzn-navigation-option__children-wrapper');

  const clickSettings = (
    fixture: ComponentFixture<TestHostComponent>,
    el: HTMLElement,
  ): void => {
    (
      el.querySelector(
        'li[data-id="設定"] > .mzn-navigation-option__content',
      ) as HTMLElement
    ).click();
    fixture.detectChanges();
  };

  beforeEach(() => {
    jest.useFakeTimers();
    jest
      .spyOn(HTMLElement.prototype, 'clientHeight', 'get')
      .mockReturnValue(100);
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('should unfold the sub-options and unmount them after folding', () => {
    const { fixture, getEl } = createFixture();

    expect(wrapperOf(getEl())).toBeNull();

    clickSettings(fixture, getEl());

    expect(wrapperOf(getEl())?.style.transition).toContain('height');

    jest.advanceTimersByTime(1000);
    fixture.detectChanges();

    expect(wrapperOf(getEl())?.style.height).toBe('auto');

    clickSettings(fixture, getEl());

    expect(wrapperOf(getEl())?.style.height).toBe('0px');

    jest.advanceTimersByTime(1000);
    fixture.detectChanges();

    expect(wrapperOf(getEl())).toBeNull();
  });

  it('should keep the same element when reopened while folding', () => {
    const { fixture, getEl } = createFixture();

    clickSettings(fixture, getEl());
    jest.advanceTimersByTime(1000);
    fixture.detectChanges();

    const wrapper = wrapperOf(getEl());

    clickSettings(fixture, getEl());
    jest.advanceTimersByTime(50);
    clickSettings(fixture, getEl());
    jest.advanceTimersByTime(1000);
    fixture.detectChanges();

    expect(wrapperOf(getEl())).toBe(wrapper);
    expect(wrapper?.style.height).toBe('auto');
  });

  it('should not render the sub-options while the navigation is collapsed', () => {
    const { fixture, getEl, host } = createFixture();

    clickSettings(fixture, getEl());

    expect(wrapperOf(getEl())).not.toBeNull();

    host.collapsed = true;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();

    expect(wrapperOf(getEl())).toBeNull();

    // Closed while the navigation is collapsed: nothing is left to fold.
    clickSettings(fixture, getEl());
    host.collapsed = false;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();

    expect(wrapperOf(getEl())).toBeNull();
  });
});

@Component({
  standalone: true,
  imports: [MznNavigation, MznNavigationOption],
  template: `
    <nav mznNavigation>
      <li
        mznNavigationOption
        title="A"
        [defaultOpen]="defaultOpen()"
        [hasChildren]="true"
      >
        <ng-container>
          <li mznNavigationOption title="A1"></li>
        </ng-container>
      </li>
      <li mznNavigationOption title="B" [hasChildren]="true">
        <ng-container>
          <li mznNavigationOption title="B1"></li>
        </ng-container>
      </li>
    </nav>
    <nav mznNavigation [items]="items"></nav>
  `,
})
class DefaultOpenComponent {
  readonly defaultOpen = signal(true);
  readonly items: readonly NavigationItemConfig[] = [
    { title: 'C', defaultOpen: true, children: [{ title: 'C1' }] },
  ];
}

describe('MznNavigationOption defaultOpen (as React)', () => {
  const setup = (): {
    fixture: ComponentFixture<DefaultOpenComponent>;
    option: (key: string) => HTMLElement | null;
  } => {
    TestBed.configureTestingModule({ imports: [DefaultOpenComponent] });
    const fixture = TestBed.createComponent(DefaultOpenComponent);

    fixture.detectChanges();

    return {
      fixture,
      option: (key) =>
        fixture.nativeElement.querySelector(`li[data-id="${key}"]`),
    };
  };

  const isOpen = (option: HTMLElement | null): string | null | undefined =>
    option
      ?.querySelector('.mzn-navigation-option__content')
      ?.getAttribute('aria-expanded');

  it('should start open, whether projected or given through items', () => {
    const { option } = setup();

    expect(isOpen(option('A'))).toBe('true');
    expect(option('A1')).not.toBeNull();
    expect(isOpen(option('C'))).toBe('true');
    expect(option('C1')).not.toBeNull();
  });

  it('should start closed without it', () => {
    const { option } = setup();

    expect(isOpen(option('B'))).toBe('false');
    expect(option('B1')).toBeNull();
  });

  it('should only set the initial state', () => {
    const { fixture, option } = setup();

    (
      option('A')?.querySelector(
        '.mzn-navigation-option__content',
      ) as HTMLElement
    ).click();
    fixture.detectChanges();

    expect(isOpen(option('A'))).toBe('false');

    fixture.componentInstance.defaultOpen.set(false);
    fixture.detectChanges();
    fixture.componentInstance.defaultOpen.set(true);
    fixture.detectChanges();

    expect(isOpen(option('A'))).toBe('false');
  });
});

@Component({
  standalone: true,
  imports: [MznNavigation, MznNavigationHeader],
  template: `
    <nav mznNavigation [collapsed]="collapsed()">
      <header
        id="logo"
        mznNavigationHeader
        title="Mezzanine"
        (brandClick)="brandClicks = brandClicks + 1"
      >
        <img alt="" src="" />
      </header>
    </nav>
    <nav mznNavigation [collapsed]="collapsed()">
      <header id="no-logo" mznNavigationHeader title="Mezzanine"></header>
    </nav>
    <nav mznNavigation>
      <header id="hidden-logo" mznNavigationHeader title="Mezzanine">
        @if (showLogo()) {
          <img alt="" src="" />
        }
      </header>
    </nav>
  `,
})
class BrandAreaComponent {
  readonly collapsed = signal(false);
  readonly showLogo = signal(false);
  brandClicks = 0;
}

describe('MznNavigationHeader brand area (as React)', () => {
  const setup = (
    collapsed = false,
  ): {
    fixture: ComponentFixture<BrandAreaComponent>;
    find: (id: string, part: string) => HTMLElement | null;
    header: (id: string) => HTMLElement;
    toggle: (collapsed: boolean) => void;
    wait: (ms: number) => void;
  } => {
    TestBed.configureTestingModule({ imports: [BrandAreaComponent] });
    const fixture = TestBed.createComponent(BrandAreaComponent);
    const header = (id: string): HTMLElement =>
      fixture.nativeElement.querySelector(`#${id}`) as HTMLElement;

    fixture.componentInstance.collapsed.set(collapsed);
    fixture.detectChanges();

    return {
      fixture,
      find: (id, part) =>
        header(id).querySelector(`.mzn-navigation-header__${part}`),
      header,
      toggle: (value): void => {
        fixture.componentInstance.collapsed.set(value);
        fixture.detectChanges();
      },
      wait: (ms): void => {
        jest.advanceTimersByTime(ms);
        fixture.detectChanges();
      },
    };
  };

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should be a button when brandClick is bound', () => {
    const { find, fixture } = setup();
    const content = find('logo', 'content')!;

    expect(content.tagName).toBe('BUTTON');
    expect(content.getAttribute('type')).toBe('button');

    content.click();

    expect(fixture.componentInstance.brandClicks).toBe(1);
  });

  it('should be a span when brandClick is not bound', () => {
    const { find } = setup();

    expect(find('no-logo', 'content')!.tagName).toBe('SPAN');
  });

  it('should render the logo wrapper and its class only with a logo', () => {
    const { find, header } = setup();
    const hasChildrenClass = 'mzn-navigation-header--has-children';

    expect(header('logo').classList).toContain(hasChildrenClass);
    expect(
      find('logo', 'children-wrapper')!.querySelector('img'),
    ).not.toBeNull();

    expect(header('no-logo').classList).not.toContain(hasChildrenClass);
    expect(find('no-logo', 'children-wrapper')).toBeNull();
    expect(find('no-logo', 'title')!.textContent).toBe('Mezzanine');
  });

  it('should keep the logo wrapper for a logo inside a false @if', () => {
    const { find, fixture } = setup();

    expect(find('hidden-logo', 'children-wrapper')).not.toBeNull();

    fixture.componentInstance.showLogo.set(true);
    fixture.detectChanges();

    expect(
      find('hidden-logo', 'children-wrapper')!.querySelector('img'),
    ).not.toBeNull();
  });

  it('should not mount the title when it starts collapsed with a logo', () => {
    const { find } = setup(true);

    expect(find('logo', 'title')).toBeNull();
  });

  it('should show the first character when collapsed without a logo', () => {
    const { find } = setup(true);

    expect(find('no-logo', 'title')!.textContent).toBe('M');
  });

  it('should unmount the title once it has faded out, and mount it again', () => {
    const { find, toggle, wait } = setup();

    toggle(true);

    expect(find('logo', 'title')).not.toBeNull();

    wait(1000);

    expect(find('logo', 'title')).toBeNull();
    expect(find('no-logo', 'title')).not.toBeNull();

    toggle(false);

    expect(find('logo', 'title')!.textContent).toBe('Mezzanine');
  });

  it('should keep the title when it expands again during the fade', () => {
    const { find, toggle, wait } = setup();

    toggle(true);
    wait(50);
    toggle(false);
    wait(1000);

    expect(find('logo', 'title')!.textContent).toBe('Mezzanine');
  });
});
