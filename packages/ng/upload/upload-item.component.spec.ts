import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { UploadItemStatus } from '@mezzanine-ui/core/upload';
import { MznUploadItem } from './upload-item.component';

@Component({
  standalone: true,
  imports: [MznUploadItem],
  template: `
    <div mznUploadItem [file]="file" [status]="status" type="icon"></div>
  `,
})
class TestHostComponent {
  file = new File([new Uint8Array(2048)], 'document.pdf', {
    type: 'application/pdf',
  });
  status: UploadItemStatus = 'done';
}

function render(status: UploadItemStatus): HTMLElement {
  const fixture = TestBed.createComponent(TestHostComponent);

  fixture.componentInstance.status = status;
  fixture.detectChanges();

  return fixture.nativeElement.querySelector('[mznUploadItem]');
}

@Component({
  standalone: true,
  imports: [MznUploadItem],
  template: `
    <div mznUploadItem [file]="file" [id]="id" status="done"></div>
    <div mznUploadItem class="static" [file]="file" id="static-1"></div>
  `,
})
class IdHostComponent {
  file = new File(['a'], 'document.pdf', { type: 'application/pdf' });
  id: string | undefined = 'file-1';
}

describe('MznUploadItem', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestHostComponent, IdHostComponent],
    });
  });

  describe('id', () => {
    function renderIds(id: string | undefined): HTMLElement[] {
      const fixture = TestBed.createComponent(IdHostComponent);

      fixture.componentInstance.id = id;
      fixture.detectChanges();

      return Array.from(
        fixture.nativeElement.querySelectorAll('[mznUploadItem]'),
      );
    }

    it('should put the id on the container, where React spreads the rest', () => {
      const [bound] = renderIds('file-1');

      expect(
        bound.querySelector('.mzn-upload-item__container')?.getAttribute('id'),
      ).toBe('file-1');
      expect(bound.hasAttribute('id')).toBe(false);
    });

    it('should move a static id from the host to the container', () => {
      const [, fixed] = renderIds('file-1');

      expect(
        fixed.querySelector('.mzn-upload-item__container')?.getAttribute('id'),
      ).toBe('static-1');
      expect(fixed.hasAttribute('id')).toBe(false);
    });

    it('should render no id attribute when none is given', () => {
      const [bound] = renderIds(undefined);

      expect(
        bound.querySelector('.mzn-upload-item__container')?.hasAttribute('id'),
      ).toBe(false);
    });
  });

  it('should not leak the static type input as an HTML attribute', () => {
    expect(render('done').hasAttribute('type')).toBe(false);
  });

  it('should set the file name as title on the ellipsis name, like React', () => {
    const name = render('done').querySelector('.mzn-upload-item__name');

    expect(name?.getAttribute('title')).toBe('document.pdf');
  });

  it('should give the cancel button role="button" while loading', () => {
    const cancel = render('loading').querySelector(
      '.mzn-upload-item__close-icon',
    );

    expect(cancel?.getAttribute('role')).toBe('button');
  });

  it('should show a pointer cursor on the delete icon', () => {
    const trash = render('done').querySelector(
      '.mzn-upload-item__delete-icon',
    ) as HTMLElement | null;

    expect(trash?.style.getPropertyValue('--mzn-icon-cursor')).toBe('pointer');
  });
});
