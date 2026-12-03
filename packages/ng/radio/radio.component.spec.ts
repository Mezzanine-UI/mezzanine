import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MznRadio } from './radio.component';
import { MznRadioGroup } from './radio-group.component';

@Component({
  standalone: true,
  imports: [MznRadio, FormsModule],
  template: `
    <div mznRadio [checked]="checked" [disabled]="disabled" value="test"
      >Label</div
    >
  `,
})
class TestHostComponent {
  checked = false;
  disabled = false;
}

@Component({
  standalone: true,
  imports: [MznRadio, MznRadioGroup, FormsModule],
  template: `
    <div mznRadioGroup [(ngModel)]="selected" name="color">
      <div mznRadio value="red">Red</div>
      <div mznRadio value="blue">Blue</div>
      <div mznRadio value="green">Green</div>
    </div>
  `,
})
class TestGroupComponent {
  selected = 'red';
}

function createFixture<T>(component: new () => T): {
  fixture: ReturnType<typeof TestBed.createComponent<T>>;
  host: T;
} {
  const fixture = TestBed.createComponent(component);

  fixture.detectChanges();

  return { fixture, host: fixture.componentInstance };
}

describe('MznRadio', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestHostComponent, TestGroupComponent],
    });
  });

  it('should render the radio input', () => {
    const { fixture } = createFixture(TestHostComponent);
    const input = fixture.nativeElement.querySelector('input[type="radio"]');

    expect(input).toBeTruthy();
  });

  it('should reflect checked state', () => {
    const { fixture, host } = createFixture(TestHostComponent);
    const input = fixture.nativeElement.querySelector(
      'input[type="radio"]',
    ) as HTMLInputElement;

    expect(input.checked).toBe(false);

    host.checked = true;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    fixture.detectChanges();

    expect(input.checked).toBe(true);
  });

  it('should reflect disabled state', () => {
    const { fixture, host } = createFixture(TestHostComponent);
    const input = fixture.nativeElement.querySelector(
      'input[type="radio"]',
    ) as HTMLInputElement;

    expect(input.disabled).toBe(false);

    host.disabled = true;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    fixture.detectChanges();

    expect(input.disabled).toBe(true);
  });

  it('should render label text', () => {
    const { fixture } = createFixture(TestHostComponent);

    expect(fixture.nativeElement.textContent).toContain('Label');
  });

  describe('ARIA state (as React)', () => {
    const input = (fixture: { nativeElement: HTMLElement }): HTMLInputElement =>
      fixture.nativeElement.querySelector('input[type="radio"]')!;

    it('should announce unchecked and enabled', () => {
      const { fixture } = createFixture(TestHostComponent);

      expect(input(fixture).getAttribute('aria-checked')).toBe('false');
      expect(input(fixture).getAttribute('aria-disabled')).toBe('false');
    });

    it('should announce checked and disabled', () => {
      const { fixture, host } = createFixture(TestHostComponent);

      host.checked = true;
      host.disabled = true;
      fixture.changeDetectorRef.markForCheck();
      fixture.detectChanges();
      fixture.detectChanges();

      expect(input(fixture).getAttribute('aria-checked')).toBe('true');
      expect(input(fixture).getAttribute('aria-disabled')).toBe('true');
    });
  });
});

describe('MznRadioGroup', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestGroupComponent],
    });
  });

  it('should render group with radio children', () => {
    const { fixture } = createFixture(TestGroupComponent);
    const radios = fixture.nativeElement.querySelectorAll(
      'input[type="radio"]',
    );

    expect(radios.length).toBe(3);
  });

  it('should reflect group value via ngModel', async () => {
    const { fixture } = createFixture(TestGroupComponent);

    await fixture.whenStable();
    fixture.detectChanges();

    const radios = fixture.nativeElement.querySelectorAll(
      'input[type="radio"]',
    ) as NodeListOf<HTMLInputElement>;

    expect(radios[0].checked).toBe(true);
    expect(radios[1].checked).toBe(false);
  });

  it('should select value on click', async () => {
    const { fixture, host } = createFixture(TestGroupComponent);

    await fixture.whenStable();
    fixture.detectChanges();

    const radios = fixture.nativeElement.querySelectorAll(
      'input[type="radio"]',
    ) as NodeListOf<HTMLInputElement>;

    radios[1].click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(host.selected).toBe('blue');
  });
});

@Component({
  standalone: true,
  imports: [MznRadio],
  template: `
    <div mznRadio [defaultChecked]="true" value="a">A</div>
    <div mznRadio value="b">B</div>
  `,
})
class TestDefaultCheckedComponent {}

describe('MznRadio React DOM parity', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestDefaultCheckedComponent, TestGroupComponent],
    });
  });

  it('should start checked from defaultChecked and write it into the checked attribute', () => {
    const { fixture } = createFixture(TestDefaultCheckedComponent);
    const radios = fixture.nativeElement.querySelectorAll(
      'input[type="radio"]',
    ) as NodeListOf<HTMLInputElement>;

    expect(radios[0].checked).toBe(true);
    expect(radios[0].hasAttribute('checked')).toBe(true);
    expect(radios[1].checked).toBe(false);
    expect(radios[1].hasAttribute('checked')).toBe(false);
  });

  it('should leave out name when neither the radio nor its group has one', () => {
    const { fixture } = createFixture(TestDefaultCheckedComponent);

    expect(
      fixture.nativeElement.querySelector('input').hasAttribute('name'),
    ).toBe(false);
  });

  it('should keep its starting checked attribute and emit one change per click in a group', async () => {
    const { fixture, host } = createFixture(TestGroupComponent);

    await fixture.whenStable();
    fixture.detectChanges();

    const radios = fixture.nativeElement.querySelectorAll(
      'input[type="radio"]',
    ) as NodeListOf<HTMLInputElement>;
    let changes = 0;

    radios.forEach((radio) =>
      radio.addEventListener('change', () => (changes += 1)),
    );

    expect(radios[0].hasAttribute('checked')).toBe(true);
    expect(radios[0].name).toBe('color');

    radios[1].click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(host.selected).toBe('blue');
    expect(changes).toBe(1);
    expect(radios[1].checked).toBe(true);
    expect(radios[0].checked).toBe(false);
    expect(radios[1].hasAttribute('checked')).toBe(false);
  });

  it('should not reflect the group name onto the group host', () => {
    const { fixture } = createFixture(TestGroupComponent);

    expect(
      fixture.nativeElement
        .querySelector('[mznRadioGroup]')
        .hasAttribute('name'),
    ).toBe(false);
  });
});
