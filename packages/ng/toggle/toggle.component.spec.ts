import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MznFormField } from '@mezzanine-ui/ng/form';
import { MznToggle } from './toggle.component';

@Component({
  standalone: true,
  imports: [MznToggle, FormsModule],
  template: ` <div mznToggle [(ngModel)]="enabled" label="Enable"></div> `,
})
class TestHostComponent {
  enabled = false;
}

@Component({
  standalone: true,
  imports: [MznToggle],
  template: `
    <div mznToggle [disabled]="true" [checked]="true" label="Disabled"></div>
  `,
})
class TestDisabledComponent {}

@Component({
  standalone: true,
  imports: [MznToggle],
  template: `<div mznToggle [disabled]="false" label="Enabled"></div>`,
})
class TestExplicitEnabledComponent {}

@Component({
  standalone: true,
  imports: [MznFormField, MznToggle],
  template: `
    <div mznFormField label="Field" name="field">
      <div mznToggle label="In field"></div>
    </div>
  `,
})
class TestInFormFieldComponent {}

function createFixture<T>(component: new () => T): {
  fixture: ReturnType<typeof TestBed.createComponent<T>>;
  host: T;
} {
  const fixture = TestBed.createComponent(component);

  fixture.detectChanges();

  return { fixture, host: fixture.componentInstance };
}

describe('MznToggle', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TestDisabledComponent,
        TestExplicitEnabledComponent,
        TestHostComponent,
        TestInFormFieldComponent,
      ],
    });
  });

  it('should render the toggle', () => {
    const { fixture } = createFixture(TestHostComponent);
    const el = fixture.nativeElement.querySelector('.mzn-toggle');

    expect(el).toBeTruthy();
  });

  it('should render label text', () => {
    const { fixture } = createFixture(TestHostComponent);

    expect(fixture.nativeElement.textContent).toContain('Enable');
  });

  it('should toggle on click', async () => {
    const { fixture, host } = createFixture(TestHostComponent);

    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector(
      'input[type="checkbox"]',
    ) as HTMLInputElement;

    input.checked = true;
    input.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(host.enabled).toBe(true);
  });

  it('should not toggle when disabled', () => {
    const { fixture } = createFixture(TestDisabledComponent);
    const el = fixture.nativeElement.querySelector('.mzn-toggle');

    expect(el.classList.contains('mzn-toggle--disabled')).toBe(true);
  });

  it('should apply checked class', async () => {
    const { fixture } = createFixture(TestHostComponent);

    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector(
      'input[type="checkbox"]',
    ) as HTMLInputElement;

    input.checked = true;
    input.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    const el = fixture.nativeElement.querySelector('.mzn-toggle');

    expect(el.classList.contains('mzn-toggle--checked')).toBe(true);
  });
  describe('aria-disabled (as React)', () => {
    const ariaDisabled = (fixture: { nativeElement: HTMLElement }) =>
      fixture.nativeElement
        .querySelector('input[type="checkbox"]')!
        .getAttribute('aria-disabled');

    it('should omit aria-disabled while disabled is not set', () => {
      expect(ariaDisabled(createFixture(TestHostComponent).fixture)).toBeNull();
    });

    it('should announce an explicit or form-field enabled state as "false"', () => {
      expect(
        ariaDisabled(createFixture(TestExplicitEnabledComponent).fixture),
      ).toBe('false');
      expect(
        ariaDisabled(createFixture(TestInFormFieldComponent).fixture),
      ).toBe('false');
    });

    it('should announce a disabled toggle as "true"', () => {
      expect(ariaDisabled(createFixture(TestDisabledComponent).fixture)).toBe(
        'true',
      );
    });
  });

  describe('defaultChecked and inputProps (as React)', () => {
    @Component({
      standalone: true,
      imports: [MznToggle],
      template: `
        <div
          mznToggle
          label="Uncontrolled"
          [defaultChecked]="true"
          [inputProps]="inputProps()"
        ></div>
      `,
    })
    class UncontrolledHost {
      readonly inputProps = signal<
        Record<string, string | number | boolean | null | undefined> | undefined
      >({
        'aria-label': 'Auto save',
        'data-test': 'x',
        name: 'autosave',
        type: 'text',
      });
    }

    it('starts checked from defaultChecked and toggles internally', () => {
      const fixture = TestBed.createComponent(UncontrolledHost);

      fixture.detectChanges();

      const input: HTMLInputElement =
        fixture.nativeElement.querySelector('input');

      expect(input.checked).toBe(true);

      input.click();
      fixture.detectChanges();

      expect(input.checked).toBe(false);
    });

    it('applies inputProps to the native input and skips managed attributes', () => {
      const fixture = TestBed.createComponent(UncontrolledHost);

      fixture.detectChanges();

      const input: HTMLInputElement =
        fixture.nativeElement.querySelector('input');

      expect(input.getAttribute('aria-label')).toBe('Auto save');
      expect(input.getAttribute('data-test')).toBe('x');
      expect(input.getAttribute('name')).toBe('autosave');
      expect(input.getAttribute('type')).toBe('checkbox');

      fixture.componentInstance.inputProps.set({ name: 'other' });
      fixture.detectChanges();

      expect(input.hasAttribute('aria-label')).toBe(false);
      expect(input.hasAttribute('data-test')).toBe(false);
      expect(input.getAttribute('name')).toBe('other');
    });
  });
});
