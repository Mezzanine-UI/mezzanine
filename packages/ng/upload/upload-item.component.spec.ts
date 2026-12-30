import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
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

@Component({
  standalone: true,
  imports: [MznUploadItem],
  template: `
    @for (item of items(); track item.id) {
      <div
        mznUploadItem
        [errorMessage]="item.message"
        [file]="file"
        [status]="item.status"
      ></div>
    }
  `,
})
class ErrorListHostComponent {
  readonly file = new File(['a'], 'document.pdf', { type: 'application/pdf' });
  readonly items = signal<
    { id: string; message?: string; status: UploadItemStatus }[]
  >([
    { id: 'a', message: 'Error A', status: 'error' },
    { id: 'b', status: 'done' },
    { id: 'c', message: 'Error C', status: 'error' },
  ]);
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

  // React renders the message after the item, in the same fragment.
  describe('error message', () => {
    let fixture: ComponentFixture<ErrorListHostComponent>;

    const layout = (): string[] =>
      Array.from((fixture.nativeElement as HTMLElement).children, (el) =>
        el.hasAttribute('mznUploadItem')
          ? 'item'
          : (el.textContent?.trim() ?? ''),
      );
    const update = (
      change: (
        items: ReturnType<ErrorListHostComponent['items']>,
      ) => ReturnType<ErrorListHostComponent['items']>,
    ): void => {
      fixture.componentInstance.items.update(change);
      fixture.detectChanges();
    };

    beforeEach(() => {
      fixture = TestBed.createComponent(ErrorListHostComponent);
      fixture.detectChanges();
    });

    it('should follow the item it belongs to', () => {
      expect(layout()).toEqual(['item', 'Error A', 'item', 'item', 'Error C']);

      const message =
        fixture.nativeElement.querySelector(
          '[mznUploadItem]',
        ).nextElementSibling;

      expect(message.className).toBe('mzn-upload-item__error-message');
      expect(
        message.querySelector('.mzn-upload-item__error-message-text').tagName,
      ).toBe('SPAN');
    });

    it('should follow the status and the message', () => {
      update((items) => [
        { ...items[0], status: 'done' },
        { ...items[1], message: 'Error B', status: 'error' },
        { ...items[2], message: 'Changed' },
      ]);
      expect(layout()).toEqual(['item', 'item', 'Error B', 'item', 'Changed']);

      update((items) => items.map((item) => ({ ...item, message: undefined })));
      expect(layout()).toEqual(['item', 'item', 'item']);
    });

    it('should stay with its item when the list changes', () => {
      update((items) => [...items].reverse());
      expect(layout()).toEqual(['item', 'Error C', 'item', 'item', 'Error A']);

      update((items) => [
        { id: 'd', message: 'Error D', status: 'error' },
        ...items.slice(1),
      ]);
      expect(layout()).toEqual(['item', 'Error D', 'item', 'item', 'Error A']);

      update(() => []);
      expect(layout()).toEqual([]);
    });
  });
});
