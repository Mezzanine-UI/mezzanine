import { Component, signal } from '@angular/core';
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

@Component({
  standalone: true,
  imports: [MznRadio],
  template: `
    <div mznRadio hint="Hint" value="bare"></div>
    <div mznRadio value="labelled">Label</div>
    <div mznRadio value="conditional">
      @if (showLabel) {
        <span>Later</span>
      }
    </div>
  `,
})
class TestLabelContentComponent {
  showLabel = false;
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

describe('MznRadio label (as React)', () => {
  // React's InputCheck renders the label span and the with-label modifier
  // only when the radio has children.
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestLabelContentComponent],
    });
  });

  const setup = async () => {
    const fixture = TestBed.createComponent(TestLabelContentComponent);

    // The projected label is checked after render (afterRenderEffect).
    fixture.autoDetectChanges();
    await fixture.whenStable();

    const labels = Array.from(
      fixture.nativeElement.querySelectorAll('label'),
    ) as HTMLLabelElement[];

    return { fixture, labels };
  };

  it('should leave out the label span and modifier without children', async () => {
    const { labels } = await setup();

    expect(labels[0].querySelector('.mzn-input-check__label')).toBeNull();
    expect(labels[0].classList).not.toContain('mzn-input-check--with-label');
  });

  it('should render the label span and modifier with children', async () => {
    const { labels } = await setup();

    expect(
      labels[1].querySelector('.mzn-input-check__label')?.textContent?.trim(),
    ).toBe('Label');
    expect(labels[1].classList).toContain('mzn-input-check--with-label');
  });

  it('should keep the label span for a conditionally projected label', async () => {
    const { fixture, labels } = await setup();

    fixture.componentInstance.showLabel = true;
    fixture.changeDetectorRef.markForCheck();
    await fixture.whenStable();

    expect(
      labels[2].querySelector('.mzn-input-check__label')?.textContent?.trim(),
    ).toBe('Later');
  });
});

describe('MznRadio focused and inputProps (as React)', () => {
  @Component({
    standalone: true,
    imports: [MznRadio, MznRadioGroup],
    template: `
      <div mznRadioGroup name="group" [type]="type()">
        <div
          mznRadio
          value="a"
          [focused]="focused()"
          [inputProps]="inputProps()"
          >A</div
        >
      </div>
    `,
  })
  class InputPropsHost {
    readonly focused = signal<boolean | undefined>(undefined);
    readonly inputProps = signal<
      Record<string, string | number | boolean | null | undefined> | undefined
    >(undefined);
    readonly type = signal<'radio' | 'segment'>('radio');
  }

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [InputPropsHost] });
  });

  it('adds the focused control class only when focused is set', () => {
    const fixture = TestBed.createComponent(InputPropsHost);

    fixture.detectChanges();

    const control = (): HTMLElement =>
      fixture.nativeElement.querySelector('.mzn-input-check__control');

    expect(control().className).toBe('mzn-input-check__control');

    fixture.componentInstance.focused.set(true);
    fixture.detectChanges();

    expect(control().classList).toContain('mzn-input-check__control--focused');

    fixture.componentInstance.type.set('segment');
    fixture.detectChanges();

    expect(control().classList).toContain('mzn-input-check__control--focused');
    expect(control().classList).toContain(
      'mzn-input-check__control--segmented',
    );
  });

  it('forwards inputProps to the native input, with id on the label and name over the group', () => {
    const fixture = TestBed.createComponent(InputPropsHost);

    fixture.detectChanges();

    const input = (): HTMLInputElement =>
      fixture.nativeElement.querySelector('input[type="radio"]');
    const label = (): HTMLLabelElement =>
      fixture.nativeElement.querySelector('label');

    expect(input().getAttribute('name')).toBe('group');
    expect(input().hasAttribute('id')).toBe(false);
    expect(label().hasAttribute('for')).toBe(false);

    fixture.componentInstance.inputProps.set({
      'data-test': 'x',
      id: 'radio-a',
      name: 'own',
      type: 'text',
    });
    fixture.detectChanges();

    expect(input().getAttribute('data-test')).toBe('x');
    expect(input().getAttribute('id')).toBe('radio-a');
    expect(input().getAttribute('name')).toBe('own');
    expect(input().getAttribute('type')).toBe('radio');
    expect(label().getAttribute('for')).toBe('radio-a');

    fixture.componentInstance.inputProps.set({});
    fixture.detectChanges();

    expect(input().hasAttribute('data-test')).toBe(false);
    expect(input().getAttribute('name')).toBe('group');
  });
});

@Component({
  standalone: true,
  imports: [MznRadio, MznRadioGroup],
  template: `
    <div mznRadioGroup name="group">
      <div mznRadio value="a" [inputProps]="inputProps" [name]="name"></div>
    </div>
  `,
})
class RadioNameHost {
  inputProps: Record<string, string> = {};
  name: string | undefined = undefined;
}

describe('MznRadio name', () => {
  it('takes its own name over inputProps.name, and that over the group, as React', () => {
    const nameOf = (host: Partial<RadioNameHost>): string | null => {
      const fixture = TestBed.createComponent(RadioNameHost);

      Object.assign(fixture.componentInstance, host);
      fixture.detectChanges();

      return fixture.nativeElement.querySelector('input').getAttribute('name');
    };

    expect(nameOf({ inputProps: { name: 'inner' }, name: 'own' })).toBe('own');
    expect(nameOf({ inputProps: { name: 'inner' } })).toBe('inner');
    expect(nameOf({})).toBe('group');
  });
});

@Component({
  imports: [MznRadio, MznRadioGroup],
  template: `
    <div mznRadioGroup name="group" size="sub">
      <div mznRadio class="own" size="main" value="a"></div>
      <div mznRadio class="group" value="b"></div>
    </div>
  `,
})
class RadioSizeHost {}

describe('MznRadio size', () => {
  it("takes its own size over the group's, as React", () => {
    const fixture = TestBed.createComponent(RadioSizeHost);

    fixture.detectChanges();

    const sizeOf = (name: string): string =>
      fixture.nativeElement.querySelector(`.${name}`).outerHTML;

    expect(sizeOf('own')).toContain('mzn-radio--main');
    expect(sizeOf('group')).toContain('mzn-radio--sub');
  });
});
