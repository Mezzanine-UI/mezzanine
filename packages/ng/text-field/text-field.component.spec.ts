import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TextFieldSize } from '@mezzanine-ui/core/text-field';
import { MznTextField } from './text-field.component';

@Component({
  standalone: true,
  imports: [MznTextField],
  template: `
    <div
      mznTextField
      [active]="active"
      [clearable]="clearable"
      [disabled]="disabled"
      [error]="error"
      [forceShowClearable]="forceShowClearable"
      [fullWidth]="fullWidth"
      [hasPrefix]="hasPrefix"
      [hasSuffix]="hasSuffix"
      [readonly]="readonly"
      [size]="size"
      [warning]="warning"
      (clear)="onClear($event)"
      (cleared)="onCleared()"
    >
      <input [value]="inputValue" placeholder="test" />
    </div>
  `,
})
class TestHostComponent {
  active = false;
  clearable = false;
  disabled = false;
  error = false;
  forceShowClearable = false;
  fullWidth = true;
  hasPrefix = false;
  hasSuffix = false;
  inputValue = '';
  readonly = false;
  size: TextFieldSize = 'main';
  warning = false;
  onClear = jest.fn();
  onCleared = jest.fn();
}

@Component({
  standalone: true,
  imports: [MznTextField],
  template: `
    <div
      mznTextField
      [clearable]="true"
      [hasSuffix]="true"
      [hideSuffixWhenClearable]="true"
    >
      <input value="text" />
      <span suffix>kg</span>
    </div>
  `,
})
class TestOverlaySuffixHostComponent {}

@Component({
  standalone: true,
  imports: [MznTextField],
  template: `
    <div class="default" mznTextField><input /></div>
    <div class="static" mznTextField role="presentation"><input /></div>
    <div class="bound" mznTextField [attr.role]="role"><input /></div>
  `,
})
class TestRolesHostComponent {
  readonly role = 'group';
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
      fixture.nativeElement.querySelector('[mznTextField]')!,
  };
}

