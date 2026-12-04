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

describe('MznUploadItem', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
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
