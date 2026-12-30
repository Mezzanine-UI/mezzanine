import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import type { DropdownOption } from '@mezzanine-ui/core/dropdown';
import { MznDropdown } from '@mezzanine-ui/ng/dropdown';
import { MZN_NAVIGATION_ACTIVATED } from './navigation-context';
import { MznNavigationUserMenu } from './navigation-user-menu.component';

@Component({
  standalone: true,
  imports: [MznNavigationUserMenu],
  template: `
    <div class="text" mznNavigationUserMenu>王小明</div>
    <div class="explicit" mznNavigationUserMenu aria-label="Account">
      王小明
    </div>
    <div class="element" mznNavigationUserMenu><b>王小明</b></div>
    <div class="empty" mznNavigationUserMenu></div>
  `,
})
class TestHostComponent {}

describe('MznNavigationUserMenu', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
  });

  const render = (): HTMLElement => {
    const fixture = TestBed.createComponent(TestHostComponent);

    fixture.detectChanges();
    fixture.detectChanges();

    return fixture.nativeElement as HTMLElement;
  };

  const trigger = (root: HTMLElement, cls: string): HTMLButtonElement =>
    root.querySelector(`.${cls} > .mzn-dropdown > button`) as HTMLButtonElement;

  // React NavigationUserMenu names its trigger after plain-text children, so
  // the button keeps a name while the collapsed navigation hides the user name.
  it('should label the trigger with plain-text projected content', () => {
    expect(trigger(render(), 'text').getAttribute('aria-label')).toBe('王小明');
  });

  it('should let an explicit aria-label win and keep it off the host', () => {
    const root = render();

    expect(trigger(root, 'explicit').getAttribute('aria-label')).toBe(
      'Account',
    );
    expect(root.querySelector('.explicit')!.hasAttribute('aria-label')).toBe(
      false,
    );
  });

  it('should leave the trigger unnamed for element content', () => {
    expect(trigger(render(), 'element').hasAttribute('aria-label')).toBe(false);
  });

  it("should fall back to 'User menu' when nothing is projected", () => {
    expect(trigger(render(), 'empty').getAttribute('aria-label')).toBe(
      'User menu',
    );
  });
});

@Component({
  standalone: true,
  imports: [MznNavigationUserMenu],
  template: `
    <div
      mznNavigationUserMenu
      listboxLabel="Account"
      [open]="open()"
      [options]="options"
      (close)="log.push('close')"
      (closed)="log.push('closed')"
      (opened)="log.push('opened')"
      (optionSelected)="log.push('optionSelected ' + $event.id)"
      (select)="log.push('select ' + $event.id)"
      (visibilityChange)="log.push('visibility ' + $event)"
      >王小明</div
    >
  `,
})
class InteractiveHostComponent {
  readonly log: string[] = [];
  readonly open = signal<boolean | undefined>(undefined);
  readonly options: DropdownOption[] = [
    { id: 'member', name: 'Member' },
    { id: 'logout', name: 'Log out' },
  ];
}

