import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmptySize } from '@mezzanine-ui/core/empty';
import { MznEmpty } from './empty.component';
import { EmptyType } from './typings';

@Component({
  standalone: true,
  imports: [MznEmpty],
  template: `
    <div
      mznEmpty
      [title]="title"
      [type]="type"
      [size]="size"
      [description]="description"
    >
      <button actions>Action</button>
    </div>
  `,
})
class TestHostComponent {
  description?: string;
  size: EmptySize = 'main';
  title = '尚無資料';
  type: EmptyType = 'initial-data';
}

@Component({
  standalone: true,
  imports: [MznEmpty],
  template: `<div mznEmpty title="尚無資料"></div>`,
})
class TestNoActionsHostComponent {}

@Component({
  standalone: true,
  imports: [MznEmpty],
  template: `
    <div mznEmpty title="尚無資料">
      @if (showAction) {
        <button actions>Action</button>
      }
    </div>
  `,
})
class TestConditionalActionsHostComponent {
  showAction = false;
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
      fixture.nativeElement.querySelector('[mznEmpty]')!,
  };
}

describe('MznEmpty', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestHostComponent],
    });
  });

  it('should create', () => {
    const { getEl } = createFixture();

    expect(getEl()).toBeTruthy();
  });

  it('should apply host class and size class', () => {
    const { getEl } = createFixture();
    const el = getEl();

    expect(el.classList.contains('mzn-empty')).toBe(true);
    expect(el.classList.contains('mzn-empty--main')).toBe(true);
  });

  it('should render title', () => {
    const { getEl } = createFixture();

    expect(getEl().querySelector('.mzn-empty__title')?.textContent).toContain(
      '尚無資料',
    );
  });

  it('should render main SVG icon for non-custom type at main size', () => {
    const { getEl } = createFixture({ type: 'initial-data', size: 'main' });

    expect(getEl().querySelector('[mznEmptyMainInitialDataIcon]')).toBeTruthy();
    expect(getEl().querySelector('i[mznIcon]')).toBeNull();
  });

  it('should render the main pictogram as the svg itself, like React', () => {
    const { getEl } = createFixture({ type: 'initial-data', size: 'main' });
    const icon = getEl().querySelector('.mzn-empty__icon');

    expect(icon?.tagName.toLowerCase()).toBe('svg');
    expect(icon?.getAttribute('viewBox')).toBe('0 0 64 64');
    expect(icon?.firstElementChild?.namespaceURI).toBe(
      'http://www.w3.org/2000/svg',
    );
  });

  it('should render mzn-icon for non-custom type at sub size', () => {
    const { getEl } = createFixture({ type: 'initial-data', size: 'sub' });

    expect(getEl().querySelector('i[mznIcon]')).toBeTruthy();
    expect(getEl().querySelector('[mznEmptyMainInitialDataIcon]')).toBeNull();
  });

  it('should render main result SVG icon at main size', () => {
    const { getEl } = createFixture({ type: 'result', size: 'main' });

    expect(getEl().querySelector('[mznEmptyMainResultIcon]')).toBeTruthy();
  });

  it('should render main system SVG icon at main size', () => {
    const { getEl } = createFixture({ type: 'system', size: 'main' });

    expect(getEl().querySelector('[mznEmptyMainSystemIcon]')).toBeTruthy();
  });

  it('should render main notification SVG icon at main size', () => {
    const { getEl } = createFixture({ type: 'notification', size: 'main' });

    expect(
      getEl().querySelector('[mznEmptyMainNotificationIcon]'),
    ).toBeTruthy();
  });

  it('should render description when provided', () => {
    const { getEl } = createFixture({ description: '請先建立資料' });

    expect(
      getEl().querySelector('.mzn-empty__description')?.textContent,
    ).toContain('請先建立資料');
  });

  it('should not render description when not provided', () => {
    const { getEl } = createFixture();

    expect(getEl().querySelector('.mzn-empty__description')).toBeNull();
  });

  it('should apply sub size class', () => {
    const { getEl } = createFixture({ size: 'sub' });

    expect(getEl().classList.contains('mzn-empty--sub')).toBe(true);
  });

  it('should render projected action content', () => {
    const { getEl } = createFixture();
    const actionsArea = getEl().querySelector('.mzn-empty__actions');

    expect(actionsArea?.querySelector('button')?.textContent).toContain(
      'Action',
    );
  });

  it('should not render actions area for minor size', () => {
    const { getEl } = createFixture({ size: 'minor' });

    expect(getEl().querySelector('.mzn-empty__actions')).toBeNull();
  });

  it('should not render icon for custom type', () => {
    const { getEl } = createFixture({ type: 'custom' });

    expect(getEl().querySelector('i[mznIcon]')).toBeNull();
    expect(getEl().querySelector('[mznEmptyMainInitialDataIcon]')).toBeNull();
  });

  describe('actions container (as React)', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        imports: [
          TestConditionalActionsHostComponent,
          TestNoActionsHostComponent,
        ],
      });
    });

    it('should not render the actions container when nothing is projected', async () => {
      const fixture = TestBed.createComponent(TestNoActionsHostComponent);

      // The projected content is checked after render (afterRenderEffect),
      // which runs on an application tick.
      fixture.autoDetectChanges();
      await fixture.whenStable();

      expect(
        fixture.nativeElement.querySelector('.mzn-empty__actions'),
      ).toBeNull();
    });

    it('should keep the actions container for conditionally projected actions', async () => {
      const fixture = TestBed.createComponent(
        TestConditionalActionsHostComponent,
      );

      fixture.autoDetectChanges();
      await fixture.whenStable();
      fixture.componentInstance.showAction = true;
      fixture.changeDetectorRef.markForCheck();
      await fixture.whenStable();

      const actionsArea = fixture.nativeElement.querySelector(
        '.mzn-empty__actions',
      );

      expect(actionsArea?.querySelector('button')?.textContent).toContain(
        'Action',
      );
    });
  });
});
