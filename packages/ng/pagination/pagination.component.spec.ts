import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MznPagination } from './pagination.component';

@Component({
  standalone: true,
  imports: [MznPagination],
  template: `
    <div
      mznPagination
      [total]="total"
      [current]="current"
      [pageSize]="pageSize"
      [disabled]="disabled"
      (pageChanged)="onPageChange($event)"
    ></div>
  `,
})
class TestHostComponent {
  total = 100;
  current = 1;
  pageSize = 10;
  disabled = false;
  lastPage = 0;

  onPageChange(page: number): void {
    this.lastPage = page;
    this.current = page;
  }
}

function createFixture<T>(component: new () => T): {
  fixture: ReturnType<typeof TestBed.createComponent<T>>;
  host: T;
} {
  const fixture = TestBed.createComponent(component);

  fixture.detectChanges();

  return { fixture, host: fixture.componentInstance };
}

describe('MznPagination', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestHostComponent],
    });
  });

  it('should render pagination nav', () => {
    const { fixture } = createFixture(TestHostComponent);
    const nav = fixture.nativeElement.querySelector('[role="navigation"]');

    expect(nav).toBeTruthy();
  });

  it('should render page buttons', () => {
    const { fixture } = createFixture(TestHostComponent);
    const buttons = fixture.nativeElement.querySelectorAll(
      'button[type="button"]',
    );

    // previous + pages + next
    expect(buttons.length).toBeGreaterThan(2);
  });

  it('should mark current page as active', () => {
    const { fixture } = createFixture(TestHostComponent);
    const activeBtn = fixture.nativeElement.querySelector(
      '.mzn-pagination-item--active',
    );

    expect(activeBtn).toBeTruthy();
    expect(activeBtn.textContent.trim()).toBe('1');
  });

  it('should disable previous on first page', () => {
    const { fixture } = createFixture(TestHostComponent);
    const buttons = fixture.nativeElement.querySelectorAll(
      'button[type="button"]',
    );
    const prevBtn = buttons[0];

    expect(prevBtn.disabled).toBe(true);
  });

  it('should emit pageChanged on click', () => {
    const { fixture, host } = createFixture(TestHostComponent);
    const buttons = fixture.nativeElement.querySelectorAll(
      'button[type="button"]',
    );

    // Click page 2 (should be one of the buttons)
    const page2Btn = Array.from(buttons).find(
      (b) => (b as HTMLElement).textContent?.trim() === '2',
    ) as HTMLButtonElement;

    expect(page2Btn).toBeTruthy();

    page2Btn.click();
    fixture.detectChanges();

    expect(host.lastPage).toBe(2);
  });

  it('should render ellipsis for many pages', () => {
    const { fixture, host } = createFixture(TestHostComponent);

    host.current = 5;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();

    const ellipsis = fixture.nativeElement.querySelectorAll(
      '.mzn-pagination-item__ellipsis',
    );

    expect(ellipsis.length).toBeGreaterThan(0);
  });

  it('should disable next on last page', () => {
    const { fixture, host } = createFixture(TestHostComponent);

    host.current = 10;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll(
      'button[type="button"]',
    );
    const nextBtn = buttons[buttons.length - 1];

    expect(nextBtn.disabled).toBe(true);
  });

  it('should label the item buttons like React usePagination', () => {
    const { fixture } = createFixture(TestHostComponent);
    const buttons: HTMLButtonElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('button[type="button"]'),
    );
    const labels = buttons.map((b) => b.getAttribute('aria-label'));

    expect(labels[0]).toBe('Go to previous page');
    expect(labels[1]).toBe('Go to 1 page');
    expect(labels[labels.length - 1]).toBe('Go to next page');

    const itemHosts: HTMLElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('[mznPaginationItem]'),
    );

    expect(itemHosts.every((h) => !h.hasAttribute('aria-label'))).toBe(true);
  });

  describe('React-named API', () => {
    @Component({
      standalone: true,
      imports: [MznPagination],
      template: `
        <ng-template #custom let-item>
          <span class="custom-item">{{ item.type }}-{{ item.page }}</span>
        </ng-template>
        <div
          mznPagination
          [itemRender]="useCustom ? custom : undefined"
          [showPageSizeOptions]="true"
          [total]="50"
          (changePageSize)="sizes.push($event)"
          (pageSizeChanged)="legacySizes.push($event)"
        ></div>
      `,
    })
    class ReactApiHost {
      useCustom = false;
      sizes: number[] = [];
      legacySizes: number[] = [];
    }

    it('renders items through itemRender', () => {
      const fixture = TestBed.createComponent(ReactApiHost);

      fixture.componentInstance.useCustom = true;
      fixture.detectChanges();

      const custom = fixture.nativeElement.querySelectorAll('.custom-item');

      expect(custom.length).toBeGreaterThan(0);
      expect(custom[0].textContent).toBe('previous-0');
    });

    it('emits changePageSize together with pageSizeChanged', () => {
      const fixture = TestBed.createComponent(ReactApiHost);

      fixture.detectChanges();

      const pageSize = fixture.debugElement.query((de) =>
        de.nativeElement.hasAttribute?.('mznPaginationPageSize'),
      );

      pageSize.componentInstance.pageSizeChanged.emit(20);

      expect(fixture.componentInstance.sizes).toEqual([20]);
      expect(fixture.componentInstance.legacySizes).toEqual([20]);
    });
  });
});

@Component({
  standalone: true,
  imports: [MznPagination],
  template: `<nav mznPagination [total]="100"></nav>`,
})
class NativeNavHostComponent {}

// React renders a bare <nav>; its implicit role is already navigation.
describe('MznPagination role (as React)', () => {
  it('should leave the implicit role to a <nav> host', () => {
    TestBed.configureTestingModule({ imports: [NativeNavHostComponent] });
    const { fixture } = createFixture(NativeNavHostComponent);
    const nav = fixture.nativeElement.querySelector('nav') as HTMLElement;

    expect(nav.hasAttribute('role')).toBe(false);
    expect(nav.getAttribute('aria-label')).toBe('pagination navigation');
  });
});