describe('MznTextField', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestHostComponent],
    });
  });

  it('should create', () => {
    const { getEl } = createFixture();

    expect(getEl()).toBeTruthy();
  });

  it('should apply host class', () => {
    const { getEl } = createFixture();

    expect(getEl().classList.contains('mzn-text-field')).toBe(true);
  });

  it('should default the host role to textbox and keep a consumer role', () => {
    const fixture = TestBed.createComponent(TestRolesHostComponent);

    fixture.detectChanges();

    const role = (name: string): string | null =>
      fixture.nativeElement.querySelector(`.${name}`).getAttribute('role');

    expect(role('default')).toBe('textbox');
    expect(role('static')).toBe('presentation');
    expect(role('bound')).toBe('group');
  });

  it('should apply main size class', () => {
    const { getEl } = createFixture();

    expect(getEl().classList.contains('mzn-text-field--main')).toBe(true);
  });

  it('should apply sub size class', () => {
    const { getEl } = createFixture({ size: 'sub' });

    expect(getEl().classList.contains('mzn-text-field--sub')).toBe(true);
  });

  it('should apply disabled class', () => {
    const { getEl } = createFixture({ disabled: true });

    expect(getEl().classList.contains('mzn-text-field--disabled')).toBe(true);
  });

  it('should apply error class', () => {
    const { getEl } = createFixture({ error: true });

    expect(getEl().classList.contains('mzn-text-field--error')).toBe(true);
  });

  it('should apply warning class', () => {
    const { getEl } = createFixture({ warning: true });

    expect(getEl().classList.contains('mzn-text-field--warning')).toBe(true);
  });

  it('should apply readonly class', () => {
    const { getEl } = createFixture({ readonly: true });

    expect(getEl().classList.contains('mzn-text-field--readonly')).toBe(true);
  });

  it('should apply full-width class', () => {
    const { getEl } = createFixture();

    expect(getEl().classList.contains('mzn-text-field--full-width')).toBe(true);
  });

  it('should apply active class', () => {
    const { getEl } = createFixture({ active: true });

    expect(getEl().classList.contains('mzn-text-field--active')).toBe(true);
  });

  it('should apply clearable class', () => {
    const { getEl } = createFixture({ clearable: true });

    expect(getEl().classList.contains('mzn-text-field--clearable')).toBe(true);
  });

  describe('slim gap', () => {
    it('should apply slim-gap class when both hasPrefix and hasSuffix are true', () => {
      const { getEl } = createFixture({ hasPrefix: true, hasSuffix: true });

      expect(getEl().classList.contains('mzn-text-field--slim-gap')).toBe(true);
    });

    it('should apply slim-gap class when clearable is true', () => {
      const { getEl } = createFixture({ clearable: true });

      expect(getEl().classList.contains('mzn-text-field--slim-gap')).toBe(true);
    });

    it('should not apply slim-gap class when only hasPrefix is true', () => {
      const { getEl } = createFixture({ hasPrefix: true });

      expect(getEl().classList.contains('mzn-text-field--slim-gap')).toBe(
        false,
      );
    });

    it('should not apply slim-gap class when only hasSuffix is true', () => {
      const { getEl } = createFixture({ hasSuffix: true });

      expect(getEl().classList.contains('mzn-text-field--slim-gap')).toBe(
        false,
      );
    });

    it('should not apply slim-gap class by default', () => {
      const { getEl } = createFixture();

      expect(getEl().classList.contains('mzn-text-field--slim-gap')).toBe(
        false,
      );
    });
  });

  describe('clear button focus (as React)', () => {
    // React's ClearActions get tabIndex={-1} and prevent the mousedown
    // default, so clearing never moves focus away from the input.
    const expectNonFocusable = (button: HTMLButtonElement): void => {
      const mousedown = new MouseEvent('mousedown', {
        bubbles: true,
        cancelable: true,
      });

      button.dispatchEvent(mousedown);

      expect(button.getAttribute('tabindex')).toBe('-1');
      expect(mousedown.defaultPrevented).toBe(true);
    };

    it('should keep the clear button out of focus', () => {
      const { getEl } = createFixture({ clearable: true });
      const button = getEl().querySelector(
        '.mzn-text-field__clear-icon',
      ) as HTMLButtonElement;

      expectNonFocusable(button);
    });

    it('should keep the suffix-overlay clear button out of focus', () => {
      TestBed.configureTestingModule({
        imports: [TestOverlaySuffixHostComponent],
      });
      const fixture = TestBed.createComponent(TestOverlaySuffixHostComponent);

      fixture.detectChanges();

      const button = fixture.nativeElement.querySelector(
        '.mzn-text-field__suffix .mzn-text-field__clear-icon',
      ) as HTMLButtonElement;

      expectNonFocusable(button);
    });
  });

  describe('clearing (clear icon visibility)', () => {
    const CLEARING = 'mzn-text-field--clearing';

    it('should hide the clear icon at rest even with forceShowClearable', () => {
      const { getEl } = createFixture({
        clearable: true,
        forceShowClearable: true,
      });

      expect(getEl().classList.contains(CLEARING)).toBe(false);
    });

    it('should hide the clear icon at rest on a disabled field with forceShowClearable', () => {
      const { getEl } = createFixture({
        clearable: true,
        disabled: true,
        forceShowClearable: true,
      });

      expect(getEl().classList.contains(CLEARING)).toBe(false);
    });

    it('should show the clear icon on hover with forceShowClearable and no value', () => {
      const { fixture, getEl } = createFixture({
        clearable: true,
        forceShowClearable: true,
      });

      getEl().dispatchEvent(new MouseEvent('mouseenter'));
      fixture.detectChanges();
      expect(getEl().classList.contains(CLEARING)).toBe(true);

      getEl().dispatchEvent(new MouseEvent('mouseleave'));
      fixture.detectChanges();
      expect(getEl().classList.contains(CLEARING)).toBe(false);
    });

    it('should show the clear icon on focus with forceShowClearable and no value', () => {
      const { fixture, getEl } = createFixture({
        clearable: true,
        forceShowClearable: true,
      });

      getEl().querySelector('input')!.dispatchEvent(new FocusEvent('focus'));
      fixture.detectChanges();
      expect(getEl().classList.contains(CLEARING)).toBe(true);
    });

    it('should not show the clear icon on hover without value or forceShowClearable', () => {
      const { fixture, getEl } = createFixture({ clearable: true });

      getEl().dispatchEvent(new MouseEvent('mouseenter'));
      fixture.detectChanges();
      expect(getEl().classList.contains(CLEARING)).toBe(false);
    });

    it('should show the clear icon on hover when the field has a value', () => {
      const { fixture, getEl } = createFixture({
        clearable: true,
        inputValue: 'abc',
      });

      getEl().dispatchEvent(new MouseEvent('mouseenter'));
      fixture.detectChanges();
      expect(getEl().classList.contains(CLEARING)).toBe(true);
    });

    it('should emit cleared when the clear icon is clicked', () => {
      const { fixture, getEl, host } = createFixture({
        clearable: true,
        forceShowClearable: true,
      });

      getEl().dispatchEvent(new MouseEvent('mouseenter'));
      fixture.detectChanges();
      (getEl().querySelector('button') as HTMLButtonElement).click();
      expect(host.onCleared).toHaveBeenCalledTimes(1);
    });

    it('should emit clear (React onClear) with the click event', () => {
      const { fixture, getEl, host } = createFixture({
        clearable: true,
        forceShowClearable: true,
      });

      getEl().dispatchEvent(new MouseEvent('mouseenter'));
      fixture.detectChanges();
      (getEl().querySelector('button') as HTMLButtonElement).click();
      expect(host.onClear).toHaveBeenCalledTimes(1);
      expect(host.onClear.mock.calls[0][0]).toBeInstanceOf(MouseEvent);
    });

    it('should not emit clear while disabled', () => {
      const { fixture, getEl, host } = createFixture({
        clearable: true,
        disabled: true,
        forceShowClearable: true,
      });

      getEl().dispatchEvent(new MouseEvent('mouseenter'));
      fixture.detectChanges();
      (getEl().querySelector('button') as HTMLButtonElement).click();
      expect(host.onClear).not.toHaveBeenCalled();
    });
  });

  it('should render projected input', () => {
    const { getEl } = createFixture();

    expect(getEl().querySelector('input')).toBeTruthy();
  });
});
