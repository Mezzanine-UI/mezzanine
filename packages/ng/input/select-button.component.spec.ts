import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { DropdownOption } from '@mezzanine-ui/core/dropdown';
import { MznInputSelectButton } from './select-button.component';

@Component({
  standalone: true,
  imports: [MznInputSelectButton],
  template: `
    <div
      mznInputSelectButton
      [options]="options"
      [value]="value"
      (select)="onSelect($event)"
    ></div>
    <div
      mznInputSelectButton
      [closeOnSelect]="false"
      [options]="options"
      (select)="onSelect($event)"
    ></div>
    <div mznInputSelectButton></div>
  `,
})
class TestHostComponent {
  readonly options: ReadonlyArray<DropdownOption> = [
    { id: 'https', name: 'https://' },
    { id: 'http', name: 'http://' },
  ];
  readonly value = 'https';
  readonly onSelect = jest.fn();
}

describe('MznInputSelectButton', () => {
  let fixture: ComponentFixture<TestHostComponent>;

  /** Opens the nth select button and returns its trigger. */
  const open = (index: number): HTMLButtonElement => {
    const trigger = fixture.nativeElement.querySelectorAll(
      '.mzn-input__select-button',
    )[index] as HTMLButtonElement;

    trigger.click();
    fixture.detectChanges();

    return trigger;
  };

  const options = (): HTMLElement[] =>
    Array.from(document.querySelectorAll<HTMLElement>('[role="option"]'));

  const press = (trigger: HTMLElement, key: string): void => {
    trigger.dispatchEvent(
      new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key }),
    );
    fixture.detectChanges();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
    fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('emits the id of the picked option once and closes', () => {
    const trigger = open(0);

    options()[1].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.onSelect.mock.calls).toEqual([['http']]);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('stays open after a click on an option when closeOnSelect is false', () => {
    const trigger = open(1);

    options()[1].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.onSelect).toHaveBeenCalledWith('http');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    press(trigger, 'Escape');

    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  // As in React, closeOnSelect covers clicks only.
  it('closes when Enter picks an option, whatever closeOnSelect is', () => {
    const trigger = open(1);

    press(trigger, 'ArrowDown');
    press(trigger, 'Enter');

    expect(fixture.componentInstance.onSelect.mock.calls).toEqual([['https']]);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it.each(['ArrowDown', 'ArrowUp'])('opens on %s, only with options', (key) => {
    const [trigger, , empty] = fixture.nativeElement.querySelectorAll(
      '.mzn-input__select-button',
    ) as NodeListOf<HTMLButtonElement>;

    press(trigger, key);
    press(empty, key);

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(empty.getAttribute('aria-expanded')).toBe('false');
  });

  it('keeps a native select event away from (select)', () => {
    fixture.nativeElement
      .querySelector('.mzn-input__select-button')
      .dispatchEvent(new Event('select', { bubbles: true }));

    expect(fixture.componentInstance.onSelect).not.toHaveBeenCalled();
  });
});
