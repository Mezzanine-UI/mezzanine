import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { DropdownOption, DropdownType } from '@mezzanine-ui/core/dropdown';
import { MznDropdown } from './dropdown.component';

const MOCK_OPTIONS: DropdownOption[] = [
  { id: '1', name: 'Option 1' },
  { id: '2', name: 'Option 2' },
  { id: '3', name: 'Option 3' },
];

@Component({
  standalone: true,
  imports: [MznDropdown],
  template: `
    <button #anchor>Toggle</button>
    <div
      mznDropdown
      [anchor]="anchorRef()"
      [open]="open"
      [options]="options"
      [type]="type"
      [value]="value"
      [flip]="flip"
      (select)="onSelect($event)"
      (close)="open = false"
    ></div>
  `,
})
class TestHostComponent {
  readonly anchorRef = viewChild.required<ElementRef<HTMLElement>>('anchor');
  open = false;
  options = MOCK_OPTIONS;
  type: DropdownType = 'default';
  value = '';
  flip = false;
  lastSelected: DropdownOption | null = null;

  onSelect(option: DropdownOption): void {
    this.lastSelected = option;
    this.value = option.id;
  }
}

function createFixture<T>(component: new () => T): {
  fixture: ReturnType<typeof TestBed.createComponent<T>>;
  host: T;
} {
  const fixture = TestBed.createComponent(component);

  fixture.detectChanges();

  return { fixture, host: fixture.componentInstance };
}

describe('MznDropdown', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NoopAnimationsModule, TestHostComponent],
    });
  });

  it('should not render when closed', () => {
    createFixture(TestHostComponent);

    const list = document.querySelector<HTMLElement>('[role="listbox"]');

    expect(list).toBeFalsy();
  });

  it('should point aria-controls at the listbox without an explicit id', () => {
    const { fixture, host } = createFixture(TestHostComponent);

    host.open = true;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();

    const id = host.anchorRef().nativeElement.getAttribute('aria-controls');

    expect(document.querySelector('[role="listbox"]')?.id).toBe(id);
  });

  it('should render options when open', () => {
    const { fixture, host } = createFixture(TestHostComponent);

    host.open = true;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    fixture.detectChanges();

    const items = document.querySelectorAll<HTMLElement>('[role="option"]');

    expect(items.length).toBe(3);
  });

  it('should render options when open and flip is enabled', () => {
    const { fixture, host } = createFixture(TestHostComponent);

    host.open = true;
    host.flip = true;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    fixture.detectChanges();

    const items = document.querySelectorAll<HTMLElement>('[role="option"]');

    expect(items.length).toBe(3);
  });

  it('should display option names', () => {
    const { fixture, host } = createFixture(TestHostComponent);

    host.open = true;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    fixture.detectChanges();

    const items = document.querySelectorAll<HTMLElement>('[role="option"]');

    expect(items[0].textContent).toContain('Option 1');
    expect(items[1].textContent).toContain('Option 2');
  });

  it('should emit selected on option click', () => {
    const { fixture, host } = createFixture(TestHostComponent);

    host.open = true;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    fixture.detectChanges();

    const items = document.querySelectorAll<HTMLElement>('[role="option"]');

    items[1].click();
    fixture.detectChanges();

    expect(host.lastSelected?.id).toBe('2');
  });

  it('should mark selected option as active', () => {
    const { fixture, host } = createFixture(TestHostComponent);

    host.open = true;
    host.value = '1';
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    fixture.detectChanges();

    const activeItems = document.querySelectorAll(
      '.mzn-dropdown-item-card--active',
    );

    expect(activeItems.length).toBe(1);
  });
});

/**
 * `shift` maps onto the CDK overlay's `withPush`. jsdom has no layout, so the
 * anchor rect, the overlay size and the viewport are all mocked and the pane's
 * resolved offset is measured — the same shape as the React Dropdown test.
 */