describe('MznNavigationUserMenu interaction', () => {
  let fixture: ComponentFixture<InteractiveHostComponent>;

  const host = (): HTMLElement =>
    fixture.nativeElement.querySelector('[mznNavigationUserMenu]');
  const button = (): HTMLButtonElement =>
    host().querySelector('button') as HTMLButtonElement;
  const expanded = (): string | null => button().getAttribute('aria-expanded');
  const options = (): HTMLElement[] =>
    Array.from(
      document.querySelectorAll(
        '[data-mzn-dropdown-popper="true"] [role="option"]',
      ),
    );
  const log = (): string[] => fixture.componentInstance.log;

  function create(collapsed = false): void {
    TestBed.configureTestingModule({
      imports: [InteractiveHostComponent],
      providers: [
        { provide: MZN_NAVIGATION_ACTIVATED, useValue: { collapsed } },
      ],
    });
    fixture = TestBed.createComponent(InteractiveHostComponent);
    fixture.detectChanges();
    fixture.detectChanges();
  }

  function click(el: HTMLElement): void {
    el.click();
    fixture.detectChanges();
  }

  function press(key: string): KeyboardEvent {
    const event = new KeyboardEvent('keydown', {
      bubbles: true,
      cancelable: true,
      key,
    });

    button().dispatchEvent(event);
    fixture.detectChanges();

    return event;
  }

  function tooltip(): string | null {
    jest.useFakeTimers();
    host()
      .querySelector('.mzn-navigation-user-menu__content')!
      .dispatchEvent(new MouseEvent('mouseenter'));
    jest.advanceTimersByTime(500);
    fixture.detectChanges();
    jest.useRealTimers();

    return document.querySelector('.mzn-tooltip')?.textContent?.trim() ?? null;
  }

  afterEach(() => {
    jest.useRealTimers();
    fixture.destroy();
    document.querySelectorAll('.mzn-tooltip').forEach((el) => el.remove());
  });

  it('wraps the button in the Dropdown root and adds no box of its own', () => {
    create();

    const root = host().firstElementChild as HTMLElement;

    expect(host().style.display).toBe('contents');
    expect(root.className).toBe('mzn-dropdown mzn-dropdown--outside');
    expect(button().parentElement).toBe(root);
    expect(button().hasAttribute('style')).toBe(false);
  });

  it('reports opening and closing through the button', () => {
    create();
    click(button());
    expect(expanded()).toBe('true');
    click(button());
    expect(expanded()).toBe('false');

    expect(log()).toEqual([
      'visibility true',
      'opened',
      'visibility false',
      'close',
      'closed',
    ]);
  });

  it('emits the picked option and closes', () => {
    create();
    click(button());
    log().length = 0;
    click(options()[1]);

    expect(expanded()).toBe('false');
    expect(log()).toEqual([
      'select logout',
      'optionSelected logout',
      'visibility false',
      'close',
      'closed',
    ]);
  });

  it.each(['ArrowDown', 'ArrowUp'])('opens on %s while closed', (key) => {
    create();

    expect(press(key).defaultPrevented).toBe(true);
    expect(expanded()).toBe('true');
  });

  it('closes on Escape', () => {
    create();
    click(button());
    press('Escape');

    expect(expanded()).toBe('false');
  });

  it('follows a controlled open and only asks for changes', () => {
    create();
    fixture.componentInstance.open.set(false);
    fixture.detectChanges();
    click(button());

    expect(expanded()).toBe('false');
    expect(log()).toEqual(['visibility true']);

    fixture.componentInstance.open.set(true);
    fixture.detectChanges();

    expect(expanded()).toBe('true');
    expect(log()).toEqual(['visibility true', 'opened']);
  });

  it('passes Dropdown inputs through', () => {
    create();
    click(button());

    expect(
      document.querySelector('[role="listbox"]')!.getAttribute('aria-label'),
    ).toBe('Account');
  });

  it('shows the user name in a tooltip while collapsed', () => {
    create(true);

    expect(tooltip()).toBe('王小明');
  });

  it('shows no tooltip while the name is visible in full', () => {
    create();

    expect(tooltip()).toBeNull();
  });

  it('shows no tooltip while the menu is open', () => {
    create(true);
    click(button());

    expect(tooltip()).toBeNull();
  });
});

@Component({
  standalone: true,
  imports: [MznDropdown, MznNavigationUserMenu],
  template: `
    <div class="unset" mznNavigationUserMenu>王小明</div>
    <div
      class="set"
      mznNavigationUserMenu
      inputPosition="inside"
      [isMatchInputValue]="true"
      [scrollbarDefer]="false"
      [scrollbarDisabled]="true"
      [scrollbarMaxWidth]="240"
      [scrollbarOptions]="scrollbarOptions"
      >王小明</div
    >
    <div class="dropdown" mznDropdown [anchor]="anchor"
      ><button #anchor type="button">Dropdown</button></div
    >
  `,
})
class DropdownInputsHostComponent {
  readonly scrollbarOptions = { scrollbars: { autoHide: 'never' } } as const;
}

describe('MznNavigationUserMenu Dropdown inputs', () => {
  const NAMES = [
    'inputPosition',
    'isMatchInputValue',
    'scrollbarDefer',
    'scrollbarDisabled',
    'scrollbarMaxWidth',
    'scrollbarOptions',
  ] as const;

  let fixture: ComponentFixture<DropdownInputsHostComponent>;

  /** The six inputs of the MznDropdown matched by the selector. */
  const dropdownInputs = (selector: string): unknown[] => {
    const dropdown = fixture.debugElement
      .query(By.css(selector))
      .injector.get(MznDropdown);

    return NAMES.map((name) => dropdown[name]());
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [DropdownInputsHostComponent] });
    fixture = TestBed.createComponent(DropdownInputsHostComponent);
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('forwards all six', () => {
    expect(dropdownInputs('.set > .mzn-dropdown')).toEqual([
      'inside',
      true,
      false,
      true,
      240,
      fixture.componentInstance.scrollbarOptions,
    ]);
  });

  it("keeps MznDropdown's defaults while unset", () => {
    expect(dropdownInputs('.unset > .mzn-dropdown')).toEqual(
      dropdownInputs('.dropdown'),
    );
  });
});
