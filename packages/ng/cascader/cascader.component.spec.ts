import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { cascaderClasses as classes } from '@mezzanine-ui/core/cascader';

import { MznCascader } from './cascader.component';
import { CascaderOption } from './cascader-option';

const MOCK_OPTIONS: CascaderOption[] = [
  {
    id: '1',
    name: 'Option 1',
    children: [
      {
        id: '1-1',
        name: 'Option 1-1',
        children: [
          { id: '1-1-1', name: 'Option 1-1-1' },
          { id: '1-1-2', name: 'Option 1-1-2' },
        ],
      },
      { id: '1-2', name: 'Option 1-2' },
    ],
  },
  { id: '2', name: 'Option 2' },
  { id: '3', name: 'Option 3', disabled: true },
];

@Component({
  standalone: true,
  imports: [MznCascader],
  template: `
    <div
      mznCascader
      [clearable]="clearable()"
      [defaultValue]="defaultValue()"
      [disabled]="disabled()"
      [fullWidth]="fullWidth()"
      [globalPortal]="false"
      [options]="options()"
      [placeholder]="placeholder()"
      [value]="value()"
      (blur)="onBlur()"
      (change)="onChange($event)"
      (focus)="onFocus()"
      (valueChange)="onValueChange($event)"
    ></div>
  `,
})
class TestHostComponent {
  readonly clearable = signal(false);
  readonly defaultValue = signal<CascaderOption[] | undefined>(undefined);
  readonly disabled = signal(false);
  readonly fullWidth = signal(false);
  readonly options = signal<CascaderOption[]>(MOCK_OPTIONS);
  readonly placeholder = signal<string | undefined>(undefined);
  readonly value = signal<CascaderOption[] | undefined>(undefined);

  onBlur = jest.fn();
  onChange = jest.fn();
  onFocus = jest.fn();
  onValueChange = jest.fn();
}

function createFixture(): {
  fixture: ComponentFixture<TestHostComponent>;
  host: TestHostComponent;
  getHost: () => HTMLElement;
  getTrigger: () => HTMLElement;
  getTriggerInput: () => HTMLInputElement;
  getPanels: () => HTMLElement | null;
  getPanelItems: (panelIndex: number) => NodeListOf<HTMLElement>;
} {
  const fixture = TestBed.createComponent(TestHostComponent);

  fixture.detectChanges();

  const host = fixture.componentInstance;

  return {
    fixture,
    host,
    getHost: (): HTMLElement =>
      fixture.nativeElement.querySelector(`.${classes.host}`)!,
    getTrigger: (): HTMLElement =>
      fixture.nativeElement.querySelector('[mznSelectTrigger]')!,
    // The trigger renders an <input>: the placeholder lives on the attribute
    // and the selected label on `value`, never on textContent.
    getTriggerInput: (): HTMLInputElement =>
      fixture.nativeElement.querySelector('[mznSelectTrigger] input')!,
    // Panels are portalled into the CDK overlay container on document.body,
    // not under the fixture.
    getPanels: (): HTMLElement | null =>
      document.querySelector(`.${classes.dropdownPanels}`),
    getPanelItems: (panelIndex: number): NodeListOf<HTMLElement> => {
      const panels = document.querySelectorAll(`.${classes.panel}`);

      return (
        panels[panelIndex]?.querySelectorAll(`.${classes.item}`) ??
        ([] as unknown as NodeListOf<HTMLElement>)
      );
    },
  };
}

