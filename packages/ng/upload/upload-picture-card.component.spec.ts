import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { UploadItemStatus } from '@mezzanine-ui/core/upload';
import { MznUploadPictureCard } from './upload-picture-card.component';

@Component({
  standalone: true,
  imports: [MznUploadPictureCard],
  template: `
    <div
      mznUploadPictureCard
      [downloadEnabled]="true"
      [replaceEnabled]="true"
      [status]="status"
      [url]="url"
      [zoomInEnabled]="true"
      (delete)="events.push('delete')"
      (deleted)="events.push('deleted')"
      (download)="events.push('download')"
      (downloaded)="events.push('downloaded')"
      (reload)="events.push('reload')"
      (reloaded)="events.push('reloaded')"
      (replace)="events.push('replace')"
      (replaced)="events.push('replaced')"
      (zoomIn)="events.push('zoomIn')"
      (zoomed)="events.push('zoomed')"
    ></div>
  `,
})
class TestHostComponent {
  events: string[] = [];
  status: UploadItemStatus = 'done';
  url = 'https://example.com/photo.png';
}

function render(status: UploadItemStatus): {
  card: HTMLElement;
  host: TestHostComponent;
} {
  const fixture = TestBed.createComponent(TestHostComponent);

  fixture.componentInstance.status = status;
  fixture.detectChanges();

  return {
    card: fixture.nativeElement.querySelector('[mznUploadPictureCard]'),
    host: fixture.componentInstance,
  };
}

function clickByLabel(card: HTMLElement, label: string): void {
  (card.querySelector(`[aria-label="${label}"]`) as HTMLElement).click();
}

@Component({
  standalone: true,
  imports: [MznUploadPictureCard],
  template: `
    <div mznUploadPictureCard [id]="id" status="done" [url]="url"></div>
  `,
})
class IdHostComponent {
  id: string | undefined = 'file-1';
  url = 'https://example.com/photo.png';
}

function renderWithId(id: string | undefined): HTMLElement {
  TestBed.configureTestingModule({ imports: [IdHostComponent] });

  const fixture = TestBed.createComponent(IdHostComponent);

  fixture.componentInstance.id = id;
  fixture.detectChanges();

  return fixture.nativeElement.querySelector('[mznUploadPictureCard]');
}

describe('MznUploadPictureCard id', () => {
  it('should put the id on the root element, like React', () => {
    expect(renderWithId('file-1').getAttribute('id')).toBe('file-1');
  });

  it('should render no id attribute when none is given', () => {
    expect(renderWithId(undefined).hasAttribute('id')).toBe(false);
  });
});

describe('MznUploadPictureCard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
  });

  it('should emit zoomIn and zoomed when the zoom button is clicked', () => {
    const { card, host } = render('done');

    clickByLabel(card, 'Zoom in image');

    expect(host.events).toEqual(['zoomIn', 'zoomed']);
  });

  it('should emit download and downloaded when the download button is clicked', () => {
    const { card, host } = render('done');

    clickByLabel(card, 'Download file');

    expect(host.events).toEqual(['download', 'downloaded']);
  });

  it('should emit delete and deleted when the delete button is clicked', () => {
    const { card, host } = render('done');

    clickByLabel(card, 'Delete file');

    expect(host.events).toEqual(['delete', 'deleted']);
  });

  it('should emit reload and reloaded when the retry button is clicked', () => {
    const { card, host } = render('error');

    clickByLabel(card, 'Retry upload');

    expect(host.events).toEqual(['reload', 'reloaded']);
  });

  it('should emit replace and replaced when the card is clicked in replace mode', () => {
    const { card, host } = render('done');

    card.click();

    expect(host.events).toEqual(['replace', 'replaced']);
  });
});