@Component({
  standalone: true,
  imports: [MznDropdown],
  template: `
    <button #anchor>Toggle</button>
    <div
      mznDropdown
      [anchor]="anchorRef()"
      [open]="true"
      [options]="options"
      [shift]="shift()"
      placement="bottom-start"
    ></div>
  `,
})
class ShiftHostComponent {
  readonly anchorRef = viewChild.required<ElementRef<HTMLElement>>('anchor');
  readonly options = MOCK_OPTIONS;
  readonly shift = signal(false);
}

/** Leaves `[shift]` unbound so the input default applies. */
@Component({
  standalone: true,
  imports: [MznDropdown],
  template: `
    <button #anchor>Toggle</button>
    <div
      mznDropdown
      [anchor]="anchorRef()"
      [open]="true"
      [options]="options"
      placement="bottom-start"
    ></div>
  `,
})
class DefaultShiftHostComponent {
  readonly anchorRef = viewChild.required<ElementRef<HTMLElement>>('anchor');
  readonly options = MOCK_OPTIONS;
}

describe('MznDropdown Escape (#533)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NoopAnimationsModule, TestHostComponent],
    });
  });

  function openDropdown(): {
    anchor: HTMLElement;
    fixture: ReturnType<typeof TestBed.createComponent<TestHostComponent>>;
    host: TestHostComponent;
  } {
    const { fixture, host } = createFixture(TestHostComponent);

    host.open = true;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    fixture.detectChanges();

    return { anchor: host.anchorRef().nativeElement, fixture, host };
  }

  it('should close an open tree list without letting Escape reach document (#550)', () => {
    const { fixture, host } = createFixture(TestHostComponent);
    const documentKeyDown = jest.fn();

    host.type = 'tree';
    host.open = true;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    fixture.detectChanges();

    document.addEventListener('keydown', documentKeyDown);

    try {
      host
        .anchorRef()
        .nativeElement.dispatchEvent(
          new KeyboardEvent('keydown', { bubbles: true, key: 'Escape' }),
        );
    } finally {
      document.removeEventListener('keydown', documentKeyDown);
    }

    expect(host.open).toBe(false);
    expect(documentKeyDown).not.toHaveBeenCalled();
  });

  it('should close an open list with no options without letting Escape reach document (#550)', () => {
    const { fixture, host } = createFixture(TestHostComponent);
    const documentKeyDown = jest.fn();

    host.options = [];
    host.open = true;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    fixture.detectChanges();

    document.addEventListener('keydown', documentKeyDown);

    try {
      host
        .anchorRef()
        .nativeElement.dispatchEvent(
          new KeyboardEvent('keydown', { bubbles: true, key: 'Escape' }),
        );
    } finally {
      document.removeEventListener('keydown', documentKeyDown);
    }

    expect(host.open).toBe(false);
    expect(documentKeyDown).not.toHaveBeenCalled();
  });

  it('should close the open list without letting Escape reach document', () => {
    const { anchor, host } = openDropdown();
    const documentKeyDown = jest.fn();

    document.addEventListener('keydown', documentKeyDown);

    try {
      anchor.dispatchEvent(
        new KeyboardEvent('keydown', { bubbles: true, key: 'Escape' }),
      );
    } finally {
      document.removeEventListener('keydown', documentKeyDown);
    }

    expect(host.open).toBe(false);
    expect(documentKeyDown).not.toHaveBeenCalled();
  });
});

@Component({
  standalone: true,
  imports: [MznDropdown],
  template: `
    <div
      mznDropdown
      [anchor]="anchor"
      [open]="open()"
      [options]="options"
      [placement]="placement()"
      [shift]="false"
    >
      <button #anchor type="button">trigger</button>
    </div>
  `,
})
class PlacementHostComponent {
  readonly open = signal(true);
  readonly options: DropdownOption[] = [{ id: '1', name: 'One' }];
  readonly placement = signal<'bottom-start' | 'right-start'>('bottom-start');
}