describe('MznCascader', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();
  });

  it('should create with host class', () => {
    const { getHost } = createFixture();

    expect(getHost().classList.contains(classes.host)).toBe(true);
  });

  it('should render placeholder when no value', () => {
    const { host, fixture, getTriggerInput } = createFixture();

    host.placeholder.set('請選擇');
    fixture.detectChanges();

    expect(getTriggerInput().getAttribute('placeholder')).toBe('請選擇');
  });

  it('should display selected value path', () => {
    const { host, fixture, getTriggerInput } = createFixture();

    host.value.set([
      MOCK_OPTIONS[0],
      MOCK_OPTIONS[0].children![0],
      MOCK_OPTIONS[0].children![0].children![0],
    ]);
    fixture.detectChanges();

    expect(getTriggerInput().value).toBe(
      'Option 1 / Option 1-1 / Option 1-1-1',
    );
    expect(getTriggerInput().getAttribute('placeholder')).toBe('');
  });

  it('should open dropdown on click', () => {
    const { fixture, getTrigger, getPanels } = createFixture();

    expect(getPanels()).toBeNull();

    getTrigger().click();
    fixture.detectChanges();

    expect(getPanels()).not.toBeNull();
  });

  it('should render cascader panels', () => {
    const { fixture, getTrigger, getPanelItems } = createFixture();

    getTrigger().click();
    fixture.detectChanges();

    const items = getPanelItems(0);

    expect(items.length).toBe(MOCK_OPTIONS.length);
    expect(items[0].textContent).toContain('Option 1');
    expect(items[1].textContent).toContain('Option 2');
  });

  it('should select leaf option', () => {
    const { fixture, host, getTrigger, getPanelItems } = createFixture();

    getTrigger().click();
    fixture.detectChanges();

    // Click "Option 2" (leaf)
    getPanelItems(0)[1].click();
    fixture.detectChanges();

    expect(host.onValueChange).toHaveBeenCalledWith([MOCK_OPTIONS[1]]);
  });

  it('should expand non-leaf option', () => {
    const { fixture, getTrigger, getPanelItems } = createFixture();

    getTrigger().click();
    fixture.detectChanges();

    // Click "Option 1" (has children)
    getPanelItems(0)[0].click();
    fixture.detectChanges();

    const secondPanelItems = getPanelItems(1);

    expect(secondPanelItems.length).toBe(2);
    expect(secondPanelItems[0].textContent).toContain('Option 1-1');
    expect(secondPanelItems[1].textContent).toContain('Option 1-2');
  });

  it('should apply fullWidth class', () => {
    const { host, fixture, getHost } = createFixture();

    expect(getHost().classList.contains(classes.hostFullWidth)).toBe(false);

    host.fullWidth.set(true);
    fixture.detectChanges();

    expect(getHost().classList.contains(classes.hostFullWidth)).toBe(true);
  });

  it('should apply disabled state', () => {
    const { host, fixture, getTrigger, getPanels } = createFixture();

    host.disabled.set(true);
    fixture.detectChanges();

    getTrigger().click();
    fixture.detectChanges();

    expect(getPanels()).toBeNull();
  });

  it('should close dropdown after selecting a leaf option', () => {
    const { fixture, getTrigger, getPanelItems, getPanels } = createFixture();

    getTrigger().click();
    fixture.detectChanges();

    getPanelItems(0)[1].click();
    fixture.detectChanges();

    expect(getPanels()).toBeNull();
  });

  describe('collapsed path title', () => {
    const offsetWidth = Object.getOwnPropertyDescriptor(
      HTMLElement.prototype,
      'offsetWidth',
    );
    const clientWidth = Object.getOwnPropertyDescriptor(
      Element.prototype,
      'clientWidth',
    );

    afterEach(() => {
      if (offsetWidth) {
        Object.defineProperty(
          HTMLElement.prototype,
          'offsetWidth',
          offsetWidth,
        );
      }
      if (clientWidth) {
        Object.defineProperty(Element.prototype, 'clientWidth', clientWidth);
      }
    });

    const selectDeepPath = (host: TestHostComponent): void => {
      host.value.set([
        MOCK_OPTIONS[0],
        MOCK_OPTIONS[0].children![0],
        MOCK_OPTIONS[0].children![0].children![0],
      ]);
    };

    it('sets title to the full path on the input when the path is collapsed, as React', async () => {
      // jsdom has no layout: make the measured path wider than the input.
      Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
        configurable: true,
        get: () => 500,
      });
      Object.defineProperty(Element.prototype, 'clientWidth', {
        configurable: true,
        get: () => 100,
      });

      const { host, fixture, getTriggerInput } = createFixture();

      selectDeepPath(host);
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(getTriggerInput().value).toBe('Option 1 / ... / Option 1-1-1');
      expect(getTriggerInput().getAttribute('title')).toBe(
        'Option 1 / Option 1-1 / Option 1-1-1',
      );
    });

    it('sets no title while the whole path fits', async () => {
      const { host, fixture, getTriggerInput } = createFixture();

      selectDeepPath(host);
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(getTriggerInput().hasAttribute('title')).toBe(false);
    });
  });

  describe('clearable (mirrors React isForceClearable)', () => {
    const selectPath = (host: TestHostComponent): void => {
      host.value.set([MOCK_OPTIONS[0], MOCK_OPTIONS[0].children![1]]);
    };

    const getClearButton = (
      fixture: ComponentFixture<TestHostComponent>,
    ): HTMLButtonElement | null =>
      fixture.nativeElement.querySelector('.mzn-text-field__clear-icon');

    it('renders the clear button when clearable with a value', () => {
      const { host, fixture } = createFixture();

      host.clearable.set(true);
      selectPath(host);
      fixture.detectChanges();

      expect(getClearButton(fixture)).toBeTruthy();
    });

    it('renders no clear button without a value, when disabled or not clearable', () => {
      const { host, fixture } = createFixture();

      host.clearable.set(true);
      fixture.detectChanges();
      expect(getClearButton(fixture)).toBeNull();

      selectPath(host);
      host.disabled.set(true);
      fixture.detectChanges();
      expect(getClearButton(fixture)).toBeNull();

      host.disabled.set(false);
      host.clearable.set(false);
      fixture.detectChanges();
      expect(getClearButton(fixture)).toBeNull();
    });

    it('emits an empty path when clicked', () => {
      const { host, fixture } = createFixture();

      host.clearable.set(true);
      selectPath(host);
      fixture.detectChanges();

      getClearButton(fixture)!.click();
      fixture.detectChanges();

      // `value` is controlled by the host, so the emit is the contract.
      expect(host.onValueChange).toHaveBeenCalledWith([]);
    });

    it('closes an open panel when cleared, as React', () => {
      const { host, fixture, getTrigger, getPanels } = createFixture();

      host.clearable.set(true);
      selectPath(host);
      fixture.detectChanges();

      getTrigger().click();
      fixture.detectChanges();
      expect(getPanels()).toBeTruthy();

      getClearButton(fixture)!.click();
      fixture.detectChanges();

      expect(getPanels()).toBeNull();
    });
  });

  describe('React-named outputs and defaultValue', () => {
    it('emits focus on open, change + blur on leaf select', () => {
      const { fixture, host, getTrigger, getPanelItems } = createFixture();

      getTrigger().click();
      fixture.detectChanges();

      expect(host.onFocus).toHaveBeenCalledTimes(1);

      getPanelItems(0)[1].click();
      fixture.detectChanges();

      expect(host.onChange).toHaveBeenCalledWith([MOCK_OPTIONS[1]]);
      expect(host.onValueChange).toHaveBeenCalledWith([MOCK_OPTIONS[1]]);
      expect(host.onBlur).toHaveBeenCalledTimes(1);
    });

    it('does not forward the native change of the inner input', () => {
      const { getTriggerInput, host } = createFixture();

      getTriggerInput().dispatchEvent(new Event('change', { bubbles: true }));

      expect(host.onChange).not.toHaveBeenCalled();
    });

    it('renders defaultValue and updates it internally while value is unset', () => {
      const { fixture, host, getTrigger, getTriggerInput, getPanelItems } =
        createFixture();

      host.defaultValue.set([MOCK_OPTIONS[1]]);
      fixture.detectChanges();

      expect(getTriggerInput().value).toBe('Option 2');

      getTrigger().click();
      fixture.detectChanges();
      getPanelItems(0)[0].click();
      fixture.detectChanges();
      getPanelItems(1)[1].click();
      fixture.detectChanges();

      expect(getTriggerInput().value).toBe('Option 1 / Option 1-2');
    });

    it('closes on a click elsewhere, but not on one in its panels', async () => {
      const { fixture, getTrigger, getPanelItems } = createFixture();
      const nextFrame = (): Promise<void> =>
        new Promise((resolve) => {
          requestAnimationFrame(() => resolve());
        });
      const cascader = fixture.debugElement.query(By.directive(MznCascader))
        .componentInstance as MznCascader;
      const onBlur = jest.fn();

      cascader.blur.subscribe(onBlur);
      getTrigger().click();
      fixture.detectChanges();
      await nextFrame();

      getPanelItems(0)[0].click();
      fixture.detectChanges();
      expect(cascader.isOpen()).toBe(true);

      document.body.click();
      fixture.detectChanges();
      expect(cascader.isOpen()).toBe(false);
      expect(onBlur).toHaveBeenCalledTimes(1);
    });

    it('lets value win over defaultValue', () => {
      const { fixture, host, getTriggerInput } = createFixture();

      host.defaultValue.set([MOCK_OPTIONS[1]]);
      host.value.set([MOCK_OPTIONS[0], MOCK_OPTIONS[0].children![1]]);
      fixture.detectChanges();

      expect(getTriggerInput().value).toBe('Option 1 / Option 1-2');
    });
  });
});
