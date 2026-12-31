import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MznCheckbox } from './checkbox.component';
import { MznCheckboxGroup } from './checkbox-group.component';

@Component({
  standalone: true,
  imports: [MznCheckbox, FormsModule],
  template: `
    <div mznCheckbox [checked]="checked" [disabled]="disabled" [value]="'test'"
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
  imports: [MznCheckbox, MznCheckboxGroup, FormsModule],
  template: `
    <div mznCheckboxGroup [(ngModel)]="values" name="fruits">
      <div mznCheckbox value="apple">Apple</div>
      <div mznCheckbox value="banana">Banana</div>
      <div mznCheckbox value="cherry">Cherry</div>
    </div>
  `,
})
class TestGroupComponent {
  values: string[] = ['apple'];
}

@Component({
  standalone: true,
  imports: [MznCheckbox, FormsModule],
  template: `
    <div mznCheckbox mode="chip" size="minor" [checked]="checked"
      >Chip Label</div
    >
  `,
})
class TestChipComponent {
  checked = true;
}

@Component({
  standalone: true,
  imports: [MznCheckbox],
  template: `<div mznCheckbox [value]="'plain'">Plain</div>`,
})
class TestUnsetDisabledComponent {}

@Component({
  standalone: true,
  imports: [MznCheckbox],
  template: `<div mznCheckbox mode="chip" [indeterminate]="true">Chip</div>`,
})
class TestChipIndeterminateComponent {}

@Component({
  standalone: true,
  imports: [MznCheckbox],
  template: `
    <div mznCheckbox [disabled]="true">Default</div>
    <div mznCheckbox mode="chip" [disabled]="true">Chip</div>
  `,
})
class TestDisabledModesComponent {}

@Component({
  standalone: true,
  imports: [MznCheckbox, FormsModule],
  template: `<div mznCheckbox [(ngModel)]="value">Model</div>`,
})
class TestNgModelComponent {
  value = true;
}

@Component({
  standalone: true,
  imports: [MznCheckbox],
  template: `<div mznCheckbox [checked]="true" [withEditInput]="true"
    >Other</div
  >`,
})
class TestEditableComponent {}

@Component({
  standalone: true,
  imports: [MznCheckbox],
  template: `<div
    mznCheckbox
    [checked]="true"
    [editableInput]="{ value: 'Mango' }"
    [withEditInput]="true"
    >Other</div
  >`,
})
class TestPartialEditableComponent {}

@Component({
  standalone: true,
  imports: [MznCheckbox, MznCheckboxGroup],
  template: `
    <div mznCheckboxGroup name="fruits" [disabled]="groupDisabled">
      <div mznCheckbox value="apple">Apple</div>
      <div mznCheckbox value="banana" [disabled]="false">Banana</div>
    </div>
  `,
})
class TestGroupDisabledComponent {
  groupDisabled: boolean | undefined = undefined;
}

function createFixture<T>(component: new () => T): {
  fixture: ReturnType<typeof TestBed.createComponent<T>>;
  host: T;
} {
  const fixture = TestBed.createComponent(component);

  fixture.detectChanges();

  return { fixture, host: fixture.componentInstance };
}

describe('MznCheckbox', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TestChipComponent,
        TestChipIndeterminateComponent,
        TestDisabledModesComponent,
        TestEditableComponent,
        TestGroupComponent,
        TestHostComponent,
        TestNgModelComponent,
        TestUnsetDisabledComponent,
      ],
    });
  });

  it('should render the checkbox', () => {
    const { fixture } = createFixture(TestHostComponent);
    const input = fixture.nativeElement.querySelector('input[type="checkbox"]');

    expect(input).toBeTruthy();
  });

  it('should reflect checked state', () => {
    const { fixture, host } = createFixture(TestHostComponent);
    const input = fixture.nativeElement.querySelector(
      'input[type="checkbox"]',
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
      'input[type="checkbox"]',
    ) as HTMLInputElement;

    expect(input.disabled).toBe(false);

    host.disabled = true;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    fixture.detectChanges();

    expect(input.disabled).toBe(true);
  });

  it('should render in chip mode', () => {
    const { fixture } = createFixture(TestChipComponent);
    const el = fixture.nativeElement.querySelector('.mzn-checkbox');

    expect(el).toBeTruthy();
    expect(el.classList.contains('mzn-checkbox--chip')).toBe(true);
  });

  it('should render label text', () => {
    const { fixture } = createFixture(TestHostComponent);

    expect(fixture.nativeElement.textContent).toContain('Label');
  });

  describe('ARIA state (as React)', () => {
    const input = (fixture: { nativeElement: HTMLElement }): HTMLInputElement =>
      fixture.nativeElement.querySelector('input[type="checkbox"]')!;

    it('should announce unchecked and enabled', () => {
      const { fixture } = createFixture(TestHostComponent);

      expect(input(fixture).getAttribute('aria-checked')).toBe('false');
      expect(input(fixture).getAttribute('aria-disabled')).toBe('false');
    });

    it('should omit aria-disabled while disabled is not set', () => {
      const { fixture } = createFixture(TestUnsetDisabledComponent);

      expect(input(fixture).hasAttribute('aria-disabled')).toBe(false);
    });

    it('should hide the check mark from assistive technology', () => {
      const { fixture, host } = createFixture(TestHostComponent);

      host.checked = true;
      fixture.changeDetectorRef.markForCheck();
      fixture.detectChanges();
      fixture.detectChanges();

      const mark = fixture.nativeElement.querySelector(
        '.mzn-checkbox__icon, i[mznIcon]',
      ) as HTMLElement | null;

      expect(mark?.getAttribute('aria-hidden')).toBe('true');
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

  describe('React DOM parity', () => {
    const input = (fixture: { nativeElement: HTMLElement }): HTMLInputElement =>
      fixture.nativeElement.querySelector('input[type="checkbox"]')!;

    it('should give a chip the default info severity and the indeterminate modifier', () => {
      const { fixture } = createFixture(TestChipIndeterminateComponent);
      const host = fixture.nativeElement.querySelector('.mzn-checkbox');

      expect(host.classList).toContain('mzn-checkbox--info');
      expect(host.classList).toContain('mzn-checkbox--indeterminate');
    });

    it('should fade the label only for a disabled chip', () => {
      const { fixture } = createFixture(TestDisabledModesComponent);
      const labels = fixture.nativeElement.querySelectorAll(
        '.mzn-checkbox__label',
      ) as NodeListOf<HTMLElement>;

      expect(labels[0].getAttribute('style')).toContain('neutral-solid');
      expect(labels[1].getAttribute('style')).toContain('neutral-light');
    });

    it('should write the starting checked state into the checked attribute and keep it while toggling', () => {
      const { fixture } = createFixture(TestNgModelComponent);

      return fixture.whenStable().then(() => {
        fixture.detectChanges();

        const el = input(fixture);
        let changes = 0;

        el.addEventListener('change', () => (changes += 1));

        expect(el.checked).toBe(true);
        expect(el.hasAttribute('checked')).toBe(true);

        el.click();
        fixture.detectChanges();

        expect(el.checked).toBe(false);
        expect(changes).toBe(1);
        expect(fixture.componentInstance.value).toBe(false);
        // As React: the attribute keeps the starting state.
        expect(el.hasAttribute('checked')).toBe(true);

        el.click();
        fixture.detectChanges();

        expect(el.checked).toBe(true);
        expect(changes).toBe(2);
        expect(fixture.componentInstance.value).toBe(true);
      });
    });

    it('should fall back to the input id for the name, as React', () => {
      const { fixture } = createFixture(TestHostComponent);
      const el = input(fixture);

      expect(el.id).not.toBe('');
      expect(el.getAttribute('name')).toBe(el.id);
    });

    it('should keep the group name on a grouped checkbox', () => {
      const { fixture } = createFixture(TestGroupComponent);

      return fixture.whenStable().then(() => {
        fixture.detectChanges();

        expect(input(fixture).getAttribute('name')).toBe('fruits');
      });
    });

    it('should not set the checked attribute on an unchecked checkbox', () => {
      const { fixture } = createFixture(TestHostComponent);

      expect(input(fixture).hasAttribute('checked')).toBe(false);
    });

    it("should mark the editable input's text field like React's Input", () => {
      const { fixture } = createFixture(TestEditableComponent);
      const field = fixture.nativeElement.querySelector(
        '.mzn-text-field',
      ) as HTMLElement;
      const editable = field.querySelector('input') as HTMLInputElement;

      expect(field.getAttribute('role')).toBe('presentation');
      expect(field.classList).toContain('mzn-input__field');
      expect(field.classList).toContain('mzn-input--main');
      expect(field.classList).toContain('mzn-text-field');
      expect(editable.getAttribute('aria-disabled')).toBe('false');
      expect(editable.getAttribute('aria-multiline')).toBe('false');
    });

    it('should name the editable input itself when editableInput is not set', () => {
      const { fixture } = createFixture(TestEditableComponent);
      const editable = fixture.nativeElement.querySelector(
        '.mzn-text-field input',
      ) as HTMLInputElement;
      const id = input(fixture).id;

      expect(editable.id).toBe(`${id}_input`);
      expect(editable.name).toBe(`${id}_input`);
      expect(editable.placeholder).toBe('Please enter...');
    });

    it('should use a given editableInput as it is', () => {
      const { fixture } = createFixture(TestPartialEditableComponent);
      const editable = fixture.nativeElement.querySelector(
        '.mzn-text-field input',
      ) as HTMLInputElement;

      expect(editable.value).toBe('Mango');
      expect(editable.hasAttribute('id')).toBe(false);
      expect(editable.hasAttribute('name')).toBe(false);
      expect(editable.hasAttribute('placeholder')).toBe(false);
    });
  });
});

describe('MznCheckboxGroup', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TestGroupComponent,
        TestGroupLevelComponent,
        TestGroupRolesComponent,
      ],
    });
  });

  it('should render group with children', () => {
    const { fixture } = createFixture(TestGroupComponent);
    const checkboxes = fixture.nativeElement.querySelectorAll(
      'input[type="checkbox"]',
    );

    expect(checkboxes.length).toBe(3);
  });

  it.each([
    [undefined, null],
    [false, 'false'],
    [true, 'true'],
  ])(
    'should give its checkboxes aria-disabled for disabled=%s',
    (groupDisabled, expected) => {
      const fixture = TestBed.createComponent(TestGroupDisabledComponent);

      fixture.componentInstance.groupDisabled = groupDisabled;
      fixture.detectChanges();

      const [apple, banana] = fixture.nativeElement.querySelectorAll(
        'input[type="checkbox"]',
      );

      expect(apple.getAttribute('aria-disabled')).toBe(expected);
      expect(banana.getAttribute('aria-disabled')).toBe('false');
    },
  );

  it('should reflect group value via ngModel', async () => {
    const { fixture } = createFixture(TestGroupComponent);

    await fixture.whenStable();
    fixture.detectChanges();

    const checkboxes = fixture.nativeElement.querySelectorAll(
      'input[type="checkbox"]',
    ) as NodeListOf<HTMLInputElement>;

    // apple is pre-selected
    expect(checkboxes[0].checked).toBe(true);
    expect(checkboxes[1].checked).toBe(false);
  });

  it('should toggle value on click', async () => {
    const { fixture, host } = createFixture(TestGroupComponent);

    await fixture.whenStable();
    fixture.detectChanges();

    const checkboxes = fixture.nativeElement.querySelectorAll(
      'input[type="checkbox"]',
    ) as NodeListOf<HTMLInputElement>;

    // Click banana
    checkboxes[1].click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(host.values).toContain('banana');
    expect(host.values).toContain('apple');
  });

  describe('React DOM parity', () => {
    it('should default the host role to group and keep a consumer role', () => {
      const { fixture } = createFixture(TestGroupRolesComponent);
      const groups = fixture.nativeElement.querySelectorAll(
        '.mzn-checkbox-group',
      ) as NodeListOf<HTMLElement>;

      expect(groups[0].getAttribute('role')).toBe('group');
      expect(groups[1].getAttribute('role')).toBe('radiogroup');
    });

    it('should name the chip level checkbox after the group', () => {
      const { fixture } = createFixture(TestGroupLevelComponent);
      const level = fixture.nativeElement.querySelector(
        'input[type="checkbox"]',
      ) as HTMLInputElement;

      expect(level.name).toBe('chips-level-control');
      expect(level.id).toBe('chips-level-control');
    });

    describe('default mode level checkbox (as React)', () => {
      const createGroup = (): {
        host: TestDefaultLevelComponent;
        inputs: () => HTMLInputElement[];
        select: (index: number) => void;
      } => {
        const { fixture } = createFixture(TestDefaultLevelComponent);
        const inputs = (): HTMLInputElement[] =>
          Array.from(
            fixture.nativeElement.querySelectorAll('input[type="checkbox"]'),
          );

        return {
          host: fixture.componentInstance,
          inputs,
          select: (index): void => {
            inputs()[index].click();
            fixture.detectChanges();
          },
        };
      };

      it('should be named after the group', () => {
        const [level] = createGroup().inputs();

        expect(level.name).toBe('fruits-level-control');
        expect(level.id).toBe('fruits-level-control');
      });

      it('should be checked once every enabled option is selected', () => {
        const { inputs, select } = createGroup();

        select(1);
        expect(inputs()[0].indeterminate).toBe(true);
        expect(inputs()[0].checked).toBe(false);

        select(2);
        expect(inputs()[0].indeterminate).toBe(false);
        expect(inputs()[0].checked).toBe(true);
      });

      it("should keep following the group's size", () => {
        const { fixture } = createFixture(TestDefaultLevelComponent);

        expect(
          fixture.nativeElement.querySelectorAll('.mzn-checkbox--sub').length,
        ).toBe(4);
      });

      it('should emit once per click and never add its own empty value', () => {
        const { host, select } = createGroup();

        select(0);
        expect(host.onValueChange.mock.calls).toEqual([[['1', '2']]]);

        host.onValueChange.mockClear();
        select(0);
        expect(host.onValueChange.mock.calls).toEqual([[[]]]);
      });
    });

    it("should pass the level's explicit disabled=false through, as React", () => {
      const { fixture } = createFixture(TestGroupLevelComponent);
      // The level checkbox is the first checkbox rendered in each group.
      const first = (group: number): HTMLInputElement =>
        (
          fixture.nativeElement.querySelectorAll('.mzn-checkbox-group')[
            group
          ] as HTMLElement
        ).querySelector('input[type="checkbox"]') as HTMLInputElement;

      expect(first(0).hasAttribute('aria-disabled')).toBe(false);
      expect(first(1).getAttribute('aria-disabled')).toBe('false');
    });
  });
});

@Component({
  standalone: true,
  imports: [MznCheckbox, MznCheckboxGroup],
  template: `
    <div mznCheckboxGroup name="a">
      <div mznCheckbox value="1">One</div>
    </div>
    <div mznCheckboxGroup name="b" role="radiogroup">
      <div mznCheckbox value="1">One</div>
    </div>
  `,
})
class TestGroupRolesComponent {}

@Component({
  standalone: true,
  imports: [MznCheckbox, MznCheckboxGroup],
  template: `
    <div mznCheckboxGroup mode="chip" name="chips" [level]="chipLevel">
      <div mznCheckbox value="1">One</div>
    </div>
    <div mznCheckboxGroup name="plain" [level]="plainLevel">
      <div mznCheckbox value="1">One</div>
    </div>
  `,
})
class TestGroupLevelComponent {
  readonly chipLevel = { active: true, label: 'All', mode: 'chip' as const };
  readonly plainLevel = { active: true, disabled: false, label: 'All' };
}

@Component({
  standalone: true,
  imports: [MznCheckbox, MznCheckboxGroup],
  template: `
    <div
      mznCheckboxGroup
      name="fruits"
      size="sub"
      [level]="level"
      (valueChange)="onValueChange($event)"
    >
      <div mznCheckbox value="1">One</div>
      <div mznCheckbox value="2">Two</div>
      <div mznCheckbox value="3" [disabled]="true">Three</div>
    </div>
  `,
})
class TestDefaultLevelComponent {
  readonly level = { active: true, label: 'All' };
  readonly onValueChange = jest.fn();
}

@Component({
  imports: [MznCheckbox],
  template: `
    <div class="bare" mznCheckbox></div>
    <div class="text" mznCheckbox>Projected</div>
  `,
})
class LabelHostComponent {}

describe('MznCheckbox label', () => {
  it('carries no label classes without text, as React renders no label', () => {
    const fixture = TestBed.createComponent(LabelHostComponent);

    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('.bare .mzn-checkbox__label')).toBeNull();
    expect(el.querySelector('.bare [class*="mzn-typography"]')).toBeNull();
    expect(
      el.querySelector('.text .mzn-checkbox__label')?.textContent?.trim(),
    ).toBe('Projected');
  });
});

@Component({
  imports: [MznCheckbox, MznCheckboxGroup],
  template: `
    <div mznCheckboxGroup name="group">
      <div mznCheckbox class="own" size="sub" value="a"></div>
      <div mznCheckbox class="group" value="b"></div>
    </div>
  `,
})
class CheckboxSizeHost {}

describe('MznCheckbox size', () => {
  it('keeps its own size inside a group, as React', () => {
    const fixture = TestBed.createComponent(CheckboxSizeHost);

    fixture.detectChanges();

    const sizeOf = (name: string): string =>
      fixture.nativeElement.querySelector(`.${name}`).outerHTML;

    expect(sizeOf('own')).toContain('mzn-checkbox--sub');
    expect(sizeOf('group')).toContain('mzn-checkbox--main');
  });
});
