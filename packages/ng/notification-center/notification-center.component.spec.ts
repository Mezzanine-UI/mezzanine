import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import type { DropdownOption } from '@mezzanine-ui/core/dropdown';
import type { NotificationType } from '@mezzanine-ui/core/notification-center';
import type { ButtonProps } from '@mezzanine-ui/ng/button';
import { MznDropdown } from '@mezzanine-ui/ng/dropdown';
import { MznNotificationCenter } from './notification-center.component';
import { MznNotificationCenterContainer } from './notification-center-container.component';
import { MznNotificationCenterDrawer } from './notification-center-drawer.component';

@Component({
  standalone: true,
  imports: [MznNotificationCenter],
  template: `
    <div
      mznNotificationCenter
      [timeStamp]="timeStamp"
      [timeStampLocale]="timeStampLocale"
      [type]="type"
    ></div>
  `,
})
class TestHostComponent {
  timeStamp: number = Date.now();
  timeStampLocale = 'zh-TW';
  type: NotificationType = 'drawer';
}

/** Records every React-named output and its deprecated twin. */
@Component({
  standalone: true,
  imports: [MznNotificationCenter],
  template: `
    <div
      mznNotificationCenter
      reference="ref-1"
      title="Title"
      [easing]="easing"
      [options]="options"
      [showCancelButton]="true"
      [showConfirmButton]="true"
      [type]="type"
      (badgeClick)="log('badgeClick')"
      (badgeClicked)="log('badgeClicked')"
      (badgeSelect)="log('badgeSelect', $event.id)"
      (badgeSelected)="log('badgeSelected', $event.id)"
      (cancel)="log('cancel')"
      (cancelled)="log('cancelled')"
      (close)="log('close', $event)"
      (closed)="log('closed', $event)"
      (confirm)="log('confirm')"
      (confirmed)="log('confirmed')"
      (enter)="log('enter')"
      (entered)="log('entered')"
      (exit)="log('exit')"
      (exited)="log('exited')"
    ></div>
  `,
})
class OutputsHostComponent {
  easing: string | undefined = undefined;
  events: string[] = [];
  options: DropdownOption[] = [{ id: 'read', name: 'Mark as read' }];
  type: NotificationType = 'notification';

  log(name: string, payload?: unknown): void {
    this.events.push(payload === undefined ? name : `${name}:${payload}`);
  }
}

/** Container with more items than `maxVisibleNotifications`. */
@Component({
  standalone: true,
  imports: [MznNotificationCenterContainer],
  template: `
    <div
      mznNotificationCenterContainer
      [items]="items"
      [maxVisibleNotifications]="1"
      (viewAll)="events.push('viewAll')"
      (viewAllClicked)="events.push('viewAllClicked')"
    >
      <ng-template #itemTemplate let-item>
        <p>{{ item.key }}</p>
      </ng-template>
    </div>
  `,
})
class ContainerHostComponent {
  events: string[] = [];
  items = [{ key: 'a' }, { key: 'b' }];
}

function createFixture(overrides: Partial<TestHostComponent> = {}): {
  fixture: ReturnType<typeof TestBed.createComponent<TestHostComponent>>;
  getTimeStampText: () => string | undefined;
} {
  const fixture = TestBed.createComponent(TestHostComponent);

  Object.assign(fixture.componentInstance, overrides);
  fixture.detectChanges();

  return {
    fixture,
    getTimeStampText: () =>
      document
        .querySelector('.mzn-notification-center__time-stamp')
        ?.textContent?.trim(),
  };
}

@Component({
  standalone: true,
  imports: [MznNotificationCenterDrawer],
  template: `<div mznNotificationCenterDrawer [open]="false"></div>`,
})
class DrawerHostComponent {}

