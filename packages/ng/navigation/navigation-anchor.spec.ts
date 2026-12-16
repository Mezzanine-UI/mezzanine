import { Component, inject, Input, input, signal, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterLink } from '@angular/router';
import { HomeIcon } from '@mezzanine-ui/icons';
import { MznNavigation, NavigationItemConfig } from './navigation.component';
import { MznNavigationOption } from './navigation-option.component';

@Component({
  selector: 'a[storyAnchor]',
  template: '<ng-content />',
  host: { 'data-anchor': 'shared', '[attr.href]': 'href()' },
})
class SharedAnchorComponent {
  readonly href = input<string>();
}

@Component({
  selector: 'a[ownAnchor]',
  template: '<ng-content />',
  host: { 'data-anchor': 'own', '[attr.href]': 'href()' },
})
class OwnAnchorComponent {
  readonly href = input<string>();
}

// The example in navigation.mdx.
@Component({
  selector: 'a[appRouterAnchor]',
  template: '<ng-content />',
  hostDirectives: [RouterLink],
})
class RouterAnchorComponent {
  private readonly link = inject(RouterLink);
  private readonly router = inject(Router);

  @Input() set href(href: string) {
    this.link.routerLink = this.router.parseUrl(href);
  }
}

@Component({
  imports: [MznNavigation, MznNavigationOption],
  template: `
    <nav
      mznNavigation
      [collapsed]="collapsed()"
      [optionsAnchorComponent]="shared()"
      (collapseChange)="collapsed.set($event)"
      (optionClick)="clicks.push($event)"
    >
      <li
        mznNavigationOption
        [href]="href()"
        [icon]="icon()"
        [title]="title()"
        optionId="target"
      >
        <b navBadge>9</b>
      </li>
      <li
        mznNavigationOption
        [anchorComponent]="own()"
        href="/own"
        title="Own"
      ></li>
      <li mznNavigationOption title="NoHref"></li>
      <li mznNavigationOption title="Group" href="/group" [hasChildren]="true">
        <ng-container>
          <li mznNavigationOption title="Child" href="/child"></li>
        </ng-container>
      </li>
    </nav>
    <nav
      mznNavigation
      [items]="items"
      [optionsAnchorComponent]="shared()"
    ></nav>
  `,
})
class AnchorHostComponent {
  readonly clicks: unknown[] = [];
  readonly collapsed = signal(false);
  readonly href = signal('/orders?page=2#top');
  readonly icon = signal<typeof HomeIcon | undefined>(undefined);
  readonly items: readonly NavigationItemConfig[] = [
    { title: 'ItemShared', href: '/item-shared' },
    { anchorComponent: OwnAnchorComponent, title: 'ItemOwn', href: '/item' },
  ];
  readonly own = signal<Type<unknown> | undefined>(OwnAnchorComponent);
  readonly shared = signal<Type<unknown> | undefined>(SharedAnchorComponent);
  readonly title = signal('Orders');
}

