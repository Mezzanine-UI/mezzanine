import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { MznButton } from '../button/button.directive';
import { MznPageFooter } from './page-footer.component';

@Component({
  standalone: true,
  imports: [MznPageFooter, MznButton],
  template: `
    <div
      mznPageFooter
      type="standard"
      supportingActionName="查看紀錄"
      warningMessage="部分內容未通過驗證"
    >
      <div actions>
        <button mznButton variant="base-secondary">取消</button>
        <button mznButton variant="base-primary">儲存</button>
      </div>
    </div>
  `,
})
class StandardTypeHost {}

@Component({
  standalone: true,
  imports: [MznPageFooter, MznButton],
  template: `
    <div
      mznPageFooter
      type="information"
      annotation="發佈後將無法編輯，請確認內容無誤"
    >
      <div actions>
        <button mznButton variant="base-primary">發佈</button>
      </div>
    </div>
  `,
})
class InformationTypeHost {}

@Component({
  standalone: true,
  imports: [MznPageFooter, MznButton],
  template: `
    <div mznPageFooter type="overflow">
      <div actions>
        <button mznButton variant="base-primary">儲存</button>
      </div>
    </div>
  `,
})
class OverflowTypeHost {}

describe('MznPageFooter', () => {
  describe('standard type', () => {
    let fixture: ComponentFixture<StandardTypeHost>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [StandardTypeHost],
      }).compileComponents();

      fixture = TestBed.createComponent(StandardTypeHost);
      fixture.detectChanges();
    });

    it('should render with host class', () => {
      const el = fixture.nativeElement.querySelector('[mznPageFooter]');

      expect(el).toBeTruthy();
      expect(el.classList.contains('mzn-page-footer')).toBe(true);
    });

    it('should render supporting action button with given name', () => {
      const btn = fixture.nativeElement.querySelector('button[mznButton]');

      expect(btn?.textContent?.trim()).toContain('查看紀錄');
    });

    it('should render warning message', () => {
      const el = fixture.nativeElement.querySelector('[mznPageFooter]');
      const messageDiv = el.querySelector('.mzn-page-footer__message');

      expect(messageDiv?.textContent?.trim()).toContain('部分內容未通過驗證');
    });

    it('should project action buttons', () => {
      const actions = fixture.nativeElement.querySelector('[actions]');

      expect(actions?.textContent).toContain('取消');
      expect(actions?.textContent).toContain('儲存');
    });
  });

  describe('information type', () => {
    let fixture: ComponentFixture<InformationTypeHost>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [InformationTypeHost],
      }).compileComponents();

      fixture = TestBed.createComponent(InformationTypeHost);
      fixture.detectChanges();
    });

    it('should render annotation text', () => {
      const annotationDiv = fixture.nativeElement.querySelector(
        '.mzn-page-footer__annotation',
      );

      expect(annotationDiv?.textContent?.trim()).toContain(
        '發佈後將無法編輯，請確認內容無誤',
      );
    });
  });

  describe('overflow type', () => {
    let fixture: ComponentFixture<OverflowTypeHost>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [OverflowTypeHost],
      }).compileComponents();

      fixture = TestBed.createComponent(OverflowTypeHost);
      fixture.detectChanges();
    });

    it('should name the icon-only trigger (#495)', () => {
      const btn = fixture.nativeElement.querySelector(
        '.mzn-page-footer__annotation button[mznButton]',
      );

      expect(btn.getAttribute('aria-label')).toBe('More actions');
    });

    it('should render icon-only button in annotation area', () => {
      const annotationDiv = fixture.nativeElement.querySelector(
        '.mzn-page-footer__annotation',
      );
      const btn = annotationDiv?.querySelector('button[mznButton]');

      expect(btn).toBeTruthy();
    });
  });
});

describe('MznPageFooter annotationClassName (as React)', () => {
  @Component({
    standalone: true,
    imports: [MznPageFooter],
    template: `
      <div
        mznPageFooter
        type="information"
        annotation="Note"
        [annotationClassName]="annotationClassName"
      ></div>
    `,
  })
  class AnnotationClassHost {
    annotationClassName: string | undefined = undefined;
  }

  it('appends annotationClassName to the annotation wrapper only when set', () => {
    TestBed.configureTestingModule({ imports: [AnnotationClassHost] });

    const fixture = TestBed.createComponent(AnnotationClassHost);

    fixture.detectChanges();

    const wrapper = (): HTMLElement =>
      fixture.nativeElement.querySelector('.mzn-page-footer__annotation');

    expect(wrapper().className).toBe('mzn-page-footer__annotation');

    fixture.componentInstance.annotationClassName = 'foo';
    fixture.changeDetectorRef.detectChanges();
    fixture.detectChanges();

    expect(wrapper().className).toBe('mzn-page-footer__annotation foo');
  });
});
