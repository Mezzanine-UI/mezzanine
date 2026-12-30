import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, input, output } from '@angular/core';
import {
  ContentHeaderSize,
  ContentHeaderTitleComponent,
  MznContentHeader,
} from './content-header.component';
import { ResponsiveBreakpoint } from '@mezzanine-ui/core/content-header';
import { MznButton } from '../button/button.directive';
import { MznInput } from '../input/input.component';
import { MznContentHeaderResponsive } from './index';

// ─── Test Host: MznContentHeader ───────────────────────────────────────────

@Component({
  standalone: true,
  imports: [MznContentHeader],
  template: `
    <div
      mznContentHeader
      [title]="title()"
      [description]="description()"
      [size]="size()"
      [titleComponent]="titleComponent()"
      (backClick)="onBackClick.emit()"
    >
      <button contentHeaderBackButton>Back</button>
      <div contentHeaderFilter>Filter</div>
      <div contentHeaderActions>Actions</div>
      <div contentHeaderUtilities>Utilities</div>
    </div>
  `,
})
class TestHostComponent {
  readonly title = input('Test Title');
  readonly description = input<string | undefined>(undefined);
  readonly size = input<ContentHeaderSize>('main');
  readonly titleComponent = input<ContentHeaderTitleComponent | undefined>(
    undefined,
  );
  readonly onBackClick = output<void>();
}

/** Built-in back button with the default label. */
@Component({
  standalone: true,
  imports: [MznContentHeader],
  template: `
    <header mznContentHeader title="Change detail" [showBackButton]="true">
    </header>
  `,
})
class DefaultBackLabelHost {}

/** Built-in back button with a translated label. */
@Component({
  standalone: true,
  imports: [MznContentHeader],
  template: `
    <header
      mznContentHeader
      title="Change detail"
      [showBackButton]="true"
      backButtonLabel="返回"
    ></header>
  `,
})
class TranslatedBackLabelHost {}

function createFixture(
  overrides: {
    title?: string;
    description?: string;
    size?: ContentHeaderSize;
    titleComponent?: ContentHeaderTitleComponent;
  } = {},
): {
  fixture: ComponentFixture<TestHostComponent>;
  getHeaderElement: () => HTMLElement;
} {
  const fixture = TestBed.createComponent(TestHostComponent);

  if (overrides.title !== undefined) {
    fixture.componentRef.setInput('title', overrides.title);
  }

  if (overrides.description !== undefined) {
    fixture.componentRef.setInput('description', overrides.description);
  }

  if (overrides.size !== undefined) {
    fixture.componentRef.setInput('size', overrides.size);
  }

  if (overrides.titleComponent !== undefined) {
    fixture.componentRef.setInput('titleComponent', overrides.titleComponent);
  }

  fixture.detectChanges();

  return {
    fixture,
    getHeaderElement: (): HTMLElement =>
      fixture.nativeElement.querySelector('[mznContentHeader]')!,
  };
}

// ─── Test Host: MznContentHeaderResponsive ─────────────────────────────────

@Component({
  standalone: true,
  imports: [MznButton, MznContentHeaderResponsive, MznInput],
  template: `
    <button mznButton mznContentHeaderResponsive [breakpoint]="breakpoint"
      >responsive content</button
    >
    <div mznInput mznContentHeaderResponsive breakpoint="above680px"></div>
  `,
})
class TestResponsiveHostComponent {
  breakpoint: ResponsiveBreakpoint = 'above1080px';
}

// ─── Test Suite ────────────────────────────────────────────────────────────

@Component({
  standalone: true,
  imports: [MznContentHeader],
  template: `
    <header mznContentHeader title="Title">
      <div contentHeaderActions>
        <button class="plain">Plain</button>
        <button class="submit" type="submit">Submit</button>
        @if (showLate) {
          <button class="late">Late</button>
        }
      </div>
      <div contentHeaderUtilities>
        <button class="utility">Utility</button>
      </div>
    </header>
  `,
})
class ButtonTypeHostComponent {
  showLate = false;
}

