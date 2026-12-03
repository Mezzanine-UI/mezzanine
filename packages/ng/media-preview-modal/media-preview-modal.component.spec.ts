import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MznMediaPreviewModal } from './media-preview-modal.component';

@Component({
  standalone: true,
  imports: [MznMediaPreviewModal],
  template: `
    <div
      mznMediaPreviewModal
      [disableCloseOnBackdropClick]="disableCloseOnBackdropClick"
      [disablePortal]="true"
      [disableScrollLock]="true"
      [mediaItems]="['a.jpg', 'b.jpg']"
      [open]="true"
      (backdropClick)="onBackdropClick()"
      (close)="onClose()"
      (closed)="onClosed()"
    ></div>
  `,
})
class TestHostComponent {
  disableCloseOnBackdropClick = false;
  onBackdropClick = jest.fn();
  onClose = jest.fn();
  onClosed = jest.fn();
}

function setup(disableCloseOnBackdropClick = false): {
  host: TestHostComponent;
  root: HTMLElement;
} {
  TestBed.configureTestingModule({
    imports: [TestHostComponent, NoopAnimationsModule],
  });

  const fixture = TestBed.createComponent(TestHostComponent);

  fixture.componentInstance.disableCloseOnBackdropClick =
    disableCloseOnBackdropClick;
  fixture.detectChanges();

  return {
    host: fixture.componentInstance,
    root: fixture.nativeElement as HTMLElement,
  };
}

describe('MznMediaPreviewModal close outputs', () => {
  it('emits close together with closed from the close button', () => {
    const { host, root } = setup();

    root
      .querySelector<HTMLElement>('.mzn-modal__media-preview-close-button')!
      .click();

    expect(host.onClose).toHaveBeenCalledTimes(1);
    expect(host.onClosed).toHaveBeenCalledTimes(1);
  });

  it('emits backdropClick, close and closed on a backdrop click', () => {
    const { host, root } = setup();

    root.querySelector<HTMLElement>('.mzn-backdrop__backdrop')!.click();

    expect(host.onBackdropClick).toHaveBeenCalledTimes(1);
    expect(host.onClose).toHaveBeenCalledTimes(1);
    expect(host.onClosed).toHaveBeenCalledTimes(1);
  });

  it('still emits backdropClick when closing on backdrop click is disabled', () => {
    const { host, root } = setup(true);

    root.querySelector<HTMLElement>('.mzn-backdrop__backdrop')!.click();

    expect(host.onBackdropClick).toHaveBeenCalledTimes(1);
    expect(host.onClose).not.toHaveBeenCalled();
    expect(host.onClosed).not.toHaveBeenCalled();
  });
});