describe('MznNotificationCenter', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 10, 2, 12, 0, 0));

    TestBed.configureTestingModule({
      imports: [TestHostComponent],
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('input: timeStamp', () => {
    it('should render localized text instead of hard-coded "now" within one minute', () => {
      const { getTimeStampText } = createFixture({ timeStamp: Date.now() });

      expect(getTimeStampText()).toBe('現在');
    });

    it('should follow timeStampLocale within one minute', () => {
      const { getTimeStampText } = createFixture({
        timeStamp: Date.now(),
        timeStampLocale: 'en-US',
      });

      expect(getTimeStampText()).toBe('now');
    });

    it('should refresh relative text as time passes without input changes', () => {
      const { fixture, getTimeStampText } = createFixture({
        timeStamp: Date.now(),
      });

      jest.advanceTimersByTime(3 * 60 * 1000);
      fixture.detectChanges();

      expect(getTimeStampText()).toBe('3 分鐘前');
    });

    it('should switch to date format after crossing midnight', () => {
      jest.setSystemTime(new Date(2026, 10, 2, 23, 59, 30));

      const { fixture, getTimeStampText } = createFixture({
        timeStamp: Date.now(),
      });

      jest.advanceTimersByTime(60 * 1000);
      fixture.detectChanges();

      expect(getTimeStampText()).toBe('2026-11-02');
    });

    it('should clear refresh timer on destroy', () => {
      const clearIntervalSpy = jest.spyOn(window, 'clearInterval');
      const { fixture } = createFixture({ timeStamp: Date.now() });

      fixture.destroy();

      expect(clearIntervalSpy).toHaveBeenCalled();

      clearIntervalSpy.mockRestore();
    });
  });
});

