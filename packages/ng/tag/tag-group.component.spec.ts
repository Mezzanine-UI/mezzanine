import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TagType } from '@mezzanine-ui/core/tag';
import { MznTag } from './tag.component';
import { MznTagGroup } from './tag-group.component';

@Component({
  selector: '[inner]',
  standalone: true,
  imports: [MznTag],
  template: `<span mznTag label="Inner"></span>`,
})
class InnerComponent {}

@Component({
  standalone: true,
  imports: [InnerComponent, MznTag, MznTagGroup],
  template: `
    <div mznTagGroup [transition]="transition()">
      @for (label of labels(); track label) {
        <span
          mznTag
          [count]="2"
          [disabled]="true"
          [label]="label"
          [type]="type()"
          (tagClick)="clicked($event)"
        ></span>
      }
    </div>
    <div mznTagGroup class="nested"><div inner></div></div>
    <div mznTagGroup class="button">
      <button mznTag label="Add" type="addable"></button>
    </div>
  `,
})
class TestHostComponent {
  readonly labels = signal(['a', 'b', 'c']);
  readonly transition = signal<'fade' | 'none'>('none');
  readonly type = signal<TagType>('static');
  readonly clicked = jest.fn();
}

describe('MznTagGroup', () => {
  let fixture: ComponentFixture<TestHostComponent>;

  const group = (): HTMLElement =>
    fixture.nativeElement.querySelector('[mznTagGroup]');
  const items = (): HTMLElement[] =>
    Array.from(group().children) as HTMLElement[];

  beforeEach(() => {
    fixture = TestBed.createComponent(TestHostComponent);
  });

  // React's `TagGroup` puts a plain `<span>` around every tag.
  describe('structure', () => {
    it('should draw a tag inside its plain host', () => {
      fixture.detectChanges();

      const [host] = items();

      expect(host.className).toBe('');
      expect(host.style.display).toBe('');
      expect(host.hasAttribute('aria-disabled')).toBe(false);
      expect(host.children).toHaveLength(1);

      const [tag] = Array.from(host.children);

      expect(tag.tagName).toBe('SPAN');
      expect(tag.classList).toContain('mzn-tag');
      expect(tag.getAttribute('aria-disabled')).toBe('true');
      expect(tag.textContent).toBe('a');
    });

    it.each(['addable', 'overflow-counter'] as const)(
      'should draw an %s tag as a button inside its plain host',
      (type) => {
        fixture.componentInstance.type.set(type);
        fixture.detectChanges();

        const [host] = items();

        expect(host.className).toBe('');
        expect(host.style.display).toBe('');
        expect(host.firstElementChild?.tagName).toBe('BUTTON');
        expect(host.firstElementChild?.classList).toContain(`mzn-tag--${type}`);
      },
    );

    it('should leave a tag of another component in the group alone', () => {
      fixture.detectChanges();

      const tag = fixture.nativeElement.querySelector('.nested [mznTag]');

      expect(tag.classList).toContain('mzn-tag');
    });

    it('should leave a tag on a button alone', () => {
      fixture.detectChanges();

      const tag = fixture.nativeElement.querySelector('.button button');

      expect(tag.classList).toContain('mzn-tag');
      expect(tag.querySelector('button')).toBeNull();
    });
  });

  describe('transition: fade', () => {
    const settle = (): Promise<void> =>
      new Promise((resolve) => setTimeout(resolve));
    const show = async (...labels: string[]): Promise<void> => {
      fixture.componentInstance.labels.set(labels);
      fixture.detectChanges();
      // The group reacts to its children in a mutation observer.
      await settle();
    };
    const state = (): string[] =>
      items().map((item) => `${item.textContent}:${item.style.opacity}`);
    const endFade = (label: string): void => {
      items()
        .find((item) => item.textContent === label)
        ?.dispatchEvent(new Event('transitionend'));
    };

    beforeEach(() => {
      fixture.componentInstance.transition.set('fade');
      fixture.detectChanges();
    });

    it('should fade in every tag, the first ones included', async () => {
      expect(state()).toEqual(['a:1', 'b:1', 'c:1']);
      expect(items()[0].style.transition).toContain('opacity 150ms');

      await show('a', 'b', 'c', 'd');
      expect(state()).toEqual(['a:1', 'b:1', 'c:1', 'd:1']);
    });

    it('should keep a removed tag in its place until it has faded out', async () => {
      await show('a', 'c');
      expect(state()).toEqual(['a:1', 'b:0', 'c:1']);

      endFade('b');
      expect(state()).toEqual(['a:1', 'c:1']);
    });

    it('should keep the order of tags removed together', async () => {
      await show('c');
      expect(state()).toEqual(['a:0', 'b:0', 'c:1']);
    });

    it('should remove a tag whose fade never reports its end', async () => {
      await show('a', 'c');
      await new Promise((resolve) => setTimeout(resolve, 250));
      expect(state()).toEqual(['a:1', 'c:1']);
    });

    it('should not fade tags that only move', async () => {
      const before = items();

      await show('c', 'b', 'a');
      expect(state()).toEqual(['c:1', 'b:1', 'a:1']);
      expect(items()).toEqual([before[2], before[1], before[0]]);
    });

    it('should drop the tags still fading when it is turned off', async () => {
      await show('a');
      fixture.componentInstance.transition.set('none');
      fixture.detectChanges();

      expect(state()).toEqual(['a:']);
    });
  });

  it('should remove a tag at once without a transition', () => {
    fixture.detectChanges();
    fixture.componentInstance.labels.set(['a']);
    fixture.detectChanges();

    expect(items()).toHaveLength(1);
    expect(items()[0].style.opacity).toBe('');
  });
});
