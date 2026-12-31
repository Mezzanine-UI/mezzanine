import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  MznTranslate,
  type TransitionEasing,
  type TranslateFrom,
} from '@mezzanine-ui/ng/transition';
import { MznMessage } from './message.component';

@Component({
  standalone: true,
  imports: [MznMessage],
  template: `
    <div
      mznMessage
      message="Saved"
      messageKey="msg-1"
      [duration]="false"
      [easing]="easing"
      [from]="from"
      (enter)="events.push('enter')"
      (entered)="events.push('entered')"
    ></div>
  `,
})
class TestHostComponent {
  easing: TransitionEasing = { enter: 'linear', exit: 'linear' };
  events: string[] = [];
  from: TranslateFrom | undefined = undefined;
}

function render(overrides: Partial<TestHostComponent> = {}): {
  element: HTMLElement;
  flushEnter: () => void;
  host: TestHostComponent;
  translate: MznTranslate;
} {
  const fixture = TestBed.createComponent(TestHostComponent);

  Object.assign(fixture.componentInstance, overrides);
  fixture.detectChanges();

  const debugEl = fixture.debugElement.query(By.directive(MznMessage));

  return {
    element: debugEl.nativeElement,
    // Flush the queueMicrotask that flips the transition in, then the two
    // frames after which the transition starts.
    flushEnter: () => {
      jest.advanceTimersByTime(0);
      fixture.detectChanges();
      jest.advanceTimersByTime(40);
    },
    host: fixture.componentInstance,
    translate: debugEl.injector.get(MznTranslate),
  };
}

describe('MznMessage', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should slide in from the bottom by default', () => {
    const { translate } = render();

    expect(translate.from()).toBe('bottom');
  });

  it('should forward the from input to the transition', () => {
    const { translate } = render({ from: 'top' });

    expect(translate.from()).toBe('top');
  });

  it('should emit enter and entered around the enter transition', () => {
    const { element, flushEnter, host } = render();

    flushEnter();

    expect(host.events).toEqual(['enter']);

    jest.advanceTimersByTime(100);
    element.dispatchEvent(new Event('transitionend'));

    expect(host.events).toEqual(['enter', 'entered']);
  });

  it('should apply the easing input to the enter transition', () => {
    const { element, flushEnter } = render();

    flushEnter();

    expect(element.style.transition).toContain('linear');
  });
});
