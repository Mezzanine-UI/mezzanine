import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MznSelectionCard } from './selection-card.component';

@Component({
  standalone: true,
  imports: [MznSelectionCard],
  template: `
    <div
      mznSelectionCard
      selector="radio"
      text="Option A"
      supportingText="Description"
      [checked]="checked"
      [disabled]="disabled"
      value="a"
    ></div>
  `,
})
class TestHostComponent {
  checked = false;
  disabled = false;
}

@Component({
  standalone: true,
  imports: [MznSelectionCard],
  template: `
    <div
      mznSelectionCard
      selector="checkbox"
      text="Readonly"
      [readonly]="true"
      [checked]="true"
    ></div>
  `,
})
class TestReadonlyComponent {}

@Component({
  standalone: true,
  imports: [MznSelectionCard],
  template: `
    <label
      class="consumer-card"
      mznSelectionCard
      selector="checkbox"
      text="Option B"
      supportingText="Details"
      [disabled]="disabled"
      (onClick)="clicks = clicks + 1"
      value="b"
    ></label>
  `,
})
class TestLabelHostComponent {
  clicks = 0;
  disabled = false;
}

@Component({
  standalone: true,
  imports: [MznSelectionCard],
  template: `
    <label
      for="consumer-target"
      mznSelectionCard
      selector="checkbox"
      text="Custom for"
      value="c"
    ></label>
  `,
})
class TestStaticForComponent {}

function createFixture<T>(component: new () => T): {
  fixture: ReturnType<typeof TestBed.createComponent<T>>;
  host: T;
} {
  const fixture = TestBed.createComponent(component);

  fixture.detectChanges();

  return { fixture, host: fixture.componentInstance };
}

describe('MznSelectionCard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TestHostComponent,
        TestLabelHostComponent,
        TestReadonlyComponent,
        TestStaticForComponent,
      ],
    });
  });

  it('should render the selection card', () => {
    const { fixture } = createFixture(TestHostComponent);
    const el = fixture.nativeElement.querySelector('.mzn-selection-card');

    expect(el).toBeTruthy();
  });

  it('should render text and supporting text', () => {
    const { fixture } = createFixture(TestHostComponent);
    const text = fixture.nativeElement.textContent;

    expect(text).toContain('Option A');
    expect(text).toContain('Description');
  });

  it('should render the supporting text as a span like React caption Typography', () => {
    const { fixture } = createFixture(TestHostComponent);

    expect(
      fixture.nativeElement.querySelector(
        '.mzn-selection-card__supporting-text',
      )?.tagName,
    ).toBe('SPAN');
  });

  it('should render radio input', () => {
    const { fixture } = createFixture(TestHostComponent);
    const input = fixture.nativeElement.querySelector('input[type="radio"]');

    expect(input).toBeTruthy();
  });

  it('should apply selected class when checked', () => {
    const { fixture, host } = createFixture(TestHostComponent);

    host.checked = true;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    fixture.detectChanges();

    const el = fixture.nativeElement.querySelector('.mzn-selection-card');

    expect(el.classList.contains('mzn-selection-card--selected')).toBe(true);
  });

  it('should apply disabled class', () => {
    const { fixture, host } = createFixture(TestHostComponent);

    host.disabled = true;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    fixture.detectChanges();

    const el = fixture.nativeElement.querySelector('.mzn-selection-card');

    expect(el.classList.contains('mzn-selection-card--disabled')).toBe(true);
  });

  it('should not render input in readonly mode', () => {
    const { fixture } = createFixture(TestReadonlyComponent);
    const input = fixture.nativeElement.querySelector('input');

    expect(input).toBeNull();
  });

  describe('label host', () => {
    it('should render the card on the host instead of nesting a label', () => {
      const { fixture } = createFixture(TestLabelHostComponent);
      const hostEl = fixture.nativeElement.querySelector(
        'label[mznSelectionCard]',
      ) as HTMLLabelElement;
      const input = hostEl.querySelector('input') as HTMLInputElement;

      expect(hostEl.querySelector('label')).toBeNull();
      expect(hostEl.classList).toContain('mzn-selection-card');
      expect(hostEl.classList).toContain('mzn-selection-card--horizontal');
      expect(hostEl.classList).toContain('consumer-card');
      expect(hostEl.htmlFor).toBe(input.id);
    });

    it('should keep a for attribute the consumer wrote on the host', () => {
      const { fixture } = createFixture(TestStaticForComponent);

      expect(
        fixture.nativeElement
          .querySelector('label[mznSelectionCard]')
          .getAttribute('for'),
      ).toBe('consumer-target');
    });

    it('should toggle once per click and keep the onClick behaviour', () => {
      const { fixture, host } = createFixture(TestLabelHostComponent);
      const hostEl = fixture.nativeElement.querySelector(
        'label[mznSelectionCard]',
      ) as HTMLLabelElement;
      const input = hostEl.querySelector('input') as HTMLInputElement;
      let changes = 0;

      input.addEventListener('change', () => (changes += 1));
      (
        hostEl.querySelector('.mzn-selection-card__text') as HTMLElement
      ).click();
      fixture.detectChanges();

      expect(input.checked).toBe(true);
      expect(changes).toBe(1);
      // The label's click plus the click it forwards to the input, which
      // bubbles back — the same as React's `<label onClick>` and as the
      // inner label emitted before.
      expect(host.clicks).toBe(2);
    });

    it('should mark the host aria-disabled when disabled', () => {
      const { fixture, host } = createFixture(TestLabelHostComponent);

      host.disabled = true;
      fixture.changeDetectorRef.markForCheck();
      fixture.detectChanges();

      const hostEl = fixture.nativeElement.querySelector(
        'label[mznSelectionCard]',
      ) as HTMLLabelElement;

      expect(hostEl.getAttribute('aria-disabled')).toBe('true');
      expect(hostEl.classList).toContain('mzn-selection-card--disabled');
    });
  });

  describe('input accessibility', () => {
    it('should label the input with the text and describe it with the supporting text', () => {
      const { fixture } = createFixture(TestLabelHostComponent);
      const root = fixture.nativeElement as HTMLElement;
      const input = root.querySelector('input') as HTMLInputElement;
      const labelledBy = input.getAttribute('aria-labelledby');
      const describedBy = input.getAttribute('aria-describedby');

      expect(input.id).not.toBe('');
      expect(labelledBy).toBe(`${input.id}-text`);
      expect(describedBy).toBe(`${input.id}-supporting-text`);
      expect(root.querySelector(`#${labelledBy}`)?.textContent).toContain(
        'Option B',
      );
      expect(root.querySelector(`#${describedBy}`)?.textContent).toContain(
        'Details',
      );
    });

    it("should point a non-label host's inner label at the input", () => {
      const { fixture } = createFixture(TestHostComponent);
      const label = fixture.nativeElement.querySelector(
        'label.mzn-selection-card',
      ) as HTMLLabelElement;
      const input = label.querySelector('input') as HTMLInputElement;

      expect(input.id).not.toBe('');
      expect(label.htmlFor).toBe(input.id);
    });

    it('should expose aria-checked only when checked is controlled', () => {
      const controlled = createFixture(TestHostComponent).fixture;
      const uncontrolled = createFixture(TestLabelHostComponent).fixture;

      expect(
        controlled.nativeElement
          .querySelector('input')
          .getAttribute('aria-checked'),
      ).toBe('false');
      expect(
        uncontrolled.nativeElement
          .querySelector('input')
          .hasAttribute('aria-checked'),
      ).toBe(false);
    });
  });
});
