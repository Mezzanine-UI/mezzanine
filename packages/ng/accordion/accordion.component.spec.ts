import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { getAutoSizeDuration } from '@mezzanine-ui/ng/transition';
import { MznAccordion } from './accordion.component';
import { MznAccordionTitle } from './accordion-title.component';
import { MznAccordionContent } from './accordion-content.component';
import { MznAccordionGroup } from './accordion-group.component';
import { MznAccordionActions } from './accordion-actions.component';

@Component({
  standalone: true,
  imports: [MznAccordion, MznAccordionTitle, MznAccordionContent],
  template: `
    <div
      mznAccordion
      [disabled]="disabled"
      [expanded]="expanded"
      [size]="size"
      (expandedChange)="onExpandedChange($event)"
    >
      <div mznAccordionTitle>測試標題</div>
      <div mznAccordionContent>測試內容</div>
    </div>
  `,
})
class TestHostComponent {
  disabled = false;
  expanded: boolean | undefined = undefined;
  size: 'main' | 'sub' = 'main';
  onExpandedChange = jest.fn();
}

function createFixture(overrides: Partial<TestHostComponent> = {}): {
  fixture: ComponentFixture<TestHostComponent>;
  host: TestHostComponent;
  getEl: () => HTMLElement;
} {
  const fixture = TestBed.createComponent(TestHostComponent);
  const host = fixture.componentInstance;

  Object.assign(host, overrides);
  fixture.detectChanges();

  return {
    fixture,
    host,
    getEl: (): HTMLElement =>
      fixture.nativeElement.querySelector('[mznAccordion]')!,
  };
}

describe('MznAccordion', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestHostComponent],
    });
  });

  it('should create', () => {
    const { getEl } = createFixture();

    expect(getEl()).toBeTruthy();
  });

  it('should apply host and size classes', () => {
    const { getEl } = createFixture();
    const el = getEl();

    expect(el.classList.contains('mzn-accordion')).toBe(true);
    expect(el.classList.contains('mzn-accordion--main')).toBe(true);
  });

  it('should apply sub size class', () => {
    const { getEl } = createFixture({ size: 'sub' });

    expect(getEl().classList.contains('mzn-accordion--sub')).toBe(true);
  });

  it('should apply disabled class', () => {
    const { getEl } = createFixture({ disabled: true });

    expect(getEl().classList.contains('mzn-accordion--disabled')).toBe(true);
  });

  it('should render title', () => {
    const { getEl } = createFixture();

    expect(getEl().textContent).toContain('測試標題');
  });

  it('should not render content by default', () => {
    const { getEl } = createFixture();

    // Collapsed content is unmounted once the collapse animation settles,
    // rather than kept in the DOM with display:none.
    expect(getEl().querySelector('[mznAccordionContent]')).toBeNull();
  });

  it('should show content when expanded is true', () => {
    const { getEl } = createFixture({ expanded: true });
    const content = getEl().querySelector(
      '[mznAccordionContent]',
    ) as HTMLElement;

    expect(content.style.display).not.toBe('none');
  });

  it('should toggle when title is clicked (uncontrolled)', () => {
    const { fixture, getEl, host } = createFixture();
    const button = getEl().querySelector('button')!;

    button.click();
    fixture.detectChanges();

    expect(host.onExpandedChange).toHaveBeenCalledWith(true);

    const content = getEl().querySelector(
      '[mznAccordionContent]',
    ) as HTMLElement;

    expect(content.style.display).not.toBe('none');
  });

  it('should emit expandedChange but not toggle internally in controlled mode', () => {
    const { fixture, getEl, host } = createFixture({ expanded: false });
    const button = getEl().querySelector('button')!;

    button.click();
    fixture.detectChanges();

    expect(host.onExpandedChange).toHaveBeenCalledWith(true);

    // Still collapsed — and therefore unmounted — because `expanded` is
    // controlled to false.
    expect(getEl().querySelector('[mznAccordionContent]')).toBeNull();
  });

  it('should not toggle when disabled', () => {
    const { fixture, getEl, host } = createFixture({ disabled: true });
    const button = getEl().querySelector('button')!;

    button.click();
    fixture.detectChanges();

    expect(host.onExpandedChange).not.toHaveBeenCalled();
  });
});

