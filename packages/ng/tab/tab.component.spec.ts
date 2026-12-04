import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MznTabs } from './tabs.component';
import { MznTabItem } from './tab-item.component';

@Component({
  standalone: true,
  imports: [MznTabs, MznTabItem],
  template: `
    <div
      mznTabs
      [activeKey]="activeKey"
      (activeKeyChange)="activeKey = $event"
      (change)="changes.push($event)"
    >
      <button mznTabItem [key]="0">Tab 1</button>
      <button mznTabItem [key]="1">Tab 2</button>
      <button mznTabItem [key]="2" [disabled]="true">Tab 3</button>
    </div>
  `,
})
class TestHostComponent {
  activeKey: string | number = 0;
  changes: Array<{ activeKey: string | number; index: number }> = [];
}

@Component({
  standalone: true,
  imports: [MznTabs, MznTabItem],
  template: `
    <div mznTabs [defaultActiveKey]="1">
      <button mznTabItem [key]="0">Tab 1</button>
      <button mznTabItem [key]="1">Tab 2</button>
      <button mznTabItem [key]="2">Tab 3</button>
    </div>
  `,
})
class UncontrolledTestHostComponent {}

function createFixture(): {
  fixture: ReturnType<typeof TestBed.createComponent<TestHostComponent>>;
  host: TestHostComponent;
} {
  const fixture = TestBed.createComponent(TestHostComponent);

  fixture.detectChanges();

  return { fixture, host: fixture.componentInstance };
}

describe('MznTabs', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestHostComponent, UncontrolledTestHostComponent],
    });
  });

  it('should render tabs', () => {
    const { fixture } = createFixture();
    const tabs = fixture.nativeElement.querySelectorAll('button');

    expect(tabs.length).toBe(3);
  });

  it('should render tab labels', () => {
    const { fixture } = createFixture();
    const text = fixture.nativeElement.textContent;

    expect(text).toContain('Tab 1');
    expect(text).toContain('Tab 2');
  });

  it('should mark active tab', () => {
    const { fixture } = createFixture();
    const buttons = fixture.nativeElement.querySelectorAll('button');

    expect(buttons[0].classList.contains('mzn-tab__item--active')).toBe(true);
    expect(buttons[1].classList.contains('mzn-tab__item--active')).toBe(false);
  });

  it('should render active bar', () => {
    const { fixture } = createFixture();
    const bar = fixture.nativeElement.querySelector('.mzn-tab__active-bar');

    expect(bar).toBeTruthy();
  });

  it('should apply horizontal class by default', () => {
    const { fixture } = createFixture();
    const host = fixture.nativeElement.querySelector('.mzn-tab');

    expect(host.classList.contains('mzn-tab--horizontal')).toBe(true);
  });

  it('should disable tab 3', () => {
    const { fixture } = createFixture();
    const buttons = fixture.nativeElement.querySelectorAll(
      'button',
    ) as NodeListOf<HTMLButtonElement>;

    expect(buttons[2].disabled).toBe(true);
  });

  it('should support uncontrolled mode with defaultActiveKey', () => {
    const fixture = TestBed.createComponent(UncontrolledTestHostComponent);

    fixture.detectChanges();
    const buttons = fixture.nativeElement.querySelectorAll('button');

    expect(buttons[1].classList.contains('mzn-tab__item--active')).toBe(true);
    expect(buttons[0].classList.contains('mzn-tab__item--active')).toBe(false);
  });

  it('emits change with the new key and index, mirroring React onChange', () => {
    const { fixture, host } = createFixture();
    const buttons = fixture.nativeElement.querySelectorAll('button');

    buttons[0].click();
    expect(host.changes).toEqual([]);

    buttons[1].click();
    fixture.detectChanges();

    expect(host.changes).toEqual([{ activeKey: 1, index: 1 }]);
    expect(host.activeKey).toBe(1);
  });
});

@Component({
  standalone: true,
  imports: [MznTabs, MznTabItem],
  template: `
    <div (change)="ancestorEvents.push($event)">
      <div mznTabs [activeKey]="0" (change)="changes.push($event)">
        <div mznTabItem [key]="0">
          <input class="projected" (change)="inputEvents.push($event)" />
        </div>
        <button mznTabItem [key]="1">Tab 2</button>
      </div>
    </div>
  `,
})
class ProjectedControlTestHostComponent {
  ancestorEvents: unknown[] = [];
  changes: unknown[] = [];
  inputEvents: unknown[] = [];
}

describe('MznTabs native change from projected content', () => {
  it('does not reach (change) handlers, while the control still handles it', () => {
    const fixture = TestBed.createComponent(ProjectedControlTestHostComponent);

    fixture.detectChanges();

    const host = fixture.componentInstance;
    const root = fixture.nativeElement as HTMLElement;

    root
      .querySelector('.projected')!
      .dispatchEvent(new Event('change', { bubbles: true }));

    expect(host.inputEvents).toHaveLength(1);
    expect(host.changes).toEqual([]);
    expect(host.ancestorEvents).toEqual([]);

    root.querySelectorAll<HTMLElement>('[mznTabItem]')[1].click();
    fixture.detectChanges();

    expect(host.changes).toEqual([{ activeKey: 1, index: 1 }]);
  });
});