describe('MznDropdown placement', () => {
  let rectSpy: jest.SpyInstance;

  beforeEach(() => {
    rectSpy = jest
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockImplementation(function mockRect(this: Element) {
        if (this.tagName === 'BUTTON') return new DOMRect(100, 100, 50, 20);
        if (this.classList.contains('cdk-overlay-pane')) {
          return new DOMRect(0, 0, 80, 60);
        }

        return new DOMRect();
      });
  });

  afterEach(() => {
    rectSpy.mockRestore();
  });

  it('uses a placement that changed after the first opening', () => {
    const fixture = TestBed.createComponent(PlacementHostComponent);
    const host = fixture.componentInstance;
    const paneLeft = (): string =>
      document.querySelector<HTMLElement>('.cdk-overlay-pane')!.style.left;

    fixture.detectChanges();
    expect(paneLeft()).toBe('100px');

    host.open.set(false);
    fixture.detectChanges();
    host.placement.set('right-start');
    host.open.set(true);
    fixture.detectChanges();

    // The anchor's right edge; the 4px gap sits in the pane's transform.
    expect(paneLeft()).toBe('150px');
  });
});

describe('MznDropdown shift', () => {
  const VIEWPORT_WIDTH = 1024;
  const MENU_WIDTH = 200;
  /** anchor pressed against the right edge — the menu would run past it */
  const ANCHOR_X = 900;

  const domRect = (x: number, y: number, width: number, height: number) =>
    ({
      x,
      y,
      width,
      height,
      top: y,
      left: x,
      right: x + width,
      bottom: y + height,
      toJSON: () => {},
    }) as DOMRect;

  let rectSpy: jest.SpyInstance;

  beforeEach(() => {
    Object.defineProperty(document.documentElement, 'clientWidth', {
      configurable: true,
      value: VIEWPORT_WIDTH,
    });
    Object.defineProperty(document.documentElement, 'clientHeight', {
      configurable: true,
      value: 768,
    });
    window.innerWidth = VIEWPORT_WIDTH;
    window.innerHeight = 768;

    rectSpy = jest
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockImplementation(function mockRect(this: Element) {
        if (this.tagName === 'BUTTON') return domRect(ANCHOR_X, 200, 32, 32);
        if (this.classList.contains('cdk-overlay-pane')) {
          return domRect(0, 0, MENU_WIDTH, 120);
        }

        return domRect(0, 0, 0, 0);
      });

    TestBed.configureTestingModule({
      imports: [
        NoopAnimationsModule,
        ShiftHostComponent,
        DefaultShiftHostComponent,
      ],
    });
  });

  afterEach(() => {
    rectSpy.mockRestore();
  });

  function readPaneLeft(): number {
    const pane = document.querySelector<HTMLElement>('.cdk-overlay-pane')!;

    expect(pane).toBeTruthy();

    return parseFloat(pane.style.left || '0');
  }

  function openAndReadPaneLeft(shift: boolean): number {
    const fixture = TestBed.createComponent(ShiftHostComponent);

    fixture.componentInstance.shift.set(shift);
    fixture.detectChanges();
    fixture.detectChanges();

    return readPaneLeft();
  }

  it('should push the menu back inside the viewport by default', () => {
    const fixture = TestBed.createComponent(DefaultShiftHostComponent);

    fixture.detectChanges();
    fixture.detectChanges();

    expect(readPaneLeft() + MENU_WIDTH).toBeLessThanOrEqual(VIEWPORT_WIDTH);
  });

  it('should push the menu back inside the viewport when shift is enabled', () => {
    const left = openAndReadPaneLeft(true);

    expect(left + MENU_WIDTH).toBeLessThanOrEqual(VIEWPORT_WIDTH);
  });

  it('should leave the menu at the anchor when shift is explicitly disabled', () => {
    const left = openAndReadPaneLeft(false);

    expect(left).toBe(ANCHOR_X);
  });
});

