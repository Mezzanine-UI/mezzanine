import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { DropdownOption } from '@mezzanine-ui/core/dropdown';
import { MznModal } from '@mezzanine-ui/ng/modal';
import { MznSelect } from './select.component';

const MOCK_OPTIONS: DropdownOption[] = [
  { id: 'apple', name: 'Apple' },
  { id: 'banana', name: 'Banana' },
  { id: 'cherry', name: 'Cherry' },
];

@Component({
  standalone: true,
  imports: [MznSelect, FormsModule],
  template: `
    <div
      mznSelect
      [options]="options"
      [(ngModel)]="selected"
      [flip]="flip"
      placeholder="Choose"
    ></div>
  `,
})
class TestHostComponent {
  options = MOCK_OPTIONS;
  selected = '';
  flip = false;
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

@Component({
  standalone: true,
  imports: [MznModal, MznSelect],
  template: `
    <div mznModal modalType="standard" [open]="open" (closed)="onClosed()">
      <div mznSelect [options]="options" placeholder="Pick one"></div>
    </div>
  `,
})
class ModalHostComponent {
  closedCount = 0;
  open = true;
  options = MOCK_OPTIONS;

  onClosed(): void {
    this.closedCount += 1;
  }
}

describe('MznSelect', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NoopAnimationsModule, TestHostComponent],
    });
  });

  it('should render the trigger', () => {
    const { fixture } = createFixture(TestHostComponent);
    const trigger = fixture.nativeElement.querySelector('.mzn-select-trigger');

    expect(trigger).toBeTruthy();
  });

  it('should show placeholder when no value', () => {
    const { fixture } = createFixture(TestHostComponent);
    const input = fixture.nativeElement.querySelector(
      '.mzn-select-trigger__input',
    ) as HTMLInputElement;

    expect(input.getAttribute('placeholder')).toBe('Choose');
  });

  it('should use the selected name as the placeholder in single mode', async () => {
    const { fixture } = createFixture(TestHostComponent, { selected: 'apple' });

    await fixture.whenStable();
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector(
      '.mzn-select-trigger__input',
    ) as HTMLInputElement;

    expect(input.getAttribute('placeholder')).toBe('Apple');
  });

  it('should open dropdown on click', () => {
    const { fixture } = createFixture(TestHostComponent);
    const trigger = fixture.nativeElement.querySelector('.mzn-select-trigger');

    trigger.click();
    fixture.detectChanges();
    fixture.detectChanges();

    const listbox = document.querySelector<HTMLElement>('[role="listbox"]');

    expect(listbox).toBeTruthy();
  });

  it('should render options in dropdown', () => {
    const { fixture } = createFixture(TestHostComponent);
    const trigger = fixture.nativeElement.querySelector('.mzn-select-trigger');

    trigger.click();
    fixture.detectChanges();
    fixture.detectChanges();

    const items = document.querySelectorAll<HTMLElement>('[role="option"]');

    expect(items.length).toBe(3);
  });

  it('should open dropdown when flip is enabled', () => {
    const { fixture } = createFixture(TestHostComponent, { flip: true });

    const trigger = fixture.nativeElement.querySelector('.mzn-select-trigger');

    trigger.click();
    fixture.detectChanges();
    fixture.detectChanges();

    const listbox = document.querySelector<HTMLElement>('[role="listbox"]');

    expect(listbox).toBeTruthy();
  });

  it('should select option and close', async () => {
    const { fixture, host } = createFixture(TestHostComponent);

    await fixture.whenStable();

    const trigger = fixture.nativeElement.querySelector('.mzn-select-trigger');

    trigger.click();
    fixture.detectChanges();
    fixture.detectChanges();

    const items = document.querySelectorAll<HTMLElement>('[role="option"]');

    items[1].click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(host.selected).toBe('banana');
  });

  it('should display selected option name', async () => {
    const { fixture, host } = createFixture(TestHostComponent);

    await fixture.whenStable();

    host.selected = 'apple';
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector(
      '.mzn-select-trigger__input',
    ) as HTMLInputElement;

    expect(input.value).toBe('Apple');
  });

  describe('combobox ARIA (#506)', () => {
    @Component({
      standalone: true,
      imports: [MznSelect],
      template: `
        <div mznSelect aria-label="Pick a fruit" [options]="options"></div>
      `,
    })
    class AriaHostComponent {
      options = MOCK_OPTIONS;
    }

    const getInput = (root: HTMLElement): HTMLInputElement =>
      root.querySelector('.mzn-select-trigger__input') as HTMLInputElement;

    it('should expose aria-expanded / aria-controls on the input', () => {
      const { fixture } = createFixture(TestHostComponent);
      const root = fixture.nativeElement as HTMLElement;
      const input = getInput(root);

      expect(input.getAttribute('role')).toBe('combobox');
      expect(input.getAttribute('aria-expanded')).toBe('false');
      expect(input.getAttribute('aria-controls')).toBeTruthy();

      (root.querySelector('.mzn-select-trigger') as HTMLElement).click();
      fixture.detectChanges();
      fixture.detectChanges();

      expect(input.getAttribute('aria-expanded')).toBe('true');
    });

    it('should keep only one combobox', () => {
      const { fixture } = createFixture(TestHostComponent);
      const root = fixture.nativeElement as HTMLElement;

      expect(root.querySelectorAll('[role="combobox"]')).toHaveLength(1);
      expect(
        root.querySelector('.mzn-select-trigger')?.getAttribute('role'),
      ).toBe('presentation');
    });

    it('should forward Select-level aria-label to the input', () => {
      TestBed.configureTestingModule({ imports: [AriaHostComponent] });

      const { fixture } = createFixture(AriaHostComponent);
      const root = fixture.nativeElement as HTMLElement;

      expect(getInput(root).getAttribute('aria-label')).toBe('Pick a fruit');
      expect(
        root.querySelector('[mznSelect]')?.hasAttribute('aria-label'),
      ).toBe(false);
    });
  });
});

