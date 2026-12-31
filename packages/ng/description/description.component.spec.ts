import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MznBadge } from '@mezzanine-ui/ng/badge';
import { MznButton } from '@mezzanine-ui/ng/button';
import { MznDescription } from './description.component';
import { MznDescriptionContent } from './description-content.component';
import { MznDescriptionGroup } from './description-group.component';

@Component({
  standalone: true,
  imports: [MznDescription, MznDescriptionContent],
  template: `
    <div
      mznDescription
      [orientation]="orientation"
      [size]="size"
      [title]="titleText"
      [widthType]="widthType"
    >
      <div mznDescriptionContent [variant]="variant">Content</div>
    </div>
  `,
})
class TestHostComponent {
  orientation: 'horizontal' | 'vertical' = 'horizontal';
  size: 'main' | 'sub' = 'main';
  titleText = 'Title';
  widthType: 'narrow' | 'wide' | 'stretch' | 'hug' = 'stretch';
  variant: 'normal' | 'statistic' = 'normal';
}

function createFixture(overrides: Partial<TestHostComponent> = {}): {
  fixture: ReturnType<typeof TestBed.createComponent<TestHostComponent>>;
  host: TestHostComponent;
  getDescription: () => HTMLElement;
  getTitle: () => HTMLElement;
  getContent: () => HTMLElement;
} {
  const fixture = TestBed.createComponent(TestHostComponent);
  const host = fixture.componentInstance;

  Object.assign(host, overrides);
  fixture.detectChanges();

  return {
    fixture,
    host,
    getDescription: () =>
      fixture.nativeElement.querySelector('[mznDescription]') as HTMLElement,
    getTitle: () =>
      fixture.nativeElement.querySelector(
        '[mznDescriptionTitle]',
      ) as HTMLElement,
    getContent: () =>
      fixture.nativeElement.querySelector(
        '[mznDescriptionContent]',
      ) as HTMLElement,
  };
}

describe('MznDescription', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestHostComponent],
    });
  });

  it('should render with host class', () => {
    const { getDescription } = createFixture();

    expect(getDescription().classList.contains('mzn-description')).toBe(true);
  });

  it('should apply horizontal orientation by default', () => {
    const { getDescription } = createFixture();

    expect(
      getDescription().classList.contains('mzn-description--horizontal'),
    ).toBe(true);
  });

  it('should apply vertical orientation', () => {
    const { getDescription } = createFixture({ orientation: 'vertical' });

    expect(
      getDescription().classList.contains('mzn-description--vertical'),
    ).toBe(true);
  });
});

describe('MznDescriptionTitle', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestHostComponent],
    });
  });

  it('should render with title host class', () => {
    const { getTitle } = createFixture();

    expect(getTitle().classList.contains('mzn-description-title')).toBe(true);
  });

  it('should apply size class from parent', () => {
    const { getTitle } = createFixture({ size: 'sub' });

    expect(getTitle().classList.contains('mzn-description-title--sub')).toBe(
      true,
    );
  });

  it('should apply width type class', () => {
    const { getTitle } = createFixture({ widthType: 'narrow' });

    expect(getTitle().classList.contains('mzn-description-title--narrow')).toBe(
      true,
    );
  });

  it('should render title text', () => {
    const { getTitle } = createFixture();

    expect(
      getTitle().querySelector('.mzn-description-title__text')?.textContent,
    ).toContain('Title');
  });
});

describe('MznDescriptionContent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestHostComponent],
    });
  });

  it('should render with content host class', () => {
    const { getContent } = createFixture();

    expect(getContent().classList.contains('mzn-description-content')).toBe(
      true,
    );
  });

  it('should apply variant class', () => {
    const { getContent } = createFixture({ variant: 'statistic' });

    expect(
      getContent().classList.contains('mzn-description-content--statistic'),
    ).toBe(true);
  });

  it('should apply size class from parent', () => {
    const { getContent } = createFixture({ size: 'sub' });

    expect(
      getContent().classList.contains('mzn-description-content--sub'),
    ).toBe(true);
  });
});

describe('MznDescriptionGroup', () => {
  @Component({
    standalone: true,
    imports: [MznDescription, MznDescriptionGroup],
    template: `
      <div mznDescriptionGroup>
        <div mznDescription title="Child 1"><span>Content 1</span></div>
        <div mznDescription title="Child 2"><span>Content 2</span></div>
      </div>
    `,
  })
  class GroupHost {}

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [GroupHost],
    });
  });

  it('should render with group host class', () => {
    const fixture = TestBed.createComponent(GroupHost);

    fixture.detectChanges();

    const group = fixture.nativeElement.querySelector(
      '[mznDescriptionGroup]',
    ) as HTMLElement;

    expect(group.classList.contains('mzn-description-group')).toBe(true);
  });
});

@Component({
  imports: [MznBadge, MznButton, MznDescription, MznDescriptionContent],
  template: `
    <div mznDescription badge="dot-error" size="sub" title="Badge">
      <div mznBadge id="direct" text="Text" variant="dot-success"></div>
    </div>
    <div mznDescription size="sub" title="Own size">
      <div
        mznBadge
        id="own"
        size="main"
        text="Text"
        variant="dot-success"
      ></div>
    </div>
    <div mznDescription size="sub" title="Nested">
      <span mznDescriptionContent>
        <div mznBadge id="nested" text="Text" variant="dot-success"></div>
        <button mznButton id="nested-button">Button</button>
      </span>
    </div>
    <div mznDescription size="sub" title="Button">
      <button mznButton id="button">Button</button>
    </div>
    <div mznDescription size="sub" title="Button with its own size">
      <button mznButton id="own-button" size="minor">Button</button>
    </div>
    <div mznDescription [size]="size()" title="Conditional">
      @if (shown()) {
        <button mznButton id="conditional">Button</button>
      }
    </div>
    <div mznBadge id="outside" text="Text" variant="dot-success"></div>
  `,
})
class SizeHost {
  readonly shown = signal(false);
  readonly size = signal<'main' | 'sub'>('main');
}

describe('MznDescription size (as React, direct children only)', () => {
  const setup = () => {
    const fixture = TestBed.createComponent(SizeHost);

    fixture.detectChanges();

    return {
      badge: (id: string): string =>
        fixture.nativeElement.querySelector(`#${id} > .mzn-badge`).className,
      button: (id: string): string =>
        fixture.nativeElement.querySelector(`#${id}`).className,
      fixture,
    };
  };

  it('should reach a Badge, unless it has its own', () => {
    const { badge } = setup();

    expect(badge('direct')).toContain('mzn-badge--sub');
    expect(badge('own')).toContain('mzn-badge--main');
  });

  it('should reach a Button, unless it has its own', () => {
    const { button } = setup();

    expect(button('button')).toContain('mzn-button--sub');
    expect(button('own-button')).toContain('mzn-button--minor');
  });

  it('should leave deeper and outside elements alone', () => {
    const { badge, button } = setup();

    expect(badge('nested')).not.toMatch(/mzn-badge--(main|sub)/);
    expect(badge('outside')).not.toMatch(/mzn-badge--(main|sub)/);
    expect(button('nested-button')).toContain('mzn-button--main');
  });

  it('should reach a child shown later and follow later changes', () => {
    const { button, fixture } = setup();

    fixture.componentInstance.shown.set(true);
    fixture.detectChanges();
    expect(button('conditional')).toContain('mzn-button--main');

    fixture.componentInstance.size.set('sub');
    fixture.detectChanges();
    expect(button('conditional')).toContain('mzn-button--sub');
  });
});