describe('MznNavigation custom anchor component', () => {
  const setup = (
    overrides: { shared?: Type<unknown> } = {},
  ): {
    content: (id: string) => HTMLElement;
    fixture: ComponentFixture<AnchorHostComponent>;
    host: AnchorHostComponent;
  } => {
    const fixture = TestBed.createComponent(AnchorHostComponent);
    const host = fixture.componentInstance;

    if ('shared' in overrides) host.shared.set(overrides.shared);

    fixture.detectChanges();

    return {
      content: (id) =>
        fixture.nativeElement.querySelector(
          `li[data-id="${id}"] > .mzn-navigation-option__content`,
        ),
      fixture,
      host,
    };
  };

  /** Returns whether the click was taken over from the browser. */
  const click = (el: HTMLElement, init: MouseEventInit = {}): boolean => {
    let prevented = false;

    document.addEventListener(
      'click',
      (event) => {
        prevented = event.defaultPrevented;
        // jsdom cannot load another page.
        event.preventDefault();
      },
      { once: true },
    );
    el.dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        button: 0,
        cancelable: true,
        ...init,
      }),
    );

    return prevented;
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AnchorHostComponent],
      providers: [provideRouter([{ path: '**', children: [] }])],
    });
  });

  it('should keep the native anchor without one', () => {
    const { content } = setup({ shared: undefined });

    expect(content('target').tagName).toBe('A');
    expect(content('target').getAttribute('href')).toBe('/orders?page=2#top');
    expect(content('target').dataset['anchor']).toBeUndefined();
  });

  it('should render the shared component as the content element itself', () => {
    const { content } = setup();
    const anchor = content('target');

    expect(anchor.tagName).toBe('A');
    expect(anchor.dataset['anchor']).toBe('shared');
    expect(anchor.getAttribute('href')).toBe('/orders?page=2#top');
    expect(anchor.getAttribute('tabindex')).toBe('0');
    expect(anchor.classList).toContain('mzn-navigation-option--level-1');
    expect(anchor.textContent).toContain('Orders');
    expect(anchor.querySelector('[navBadge]')?.textContent).toBe('9');
  });

  it('should let anchorComponent win over the shared one', () => {
    const { content } = setup();

    expect(content('Own').dataset['anchor']).toBe('own');
  });

  it('should apply to items as well', () => {
    const { content } = setup();

    expect(content('ItemShared').dataset['anchor']).toBe('shared');
    expect(content('ItemOwn').dataset['anchor']).toBe('own');
  });

  it('should only replace leaf options with an href', () => {
    const { content } = setup();

    expect(content('NoHref').tagName).toBe('DIV');
    expect(content('Group').tagName).toBe('DIV');
  });

  it('should follow changes to the option', () => {
    const { content, fixture, host } = setup();
    const anchor = content('target');

    host.href.set('/b');
    host.icon.set(HomeIcon);
    host.title.set('Renamed');
    fixture.detectChanges();

    expect(content('target')).toBe(anchor);
    expect(anchor.getAttribute('href')).toBe('/b');
    expect(anchor.textContent).toContain('Renamed');
    expect(
      anchor.firstElementChild?.classList.contains(
        'mzn-navigation-option__icon',
      ),
    ).toBe(true);
  });

  it('should swap the element when the component changes', () => {
    const { content, fixture, host } = setup();
    const li = content('target').parentElement as HTMLElement;

    for (const shared of [OwnAnchorComponent, undefined]) {
      host.shared.set(shared);
      fixture.detectChanges();

      expect(content('target').dataset['anchor']).toBe(
        shared ? 'own' : undefined,
      );
      expect(li.querySelectorAll('a').length).toBe(1);
      expect(li.textContent?.trim()).toBe('Orders9');
    }
  });

  it('should activate, name and expand like the native anchor', () => {
    const { content, fixture, host } = setup();

    host.collapsed.set(true);
    fixture.detectChanges();

    expect(content('target').getAttribute('aria-label')).toBe('Orders');

    click(content('target'));
    fixture.detectChanges();

    expect(host.clicks).toEqual([['target']]);
    expect(host.collapsed()).toBe(false);
    expect(content('target').hasAttribute('aria-label')).toBe(false);
    expect(content('target').parentElement?.classList).toContain(
      'mzn-navigation-option--active',
    );
  });

  it('should detect a title that is cut off', () => {
    jest
      .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
      .mockReturnValue(200);
    jest
      .spyOn(HTMLElement.prototype, 'clientWidth', 'get')
      .mockReturnValue(100);
    jest.useFakeTimers();

    const { content, fixture } = setup();

    fixture.detectChanges();
    content('target').dispatchEvent(new MouseEvent('mouseenter'));
    jest.advanceTimersByTime(500);
    fixture.detectChanges();

    expect(document.querySelector('.mzn-tooltip')?.textContent).toContain(
      'Orders',
    );

    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  describe('with the Angular Router', () => {
    it('should navigate in place, keeping the query and the fragment', async () => {
      const { content, fixture, host } = setup({
        shared: RouterAnchorComponent,
      });

      expect(content('target').getAttribute('href')).toBe('/orders?page=2#top');

      const prevented = click(content('target'));

      await fixture.whenStable();

      expect(prevented).toBe(true);
      expect(TestBed.inject(Router).url).toBe('/orders?page=2#top');
      expect(host.clicks).toEqual([['target']]);
    });

    it('should follow a changed href', async () => {
      const { content, fixture, host } = setup({
        shared: RouterAnchorComponent,
      });

      host.href.set('/next');
      fixture.detectChanges();

      expect(content('target').getAttribute('href')).toBe('/next');

      click(content('target'));
      await fixture.whenStable();

      expect(TestBed.inject(Router).url).toBe('/next');
    });

    it('should leave a modified click to the browser', async () => {
      const { content, fixture } = setup({ shared: RouterAnchorComponent });
      const prevented = click(content('target'), { ctrlKey: true });

      await fixture.whenStable();

      expect(prevented).toBe(false);
      expect(TestBed.inject(Router).url).toBe('/');
    });
  });
});
