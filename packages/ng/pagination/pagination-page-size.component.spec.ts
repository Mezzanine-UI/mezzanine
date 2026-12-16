import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MznPaginationPageSize } from './pagination-page-size.component';

@Component({
  standalone: true,
  imports: [MznPaginationPageSize],
  template: `
    <div
      mznPaginationPageSize
      label="Per page"
      [disabled]="disabled"
      [value]="value"
      (pageSizeChanged)="sizes.push($event)"
    ></div>
  `,
})
class TestHostComponent {
  disabled = false;
  sizes: number[] = [];
  value = 20;
}

const POPPER = '[data-mzn-dropdown-popper="true"]';

describe('MznPaginationPageSize', () => {
  let fixture: ComponentFixture<TestHostComponent>;

  const root = (): HTMLElement =>
    fixture.nativeElement.querySelector('.mzn-pagination-page-size');
  const trigger = (): HTMLElement =>
    root().querySelector('.mzn-select-trigger') as HTMLElement;
  const input = (): HTMLInputElement =>
    trigger().querySelector('input') as HTMLInputElement;
  const options = (): HTMLElement[] =>
    Array.from(document.querySelectorAll(`${POPPER} [role="option"]`));

  function press(key: string): KeyboardEvent {
    const event = new KeyboardEvent('keydown', {
      bubbles: true,
      cancelable: true,
      key,
    });

    input().dispatchEvent(event);
    fixture.detectChanges();

    return event;
  }

  function create(setup?: (host: TestHostComponent) => void): void {
    fixture = TestBed.createComponent(TestHostComponent);
    setup?.(fixture.componentInstance);
    fixture.detectChanges();
  }

  afterEach(() => {
    fixture.destroy();
  });

  it('wraps the select trigger in the Dropdown root, as React does', () => {
    create();

    const dropdown = root().querySelector(':scope > .mzn-dropdown');

    expect(dropdown?.classList).toContain('mzn-dropdown--outside');
    expect(trigger().parentElement).toBe(dropdown);
    expect(trigger().classList).toContain('mzn-pagination-page-size__select');
    expect(root().querySelector('.mzn-select')).toBeNull();
    expect(input().value).toBe('20');
    expect(input().hasAttribute('placeholder')).toBe(false);
  });

  it('opens on click, emits the picked size as a number and closes', () => {
    create();
    trigger().click();
    fixture.detectChanges();

    expect(input().getAttribute('aria-expanded')).toBe('true');
    expect(options().map((o) => o.textContent?.trim())).toEqual([
      '10',
      '20',
      '50',
      '100',
    ]);

    options()[2].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.sizes).toEqual([50]);
    expect(input().getAttribute('aria-expanded')).toBe('false');
  });

  it('points aria-controls at the rendered listbox', () => {
    create();
    trigger().click();
    fixture.detectChanges();

    const id = input().getAttribute('aria-controls');

    expect(id).toBeTruthy();
    expect(document.getElementById(id as string)?.getAttribute('role')).toBe(
      'listbox',
    );
  });

  it.each(['ArrowDown', 'ArrowUp'])('opens on %s while closed', (key) => {
    create();

    const event = press(key);

    expect(event.defaultPrevented).toBe(true);
    expect(input().getAttribute('aria-expanded')).toBe('true');
  });

  it('moves one option per arrow key and selects with Enter', () => {
    create();
    press('ArrowDown');
    press('ArrowDown');
    press('ArrowDown');
    press('Enter');

    expect(fixture.componentInstance.sizes).toEqual([20]);
  });

  it('closes on Escape without selecting', () => {
    create();
    trigger().click();
    fixture.detectChanges();
    press('Escape');

    expect(input().getAttribute('aria-expanded')).toBe('false');
    expect(fixture.componentInstance.sizes).toEqual([]);
  });

  it('stays closed while disabled', () => {
    create((host) => {
      host.disabled = true;
    });
    trigger().click();
    fixture.detectChanges();
    press('ArrowDown');

    expect(input().disabled).toBe(true);
    expect(input().getAttribute('aria-expanded')).toBe('false');
  });
});
