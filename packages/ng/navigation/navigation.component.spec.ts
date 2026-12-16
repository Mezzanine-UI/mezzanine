import { Component } from '@angular/core';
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

    // A leftover `title` would show the browser's own tooltip.
    expect(getEl().querySelectorAll('li[title], li[href]').length).toBe(0);
  });
});
