import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MznCalendarFooterActions } from './index';

@Component({
  standalone: true,
  imports: [MznCalendarFooterActions],
  template: `
    <div
      mznCalendarFooterActions
      [cancelDisabled]="cancelDisabled"
      [confirmDisabled]="confirmDisabled"
    ></div>
  `,
})
class TestHostComponent {
  cancelDisabled = false;
  confirmDisabled = false;
}

function render(
  overrides: Partial<TestHostComponent> = {},
): HTMLButtonElement[] {
  const fixture = TestBed.createComponent(TestHostComponent);

  Object.assign(fixture.componentInstance, overrides);
  fixture.detectChanges();

  return Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll('button'),
  );
}

describe('MznCalendarFooterActions', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
  });

  it('should render aria-disabled="false" on both buttons by default, like React Button', () => {
    const [cancel, confirm] = render();

    expect(cancel.getAttribute('aria-disabled')).toBe('false');
    expect(confirm.getAttribute('aria-disabled')).toBe('false');
  });

  it('should render aria-disabled="true" on a disabled button', () => {
    const [cancel, confirm] = render({ confirmDisabled: true });

    expect(cancel.getAttribute('aria-disabled')).toBe('false');
    expect(confirm.getAttribute('aria-disabled')).toBe('true');
    expect(confirm.disabled).toBe(true);
  });

  it('should keep type="button"', () => {
    render().forEach((button) => {
      expect(button.getAttribute('type')).toBe('button');
    });
  });
});