describe('MznNotificationCenter outputs', () => {
  beforeEach(() => {
    jest.useFakeTimers();

    TestBed.configureTestingModule({
      imports: [OutputsHostComponent],
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  function render(overrides: Partial<OutputsHostComponent> = {}): {
    fixture: ReturnType<typeof TestBed.createComponent<OutputsHostComponent>>;
    hostEl: HTMLElement;
    host: OutputsHostComponent;
  } {
    const fixture = TestBed.createComponent(OutputsHostComponent);

    Object.assign(fixture.componentInstance, overrides);
    fixture.detectChanges();

    return {
      fixture,
      hostEl: fixture.nativeElement.querySelector('[mznNotificationCenter]'),
      host: fixture.componentInstance,
    };
  }

  function clickButton(hostEl: HTMLElement, text: string): void {
    const button = Array.from(hostEl.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === text,
    ) as HTMLButtonElement;

    button.click();
  }

  it('should emit enter and entered around the enter transition', () => {
    const { hostEl, host } = render();

    // Flush the queueMicrotask that starts the enter transition.
    jest.advanceTimersByTime(0);

    expect(host.events).toEqual(['enter']);

    jest.advanceTimersByTime(100);
    hostEl.dispatchEvent(new Event('transitionend'));

    expect(host.events).toEqual(['enter', 'entered']);
  });

  it('should apply the easing input to the enter transition', () => {
    const { hostEl } = render({ easing: 'linear' });

    // Flush the queueMicrotask that starts the enter transition.
    jest.advanceTimersByTime(0);

    expect(hostEl.style.transition).toContain('linear');
  });

  it('should emit confirm, confirmed, exit and exited when confirm is clicked', () => {
    const { hostEl, host } = render();

    clickButton(hostEl, 'Confirm');
    hostEl.dispatchEvent(new Event('transitionend'));

    expect(host.events).toEqual(['confirm', 'confirmed', 'exit', 'exited']);
  });

  it('should emit cancel and cancelled when cancel is clicked', () => {
    const { hostEl, host } = render();

    clickButton(hostEl, 'Cancel');

    expect(host.events).toEqual(['cancel', 'cancelled', 'exit']);
  });

  it('should emit close and closed with the reference when the close icon is clicked', () => {
    const { hostEl, host } = render();

    (
      hostEl.querySelector(
        '.mzn-notification-center__close-icon',
      ) as HTMLElement
    ).click();

    expect(host.events).toEqual(['close:ref-1', 'closed:ref-1', 'exit']);
  });

  it('should emit close and closed when the drawer dot button is clicked', () => {
    const { hostEl, host } = render({ type: 'drawer' });

    (
      hostEl.querySelector(
        '.mzn-notification-center__dot-icon-button',
      ) as HTMLElement
    ).click();

    expect(host.events).toEqual(['close:ref-1', 'closed:ref-1']);
  });

  it('should emit badgeClick and badgeClicked when the drawer badge icon is clicked', () => {
    const { hostEl, host } = render({ type: 'drawer' });

    (
      hostEl.querySelector(
        '.mzn-notification-center__close-icon',
      ) as HTMLElement
    ).click();

    expect(host.events).toEqual(['badgeClick', 'badgeClicked']);
  });

  it('should emit badgeSelect and badgeSelected when a drawer option is selected', () => {
    const { fixture, host } = render({ type: 'drawer' });

    fixture.debugElement
      .query(By.directive(MznDropdown))
      .triggerEventHandler('select', { id: 'read', name: 'Mark as read' });

    expect(host.events).toEqual(['badgeSelect:read', 'badgeSelected:read']);
  });
});

describe('MznNotificationCenterContainer outputs', () => {
  it('should emit viewAll and viewAllClicked when the view-all button is clicked', () => {
    TestBed.configureTestingModule({ imports: [ContainerHostComponent] });

    const fixture = TestBed.createComponent(ContainerHostComponent);

    fixture.detectChanges();

    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');

    expect(button.type).toBe('button');
    button.click();

    expect(fixture.componentInstance.events).toEqual([
      'viewAll',
      'viewAllClicked',
    ]);
  });
});

describe('MznNotificationCenterDrawer', () => {
  it('should not generate a box for its host', () => {
    const fixture = TestBed.createComponent(DrawerHostComponent);

    fixture.detectChanges();

    const drawerHost = fixture.nativeElement.querySelector(
      '[mznNotificationCenterDrawer]',
    ) as HTMLElement;

    expect(drawerHost.style.display).toBe('contents');
  });
});

describe('MznNotificationCenter buttons', () => {
  it.each([
    ['notification', 2],
    ['drawer', 1],
  ] as const)(
    'should not submit a surrounding form from a %s',
    (type, count) => {
      const fixture = TestBed.createComponent(OutputsHostComponent);

      fixture.componentInstance.type = type;
      fixture.detectChanges();

      const buttons: HTMLButtonElement[] = Array.from(
        fixture.nativeElement.querySelectorAll('button'),
      );

      expect(buttons.map((button) => button.type)).toEqual(
        Array(count).fill('button'),
      );
    },
  );
});

@Component({
  imports: [MznNotificationCenter],
  template: `
    <div
      mznNotificationCenter
      cancelButtonText="No"
      confirmButtonText="Yes"
      [cancelButtonProps]="cancelButtonProps"
      [confirmButtonProps]="confirmButtonProps"
      [showCancelButton]="true"
      [showConfirmButton]="true"
      (cancel)="events.push('cancel')"
      (confirm)="events.push('confirm')"
    ></div>
  `,
})
class ButtonPropsHost {
  cancelButtonProps?: ButtonProps;
  confirmButtonProps?: ButtonProps;
  events: string[] = [];
}

describe('MznNotificationCenter button props', () => {
  const setup = (props: Partial<ButtonPropsHost> = {}) => {
    const fixture = TestBed.createComponent(ButtonPropsHost);

    Object.assign(fixture.componentInstance, props);
    fixture.detectChanges();

    const [cancel, confirm]: HTMLButtonElement[] = Array.from(
      fixture.nativeElement.querySelectorAll(
        '.mzn-notification-center__action button',
      ),
    );

    return { cancel, confirm, events: fixture.componentInstance.events };
  };

  it('should keep the default look and outputs without them', () => {
    const { cancel, confirm, events } = setup();

    expect(cancel.className).toContain('mzn-button--base-secondary');
    expect(cancel.className).toContain('mzn-button--minor');
    expect(cancel.getAttribute('type')).toBe('button');
    expect(confirm.className).toContain('mzn-button--base-primary');
    expect(confirm.className).toContain('mzn-button--minor');
    expect(confirm.getAttribute('type')).toBe('button');

    cancel.click();
    confirm.click();
    expect(events).toEqual(['cancel', 'confirm']);
  });

  it('should let them replace the defaults but not the text', () => {
    const { cancel, confirm } = setup({
      cancelButtonProps: {
        children: 'Ignored',
        size: 'sub',
        type: 'submit',
        variant: 'destructive-primary',
      },
      confirmButtonProps: { disabled: true, variant: 'base-tertiary' },
    });

    expect(cancel.className).toContain('mzn-button--destructive-primary');
    expect(cancel.className).toContain('mzn-button--sub');
    expect(cancel.getAttribute('type')).toBe('submit');
    expect(cancel.textContent?.trim()).toBe('No');
    expect(confirm.className).toContain('mzn-button--base-tertiary');
    expect(confirm.className).toContain('mzn-button--minor');
    expect(confirm.disabled).toBe(true);
  });

  it('should call their onClick instead of the outputs, as React', () => {
    const onCancel = jest.fn();
    const onConfirm = jest.fn();
    const { cancel, confirm, events } = setup({
      cancelButtonProps: { onClick: onCancel },
      confirmButtonProps: { onClick: onConfirm },
    });

    cancel.click();
    confirm.click();

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(events).toEqual([]);
  });
});