describe('MznSelect open list', () => {
  // ClickAwayService registers its document listeners on the next frame.
  const nextFrame = (): Promise<void> =>
    new Promise((resolve) => requestAnimationFrame(() => resolve()));
  const options = (): NodeListOf<HTMLElement> =>
    document.querySelectorAll<HTMLElement>('[role="option"]');

  async function open(
    inputs: Record<string, unknown> = {},
  ): Promise<ComponentFixture<MznSelect>> {
    const fixture = TestBed.createComponent(MznSelect);

    Object.entries({ options: MOCK_OPTIONS, ...inputs }).forEach(
      ([name, value]) => fixture.componentRef.setInput(name, value),
    );
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.mzn-select-trigger').click();
    fixture.detectChanges();
    await nextFrame();

    return fixture;
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MznSelect, NoopAnimationsModule],
    });
  });

  it('should stay open while options are picked in multiple mode, from the first opening on', async () => {
    const fixture = await open({ mode: 'multiple' });

    options()[0].click();
    fixture.detectChanges();
    options()[1].click();
    fixture.detectChanges();

    expect(options()).toHaveLength(3);
    expect(
      [...options()].map((option) => option.getAttribute('aria-selected')),
    ).toEqual(['true', 'true', 'false']);
  });

  it('should close on a click outside in multiple mode', async () => {
    const fixture = await open({ mode: 'multiple' });

    document.body.click();
    fixture.detectChanges();

    expect(options()).toHaveLength(0);
  });

  it('should fill the width of the overlay, which follows the trigger', async () => {
    await open();

    const pane = document.querySelector('.cdk-overlay-pane')!;

    expect((pane.firstElementChild as HTMLElement).style.width).toBe('100%');
  });

  it('should only wrap the options in a scroll container with `menuMaxHeight`', async () => {
    const wrapper = (): HTMLElement | null =>
      document.querySelector('.mzn-dropdown-list-wrapper');
    const fixture = await open();

    expect(options()).toHaveLength(3);
    expect(wrapper()).toBeNull();

    fixture.componentRef.setInput('menuMaxHeight', 200);
    fixture.detectChanges();

    expect(options()).toHaveLength(3);
    expect(wrapper()?.style.maxHeight).toBe('200px');
  });
});

describe('MznSelect inside a Modal (#533)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NoopAnimationsModule, ModalHostComponent],
    });
  });

  it('should close only the open list on the first Escape, then the Modal on the second', () => {
    const { fixture, host } = createFixture(ModalHostComponent);
    const trigger = document.querySelector<HTMLElement>('.mzn-select-trigger');
    const pressEscape = (): void => {
      trigger?.dispatchEvent(
        new KeyboardEvent('keydown', { bubbles: true, key: 'Escape' }),
      );
      fixture.detectChanges();
    };

    expect(trigger).toBeTruthy();

    trigger?.click();
    fixture.detectChanges();
    fixture.detectChanges();

    expect(document.querySelectorAll('[role="option"]').length).toBe(3);

    pressEscape();

    expect(host.closedCount).toBe(0);
    expect(document.querySelectorAll('[role="option"]').length).toBe(0);

    pressEscape();

    expect(host.closedCount).toBe(1);
  });

  it('should close only the open list on Escape when it has no options (#550)', () => {
    const { fixture, host } = createFixture(ModalHostComponent, {
      options: [],
    });
    const trigger = document.querySelector<HTMLElement>('.mzn-select-trigger');
    const expanded = (): string | null | undefined =>
      document.querySelector('[aria-expanded]')?.getAttribute('aria-expanded');
    const pressEscape = (): void => {
      trigger?.dispatchEvent(
        new KeyboardEvent('keydown', { bubbles: true, key: 'Escape' }),
      );
      fixture.detectChanges();
    };

    trigger?.click();
    fixture.detectChanges();
    fixture.detectChanges();

    expect(expanded()).toBe('true');

    pressEscape();

    expect(host.closedCount).toBe(0);
    expect(expanded()).toBe('false');

    pressEscape();

    expect(host.closedCount).toBe(1);
  });
});