describe('MznContentHeader', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent, TestResponsiveHostComponent],
    }).compileComponents();
  });

  it('should create with host class and main size by default', () => {
    const { getHeaderElement } = createFixture();
    const el = getHeaderElement();

    expect(el.classList.contains('mzn-content-header')).toBe(true);
    expect(el.classList.contains('mzn-content-header--main')).toBe(true);
  });

  it('should render title', () => {
    const { getHeaderElement } = createFixture({ title: 'My Title' });
    const titleEl = getHeaderElement().querySelector('.mzn-typography--h2');

    expect(titleEl?.textContent?.trim()).toBe('My Title');
  });

  it('should render description when provided', () => {
    const { getHeaderElement } = createFixture({
      description: 'Some description',
    });
    const descEl = getHeaderElement().querySelector('.mzn-typography--caption');

    expect(descEl?.textContent?.trim()).toBe('Some description');
  });

  it('should not render description when not provided', () => {
    const { getHeaderElement } = createFixture();
    const descEl = getHeaderElement().querySelector('.mzn-typography--caption');

    expect(descEl).toBeNull();
  });

  it('should render back button slot in main size', () => {
    const { getHeaderElement } = createFixture();
    const backBtn = getHeaderElement().querySelector(
      '.mzn-content-header__back-button',
    );

    expect(backBtn).toBeTruthy();
    expect(backBtn?.textContent?.trim()).toBe('Back');
  });

  it('should hide back button slot in sub size', () => {
    const { getHeaderElement } = createFixture({ size: 'sub' });
    const backBtn = getHeaderElement().querySelector(
      '.mzn-content-header__back-button',
    );

    expect(backBtn).toBeNull();
  });

  it('should apply sub size class', () => {
    const { getHeaderElement } = createFixture({ size: 'sub' });
    const el = getHeaderElement();

    expect(el.classList.contains('mzn-content-header--sub')).toBe(true);
    expect(el.classList.contains('mzn-content-header--main')).toBe(false);
  });

  it('should use h2 typography class and h1 tag for main size by default', () => {
    const { getHeaderElement } = createFixture({ title: 'Main Title' });
    const h1El = getHeaderElement().querySelector('h1.mzn-typography--h2');

    expect(h1El?.textContent?.trim()).toBe('Main Title');
  });

  it('should use h3 typography class and h2 tag for sub size by default', () => {
    const { getHeaderElement } = createFixture({
      size: 'sub',
      title: 'Sub Title',
    });
    const h2El = getHeaderElement().querySelector('h2.mzn-typography--h3');

    expect(h2El?.textContent?.trim()).toBe('Sub Title');
  });

  describe('input: titleComponent', () => {
    it('should render h3 element when titleComponent is h3', () => {
      const { getHeaderElement } = createFixture({
        titleComponent: 'h3',
        title: 'H3 Title',
      });
      const h3El = getHeaderElement().querySelector('h3');

      expect(h3El?.textContent?.trim()).toBe('H3 Title');
    });

    it('should render p element when titleComponent is p', () => {
      const { getHeaderElement } = createFixture({
        titleComponent: 'p',
        title: 'Para Title',
      });
      const pEl = getHeaderElement().querySelector('p');

      expect(pEl?.textContent?.trim()).toBe('Para Title');
    });

    it('should override default heading element with titleComponent', () => {
      const { getHeaderElement } = createFixture({
        titleComponent: 'h4',
        title: 'H4 Title',
      });
      const h4El = getHeaderElement().querySelector('h4');

      expect(h4El).toBeTruthy();
      expect(h4El?.textContent?.trim()).toBe('H4 Title');
    });
  });

  it('should render filter slot', () => {
    const { getHeaderElement } = createFixture();
    const actionArea = getHeaderElement().querySelector(
      '.mzn-content-header__action-area',
    );

    expect(actionArea?.textContent).toContain('Filter');
  });

  it('should render actions slot', () => {
    const { getHeaderElement } = createFixture();
    const actionArea = getHeaderElement().querySelector(
      '.mzn-content-header__action-area',
    );

    expect(actionArea?.textContent).toContain('Actions');
  });

  it('should render utilities slot', () => {
    const { getHeaderElement } = createFixture();
    const utilities = getHeaderElement().querySelector(
      '.mzn-content-header__utilities',
    );

    expect(utilities?.textContent).toContain('Utilities');
  });
});