describe('MznAccordionGroup', () => {
  it('should create group', () => {
    TestBed.configureTestingModule({
      imports: [
        MznAccordionGroup,
        MznAccordion,
        MznAccordionTitle,
        MznAccordionContent,
      ],
    });

    const fixture = TestBed.createComponent(MznAccordionGroup);

    fixture.detectChanges();

    expect(
      fixture.nativeElement.classList.contains('mzn-accordion-group'),
    ).toBe(true);
  });
});

@Component({
  standalone: true,
  imports: [MznAccordionActions],
  template: `
    <div mznAccordionActions><button type="button">A</button></div>
    <div mznAccordionActions orientation="vertical">
      <button type="button">B</button>
    </div>
  `,
})
class AccordionActionsHostComponent {}

// React's AccordionActions is a ButtonGroup with role="group", which never
// gets aria-orientation (getButtonGroupAriaOrientation).
describe('MznAccordionActions ARIA (as React)', () => {
  it('should not emit aria-orientation on its role="group" host', () => {
    TestBed.configureTestingModule({
      imports: [AccordionActionsHostComponent],
    });
    const fixture = TestBed.createComponent(AccordionActionsHostComponent);

    fixture.detectChanges();

    const hosts = Array.from(
      fixture.nativeElement.querySelectorAll('[mznAccordionActions]'),
    ) as HTMLElement[];

    expect(hosts).toHaveLength(2);
    hosts.forEach((host) => {
      expect(host.getAttribute('role')).toBe('group');
      expect(host.hasAttribute('aria-orientation')).toBe(false);
    });
  });
});

// React wraps the content in Fade and Collapse; both are the shared ones here.
describe('MznAccordion content transition (as React)', () => {
  const contentOf = (el: HTMLElement): HTMLElement | null =>
    el.querySelector('[mznAccordionContent]');
  const collapseOf = (el: HTMLElement): HTMLElement | null =>
    el.querySelector('[mznCollapse]');

  beforeEach(() => {
    jest.useFakeTimers();
    // As in a browser, nothing inside a hidden element has a height.
    jest
      .spyOn(HTMLElement.prototype, 'clientHeight', 'get')
      .mockImplementation(function (this: HTMLElement) {
        return this.closest('[style*="display: none"]') ? 0 : 400;
      });
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  const toggle = (
    fixture: ComponentFixture<TestHostComponent>,
    el: HTMLElement,
  ): void => {
    el.querySelector('button')!.click();
    fixture.detectChanges();
  };

  const wait = (
    fixture: ComponentFixture<TestHostComponent>,
    ms: number,
  ): void => {
    jest.advanceTimersByTime(ms);
    fixture.detectChanges();
  };

  it('should take its height duration from the content height', () => {
    const { fixture, getEl } = createFixture();

    toggle(fixture, getEl());

    expect(collapseOf(getEl())?.style.transition).toContain(
      `height ${getAutoSizeDuration(400)}ms`,
    );
  });

  it('should settle open, then unmount the content after closing', () => {
    const { fixture, getEl } = createFixture();

    toggle(fixture, getEl());
    wait(fixture, 1000);

    expect(collapseOf(getEl())?.style.height).toBe('auto');
    expect(collapseOf(getEl())?.parentElement?.style.opacity).toBe('1');

    toggle(fixture, getEl());

    expect(contentOf(getEl())).not.toBeNull();

    wait(fixture, 1000);

    expect(contentOf(getEl())).toBeNull();
  });

  it('should keep the content when reopened while closing', () => {
    const { fixture, getEl } = createFixture();

    toggle(fixture, getEl());
    wait(fixture, 1000);

    const content = contentOf(getEl());

    toggle(fixture, getEl());
    wait(fixture, 100);
    toggle(fixture, getEl());
    wait(fixture, 1000);

    expect(contentOf(getEl())).toBe(content);
    expect(collapseOf(getEl())?.style.height).toBe('auto');
    expect(collapseOf(getEl())?.parentElement?.style.opacity).toBe('1');
  });
});
