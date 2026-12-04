import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlusIcon } from '@mezzanine-ui/icons';
import { MznFloatingButton } from './floating-button.component';

@Component({
  standalone: true,
  imports: [MznFloatingButton],
  template: `
    <div mznFloatingButton [autoHideWhenOpen]="autoHideWhenOpen" [open]="open">
      <button>FAB</button>
    </div>
  `,
})
class TestHostComponent {
  autoHideWhenOpen = false;
  open = false;
}

@Component({
  standalone: true,
  imports: [MznFloatingButton],
  template: `
    <div mznFloatingButton [icon]="icon" [iconType]="iconType">Add</div>
  `,
})
class IconHostComponent {
  icon = PlusIcon;
  iconType: 'icon-only' | 'leading' | 'trailing' = 'leading';
}

function createFixture(overrides: Partial<TestHostComponent> = {}): {
  fixture: ComponentFixture<TestHostComponent>;
  host: TestHostComponent;
  getEl: () => HTMLElement;
  getButton: () => HTMLElement;
} {
  const fixture = TestBed.createComponent(TestHostComponent);
  const host = fixture.componentInstance;

  Object.assign(host, overrides);
  fixture.detectChanges();

  return {
    fixture,
    host,
    getEl: (): HTMLElement =>
      fixture.nativeElement.querySelector('[mznFloatingButton]')!,
    // The host only carries `mzn-floating-button`; the button modifiers sit on
    // the inner <button mznButton> the component renders.
    getButton: (): HTMLElement =>
      fixture.nativeElement.querySelector('.mzn-floating-button__button')!,
  };
}

describe('MznFloatingButton', () => {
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

    expect(getEl().classList.contains('mzn-floating-button')).toBe(true);
  });

  it('should render projected content', () => {
    const { getEl } = createFixture();

    expect(getEl().querySelector('button')?.textContent).toContain('FAB');
  });

  it('should apply button class to host element', () => {
    const { getButton } = createFixture();

    expect(getButton().classList.contains('mzn-floating-button__button')).toBe(
      true,
    );
  });

  it('should not apply hidden class by default', () => {
    const { getButton } = createFixture();

    expect(
      getButton().classList.contains('mzn-floating-button__button--hidden'),
    ).toBe(false);
  });

  it('should apply hidden class when autoHideWhenOpen and open are both true', () => {
    const { getButton } = createFixture({
      autoHideWhenOpen: true,
      open: true,
    });

    expect(
      getButton().classList.contains('mzn-floating-button__button--hidden'),
    ).toBe(true);
  });

  it('should not apply hidden class when only autoHideWhenOpen is true', () => {
    const { getButton } = createFixture({
      autoHideWhenOpen: true,
      open: false,
    });

    expect(
      getButton().classList.contains('mzn-floating-button__button--hidden'),
    ).toBe(false);
  });

  it('should not apply hidden class when only open is true', () => {
    const { getButton } = createFixture({
      autoHideWhenOpen: false,
      open: true,
    });

    expect(
      getButton().classList.contains('mzn-floating-button__button--hidden'),
    ).toBe(false);
  });

  describe('icon (as React Button)', () => {
    it.each(['leading', 'trailing', 'icon-only'] as const)(
      'should render the %s icon at size 16',
      (iconType) => {
        TestBed.configureTestingModule({ imports: [IconHostComponent] });
        const fixture = TestBed.createComponent(IconHostComponent);

        fixture.componentInstance.iconType = iconType;
        fixture.detectChanges();

        const icon = fixture.nativeElement.querySelector(
          '.mzn-floating-button__button i[mznIcon]',
        ) as HTMLElement;

        expect(icon.classList).toContain('mzn-icon--size');
        expect(icon.style.getPropertyValue('--mzn-icon-size')).toBe('16px');
      },
    );
  });
});