describe('MznContentHeaderResponsive', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestResponsiveHostComponent],
    }).compileComponents();
  });

  it('should add the breakpoint class to the element it is on', () => {
    const fixture = TestBed.createComponent(TestResponsiveHostComponent);

    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button') as HTMLElement;

    expect(button.classList).toContain('mzn-button');
    expect(button.classList).toContain('mzn-content-header--above1080px');
    expect(button.textContent?.trim()).toBe('responsive content');

    fixture.componentInstance.breakpoint = 'below680px';
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();

    expect(button.classList).toContain('mzn-button');
    expect(button.classList).toContain('mzn-content-header--below680px');
    expect(button.classList).not.toContain('mzn-content-header--above1080px');
  });

  it('should be able to hide an input: no inline display beats its class', () => {
    const fixture = TestBed.createComponent(TestResponsiveHostComponent);

    fixture.detectChanges();

    const field = fixture.nativeElement.querySelector(
      '[mznInput]',
    ) as HTMLElement;

    expect(field.classList).toContain('mzn-input-container');
    expect(field.classList).toContain('mzn-content-header--above680px');
    expect(field.style.display).toBe('');
  });

  describe('backButtonLabel', () => {
    it('should default the back button accessible name to "Back"', () => {
      const fixture = TestBed.createComponent(DefaultBackLabelHost);

      fixture.detectChanges();

      const button = fixture.nativeElement.querySelector(
        '.mzn-content-header__back-button button',
      ) as HTMLElement;

      expect(button.getAttribute('aria-label')).toBe('Back');
    });

    it('should use backButtonLabel when provided', () => {
      const fixture = TestBed.createComponent(TranslatedBackLabelHost);

      fixture.detectChanges();

      // The button draws only a chevron, so this label is the only thing a
      // screen reader can announce for it.
      const button = fixture.nativeElement.querySelector(
        '.mzn-content-header__back-button button',
      ) as HTMLElement;

      expect(button.getAttribute('aria-label')).toBe('返回');
    });
  });
});

describe('MznContentHeader button types (as React)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [ButtonTypeHostComponent] });
  });

  // React's ContentHeader renders its action / utility buttons with
  // type="button", so they never submit a surrounding form.
  it('should give projected buttons type="button" unless they set one', () => {
    const fixture = TestBed.createComponent(ButtonTypeHostComponent);

    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('.plain')?.getAttribute('type')).toBe('button');
    expect(el.querySelector('.utility')?.getAttribute('type')).toBe('button');
    expect(el.querySelector('.submit')?.getAttribute('type')).toBe('submit');
  });

  it('should also cover buttons projected later', () => {
    const fixture = TestBed.createComponent(ButtonTypeHostComponent);

    fixture.detectChanges();
    fixture.componentInstance.showLate = true;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();

    expect(
      (fixture.nativeElement as HTMLElement)
        .querySelector('.late')
        ?.getAttribute('type'),
    ).toBe('button');
  });
});

// ─── Empty wrappers (as React) ─────────────────────────────────────────────

