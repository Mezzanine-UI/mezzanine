import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MznAlertBanner, AlertBannerAction } from './alert-banner.component';

@Component({
  standalone: true,
  imports: [MznAlertBanner],
  template: `
    <div
      mznAlertBanner
      [severity]="severity"
      [message]="message"
      [closable]="closable"
      [actions]="actions"
      (close)="onClose()"
      (closed)="onClosed()"
    ></div>
  `,
})
class TestHostComponent {
  severity: 'info' | 'warning' | 'error' = 'info';
  message = 'Test alert';
  closable = true;
  actions: AlertBannerAction[] = [];
  onClose = jest.fn();
  onClosed = jest.fn();
}

function createFixture(overrides: Partial<TestHostComponent> = {}): {
  fixture: ReturnType<typeof TestBed.createComponent<TestHostComponent>>;
  host: TestHostComponent;
  getHostElement: () => HTMLElement;
} {
  const fixture = TestBed.createComponent(TestHostComponent);
  const host = fixture.componentInstance;

  Object.assign(host, overrides);
  fixture.detectChanges();

  return {
    fixture,
    host,
    getHostElement: () =>
      document.querySelector('.mzn-alert-banner') as HTMLElement,
  };
}

describe('MznAlertBanner', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestHostComponent, NoopAnimationsModule],
    });
  });

  it('should render with host class', () => {
    const { getHostElement } = createFixture();

    expect(getHostElement()).toBeTruthy();
    expect(getHostElement().classList.contains('mzn-alert-banner')).toBe(true);
  });

  it('should apply severity class', () => {
    const { getHostElement } = createFixture({ severity: 'warning' });

    expect(
      getHostElement().classList.contains('mzn-alert-banner--warning'),
    ).toBe(true);
  });

  it('should render message text', () => {
    const { getHostElement } = createFixture({ message: 'Hello World' });

    expect(
      getHostElement().querySelector('.mzn-alert-banner__message')?.textContent,
    ).toContain('Hello World');
  });

  it('should render icon', () => {
    const { getHostElement } = createFixture();

    expect(getHostElement().querySelector('i[mznIcon]')).toBeTruthy();
  });

  it('should render close button when closable', () => {
    const { getHostElement } = createFixture({ closable: true });
    const closeBtn = getHostElement().querySelector('.mzn-alert-banner__close');

    expect(closeBtn).toBeTruthy();
  });

  it('should not render close button when not closable', () => {
    const { getHostElement } = createFixture({ closable: false });
    const closeBtn = getHostElement().querySelector('.mzn-alert-banner__close');

    expect(closeBtn).toBeNull();
  });

  it('should render actions', () => {
    const { getHostElement } = createFixture({
      actions: [
        { content: 'Action 1', onClick: jest.fn() },
        { content: 'Action 2', onClick: jest.fn() },
      ],
    });

    const actionBtns = getHostElement().querySelectorAll(
      '.mzn-alert-banner__actions button',
    );

    expect(actionBtns.length).toBe(2);
  });

  it('should cap actions at 2', () => {
    const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

    const { getHostElement } = createFixture({
      actions: [
        { content: 'A1', onClick: jest.fn() },
        { content: 'A2', onClick: jest.fn() },
        { content: 'A3', onClick: jest.fn() },
      ],
    });

    const actionBtns = getHostElement().querySelectorAll(
      '.mzn-alert-banner__actions button',
    );

    expect(actionBtns.length).toBe(2);
    consoleSpy.mockRestore();
  });

  it('should emit close and closed after the exit animation', () => {
    jest.useFakeTimers();

    try {
      const { getHostElement, host } = createFixture();
      const closeBtn = getHostElement().querySelector(
        '.mzn-alert-banner__close',
      ) as HTMLElement;

      closeBtn.click();

      expect(host.onClose).not.toHaveBeenCalled();

      jest.runAllTimers();

      expect(host.onClose).toHaveBeenCalledTimes(1);
      expect(host.onClosed).toHaveBeenCalledTimes(1);
    } finally {
      jest.useRealTimers();
    }
  });

  it('should not submit a surrounding form from an action', () => {
    const { getHostElement } = createFixture({
      actions: [{ content: 'A', onClick: (): void => {} }],
      closable: false,
    });

    expect(getHostElement().querySelector('button')?.type).toBe('button');
  });
});