/** Inline dropdown whose header trigger is a native <button>. */
@Component({
  standalone: true,
  imports: [MznDropdown],
  template: `
    <div mznDropdown inputPosition="inside" [open]="false" [options]="options">
      <div mznDropdownHeader>
        <button aria-label="More" type="button"></button>
      </div>
    </div>
  `,
})
class InlineButtonTriggerHost {
  readonly options = MOCK_OPTIONS;
}

@Component({
  standalone: true,
  imports: [MznDropdown],
  template: `
    <div mznDropdown inputPosition="inside" [open]="open()" [options]="options">
      <div mznDropdownHeader><input /></div>
    </div>
  `,
})
class InlineFocusHostComponent {
  readonly open = signal(true);
  readonly options = MOCK_OPTIONS;
}

describe('MznDropdown inline focus', () => {
  it('takes no focus when it starts open, and moves it in when opened', async () => {
    const fixture = TestBed.createComponent(InlineFocusHostComponent);

    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(document.activeElement).toBe(document.body);

    fixture.componentInstance.open.set(false);
    fixture.detectChanges();
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(document.activeElement?.tagName).toBe('INPUT');

    fixture.nativeElement.remove();
  });
});

describe('MznDropdown inline trigger ARIA', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NoopAnimationsModule, InlineButtonTriggerHost],
    });
  });

  it('should keep button semantics on a native button trigger (#503)', async () => {
    const fixture = TestBed.createComponent(InlineButtonTriggerHost);

    fixture.detectChanges();
    await fixture.whenStable();
    await Promise.resolve();

    const trigger = fixture.nativeElement.querySelector(
      'button[aria-label="More"]',
    ) as HTMLButtonElement;

    expect(trigger.getAttribute('aria-haspopup')).toBe('listbox');
    expect(trigger.hasAttribute('role')).toBe(false);
    expect(trigger.hasAttribute('aria-autocomplete')).toBe(false);
  });
});

@Component({
  standalone: true,
  imports: [MznDropdown],
  template: `
    <div
      mznDropdown
      [anchor]="anchor"
      [customWidth]="customWidth"
      [open]="true"
      [options]="options"
      [sameWidth]="true"
    >
      <button #anchor type="button">trigger</button>
    </div>
  `,
})
class SameWidthHostComponent {
  customWidth: number | undefined = undefined;
  readonly options: DropdownOption[] = [{ id: '1', name: 'One' }];
}

describe('MznDropdown sameWidth', () => {
  const ANCHOR_WIDTH = 240;
  let rectSpy: jest.SpyInstance;

  beforeEach(() => {
    rectSpy = jest
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockImplementation(function mockRect(this: Element) {
        return new DOMRect(0, 0, this.tagName === 'BUTTON' ? ANCHOR_WIDTH : 0);
      });
  });

  afterEach(() => {
    rectSpy.mockRestore();
  });

  function open(customWidth?: number): {
    pane: HTMLElement;
    popper: HTMLElement;
  } {
    const fixture = TestBed.createComponent(SameWidthHostComponent);

    fixture.componentInstance.customWidth = customWidth;
    fixture.detectChanges();

    const popper = document.querySelector<HTMLElement>(
      '[data-mzn-dropdown-popper="true"]',
    )!;

    return {
      pane: popper.closest<HTMLElement>('.cdk-overlay-pane')!,
      popper,
    };
  }

  it('sizes the list to the trigger', () => {
    const { pane, popper } = open();

    expect(pane.style.width).toBe(`${ANCHOR_WIDTH}px`);
    expect(popper.style.width).toBe('100%');
  });

  it('lets customWidth win over sameWidth', () => {
    const { pane, popper } = open(300);

    expect(pane.style.width).toBe('300px');
    expect(popper.style.width).toBe('');
  });
});