@Component({
  standalone: true,
  imports: [MznContentHeader],
  template: `
    <header
      mznContentHeader
      [showBackButton]="showBackButton"
      [size]="size"
      title="Title"
    >
      @if (withBackButton) {
        <a contentHeaderBackButton class="back" href="/">Back</a>
      }
      @if (withUtilities) {
        <div contentHeaderUtilities class="utility">Utility</div>
      }
    </header>
  `,
})
class LateSlotsHostComponent {
  showBackButton = false;
  size: ContentHeaderSize = 'main';
  withBackButton = false;
  withUtilities = false;
}

@Component({
  standalone: true,
  imports: [MznContentHeader],
  template: `
    <header mznContentHeader [showBackButton]="showBackButton" title="Title">
      <div contentHeaderActions>Actions</div>
    </header>
  `,
})
class NoSlotsHostComponent {
  showBackButton = false;
}

describe('MznContentHeader empty wrappers (as React)', () => {
  const backButton = '.mzn-content-header__back-button';
  const utilities = '.mzn-content-header__utilities';

  async function render<T>(
    type: new () => T,
    setup: (host: T) => void = () => undefined,
  ): Promise<{
    el: HTMLElement;
    update: (change: (host: T) => void) => Promise<void>;
  }> {
    TestBed.configureTestingModule({ imports: [type] });

    const fixture = TestBed.createComponent(type);

    setup(fixture.componentInstance);
    // The wrappers are dropped after render (afterRenderEffect), which runs
    // on an application tick.
    fixture.autoDetectChanges();
    await fixture.whenStable();

    return {
      el: fixture.nativeElement as HTMLElement,
      update: async (change): Promise<void> => {
        change(fixture.componentInstance);
        fixture.changeDetectorRef.markForCheck();
        await fixture.whenStable();
      },
    };
  }

  it('should render neither wrapper when nothing is projected', async () => {
    const { el } = await render(NoSlotsHostComponent);

    expect(el.querySelector(backButton)).toBeNull();
    expect(el.querySelector(utilities)).toBeNull();
  });

  it('should make the text group the first child of the title area', async () => {
    const { el } = await render(NoSlotsHostComponent);
    const titleArea = el.querySelector('.mzn-content-header__title-area');

    expect(titleArea?.firstElementChild?.className).toBe(
      'mzn-content-header__text-group',
    );
  });

  it('should render the back-button wrapper for showBackButton', async () => {
    const { el } = await render(NoSlotsHostComponent, (host) => {
      host.showBackButton = true;
    });

    expect(el.querySelector(`${backButton} button`)).not.toBeNull();
    expect(el.querySelector(utilities)).toBeNull();
  });

  it('should render the back-button wrapper once showBackButton turns on', async () => {
    const { el, update } = await render(NoSlotsHostComponent);

    await update((host) => {
      host.showBackButton = true;
    });

    expect(el.querySelector(`${backButton} button`)).not.toBeNull();
  });

  it('should render the back-button wrapper for a projected back button', async () => {
    const { el } = await render(LateSlotsHostComponent, (host) => {
      host.withBackButton = true;
    });

    expect(el.querySelector(`${backButton} .back`)).not.toBeNull();
  });

  it('should render the utilities wrapper for projected utilities', async () => {
    const { el } = await render(LateSlotsHostComponent, (host) => {
      host.withUtilities = true;
    });

    expect(el.querySelector(`${utilities} .utility`)).not.toBeNull();
  });

  // A consumer `@if` leaves an anchor behind, so content can still arrive.
  it('should show slots that are projected later', async () => {
    const { el, update } = await render(LateSlotsHostComponent);

    await update((host) => {
      host.withBackButton = true;
      host.withUtilities = true;
    });

    expect(el.querySelector(`${backButton} .back`)).not.toBeNull();
    expect(el.querySelector(`${utilities} .utility`)).not.toBeNull();
  });

  it('should render no back-button wrapper in sub size', async () => {
    const { el } = await render(LateSlotsHostComponent, (host) => {
      host.size = 'sub';
      host.withBackButton = true;
    });

    expect(el.querySelector(backButton)).toBeNull();
  });
});
