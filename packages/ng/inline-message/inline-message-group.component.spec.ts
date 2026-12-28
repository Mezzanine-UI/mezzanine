import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  InlineMessageGroupItem,
  MznInlineMessageGroup,
} from './inline-message-group.component';

@Component({
  standalone: true,
  imports: [MznInlineMessageGroup],
  template: `
    <div
      mznInlineMessageGroup
      [items]="items"
      (itemClose)="onItemClose($event)"
    ></div>
  `,
})
class TestHostComponent {
  items: ReadonlyArray<InlineMessageGroupItem> = [];
  closedKeys: Array<string | number> = [];

  onItemClose(key: string | number): void {
    this.closedKeys.push(key);
  }
}

function createFixture(overrides: Partial<TestHostComponent> = {}): {
  fixture: ReturnType<typeof TestBed.createComponent<TestHostComponent>>;
  host: TestHostComponent;
} {
  const fixture = TestBed.createComponent(TestHostComponent);
  const host = fixture.componentInstance;

  Object.assign(host, overrides);
  fixture.detectChanges();

  return { fixture, host };
}

describe('MznInlineMessageGroup', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestHostComponent],
    });
  });

  it('should render with host class mzn-inline-message-group', () => {
    const { fixture } = createFixture();
    const el = fixture.nativeElement.querySelector('.mzn-inline-message-group');

    expect(el).toBeTruthy();
  });

  it('should forward multiline to each item', () => {
    const { fixture } = createFixture({
      items: [
        { key: 'a', severity: 'info', content: 'A', multiline: true },
        { key: 'b', severity: 'warning', content: 'B' },
      ],
    });
    const messages: HTMLElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('.mzn-inline-message'),
    );

    expect(
      messages.map((el) =>
        el.classList.contains('mzn-inline-message--multiline'),
      ),
    ).toEqual([true, false]);
  });

  it('should have role="region" and aria-live="polite"', () => {
    const { fixture } = createFixture();
    const el = fixture.nativeElement.querySelector('[mznInlineMessageGroup]');

    expect(el.getAttribute('role')).toBe('region');
    expect(el.getAttribute('aria-live')).toBe('polite');
  });

  it('should render items as MznInlineMessage components', () => {
    const items: ReadonlyArray<InlineMessageGroupItem> = [
      { key: 'info-1', severity: 'info', content: 'Info message' },
      { key: 'error-1', severity: 'error', content: 'Error message' },
    ];
    const { fixture } = createFixture({ items });
    const messages =
      fixture.nativeElement.querySelectorAll('[mznInlineMessage]');

    expect(messages.length).toBe(2);
    expect(fixture.nativeElement.textContent).toContain('Info message');
    expect(fixture.nativeElement.textContent).toContain('Error message');
  });

  it('should emit itemClose with key when item is closed', () => {
    const items: ReadonlyArray<InlineMessageGroupItem> = [
      { key: 'info-1', severity: 'info', content: 'Info message' },
    ];
    const { fixture, host } = createFixture({ items });
    const clearBtn = fixture.nativeElement.querySelector(
      'button[mznClearActions]',
    ) as HTMLButtonElement;

    clearBtn.click();
    fixture.detectChanges();

    expect(host.closedKeys).toContain('info-1');
  });
});
