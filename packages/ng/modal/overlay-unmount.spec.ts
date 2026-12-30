import { Component, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { MznDrawer } from '@mezzanine-ui/ng/drawer';
import { MznMediaPreviewModal } from '@mezzanine-ui/ng/media-preview-modal';
import { MznSpin } from '@mezzanine-ui/ng/spin';
import { MznUploadMediaPreviewModal } from '../upload/media-preview-modal.component';
import { MznModal } from './modal.component';

@Component({
  imports: [
    MznDrawer,
    MznMediaPreviewModal,
    MznModal,
    MznUploadMediaPreviewModal,
  ],
  template: `
    @switch (overlay) {
      @case ('modal') {
        <div mznModal [open]="open()"><p>Content</p></div>
      }
      @case ('drawer') {
        <div mznDrawer [open]="open()"><p>Content</p></div>
      }
      @case ('media preview modal') {
        <div mznMediaPreviewModal [mediaItems]="media" [open]="open()"></div>
      }
      @case ('upload preview') {
        <mzn-upload-media-preview-modal [mediaItems]="media" [open]="open()" />
      }
    }
  `,
})
class OverlayHost {
  readonly media = ['a.jpg'];
  readonly open = signal(false);
  overlay = '';
}

@Component({
  imports: [MznDrawer, MznModal, MznSpin],
  template: `
    <div mznModal backdropClassName="from-modal" [open]="true"></div>
    <div mznDrawer [open]="true"></div>
    <div id="spin" mznSpin [loading]="true"><p>Nested</p></div>
  `,
})
class ClassHost {}

@Component({
  imports: [MznDrawer, MznModal],
  template: `
    <div mznDrawer [open]="outer()"></div>
    <div mznModal [open]="inner()"></div>
  `,
})
class NestedHost {
  readonly inner = signal(false);
  readonly outer = signal(false);
}

const backdrops = (): HTMLElement[] =>
  Array.from(document.querySelectorAll<HTMLElement>('.mzn-backdrop'));

const waitFor = (fixture: ComponentFixture<unknown>, ms: number): void => {
  jest.advanceTimersByTime(ms);
  fixture.detectChanges();
};

describe('overlays', () => {
  beforeEach(() => jest.useFakeTimers());

  afterEach(() => {
    TestBed.resetTestingModule();
    jest.useRealTimers();
  });

  describe.each(['modal', 'drawer', 'media preview modal', 'upload preview'])(
    '%s',
    (overlay) => {
      const setup = () => {
        const fixture = TestBed.createComponent(OverlayHost);

        fixture.componentInstance.overlay = overlay;
        fixture.detectChanges();

        return {
          toggle: (open: boolean): void => {
            fixture.componentInstance.open.set(open);
            fixture.detectChanges();
          },
          wait: (ms: number): void => waitFor(fixture, ms),
        };
      };

      it('should leave nothing in the document while closed', () => {
        setup();

        expect(backdrops()).toHaveLength(0);
      });

      it('should stay until its exit transition has finished', () => {
        const { toggle, wait } = setup();

        toggle(true);
        wait(600);
        expect(backdrops()).toHaveLength(1);

        toggle(false);
        wait(100);
        expect(backdrops()).toHaveLength(1);

        wait(600);
        expect(backdrops()).toHaveLength(0);
        expect(document.body.style.overflow).not.toBe('hidden');
      });

      it('should stay when it reopens during its exit transition', () => {
        const { toggle, wait } = setup();

        toggle(true);
        wait(600);

        const [element] = backdrops();

        toggle(false);
        wait(100);
        toggle(true);
        wait(1000);

        expect(backdrops()).toEqual([element]);
      });
    },
  );

  it('should put the class and style of its owner on the backdrop root', () => {
    const fixture = TestBed.createComponent(ClassHost);

    fixture.detectChanges();

    expect(document.querySelector('.mzn-backdrop.from-modal')).not.toBeNull();
    expect(
      document.querySelector('.mzn-backdrop.mzn-drawer__overlay'),
    ).not.toBeNull();
    expect(
      fixture.nativeElement.querySelector('#spin .mzn-backdrop').style
        .pointerEvents,
    ).toBe('none');
  });

  it('should keep the page locked until the last open overlay closes', () => {
    const fixture = TestBed.createComponent(NestedHost);
    const { inner, outer } = fixture.componentInstance;
    const set = (target: typeof inner, open: boolean): void => {
      target.set(open);
      fixture.detectChanges();
      waitFor(fixture, 600);
    };

    set(outer, true);
    set(inner, true);
    set(inner, false);
    expect(document.body.style.overflow).toBe('hidden');

    set(outer, false);
    expect(document.body.style.overflow).not.toBe('hidden');
  });
});
