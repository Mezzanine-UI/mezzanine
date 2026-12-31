import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { MznButton } from '@mezzanine-ui/ng/button';
import { MznContentHeader } from '@mezzanine-ui/ng/content-header';
import { MznPageHeader } from './page-header.component';

@Component({
  standalone: true,
  imports: [MznPageHeader],
  template: `
    <div mznPageHeader>
      <nav>Breadcrumb here</nav>
      <div>Content header here</div>
    </div>
  `,
})
class TestHost {}

describe('MznPageHeader', () => {
  let fixture: ComponentFixture<TestHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHost],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
  });

  it('should render with host class', () => {
    const el = fixture.nativeElement.querySelector('[mznPageHeader]');
    expect(el).toBeTruthy();
    expect(el.classList.contains('mzn-page-header')).toBe(true);
  });

  it('should have banner role', () => {
    const el = fixture.nativeElement.querySelector('[mznPageHeader]');
    expect(el.getAttribute('role')).toBe('banner');
  });

  it('should project children', () => {
    const el = fixture.nativeElement.querySelector('[mznPageHeader]');
    expect(el.textContent).toContain('Breadcrumb here');
    expect(el.textContent).toContain('Content header here');
  });
});

@Component({
  standalone: true,
  imports: [MznPageHeader],
  template: `<header mznPageHeader>Header</header>`,
})
class NativeHeaderHost {}

// React renders a bare <header>; its implicit role covers the banner.
describe('MznPageHeader role (as React)', () => {
  it('should leave the implicit role to a <header> host', () => {
    TestBed.configureTestingModule({ imports: [NativeHeaderHost] });
    const fixture = TestBed.createComponent(NativeHeaderHost);

    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('header').hasAttribute('role'),
    ).toBe(false);
  });
});

@Component({
  imports: [MznButton, MznContentHeader, MznPageHeader],
  template: `
    <header mznPageHeader>
      <header mznContentHeader id="header" title="Title" [size]="size"></header>
      <button mznButton id="button">Button</button>
      <div>
        <header mznContentHeader id="nested" size="sub" title="Title"></header>
      </div>
    </header>
  `,
})
class SizeHost {
  size: 'main' | 'sub' | undefined = undefined;
}

describe('MznPageHeader size (as React)', () => {
  let warn: jest.SpyInstance;

  beforeEach(() => {
    warn = jest.spyOn(console, 'warn').mockImplementation();
  });

  afterEach(() => warn.mockRestore());

  const classesOf = (id: string, size?: 'main' | 'sub'): string => {
    const fixture = TestBed.createComponent(SizeHost);

    fixture.componentInstance.size = size;
    fixture.detectChanges();

    return fixture.nativeElement.querySelector(`#${id}`).className;
  };

  it('should make its ContentHeader main and warn about another size', () => {
    expect(classesOf('header', 'sub')).toContain('mzn-content-header--main');
    expect(warn.mock.calls).toEqual([
      [
        '[Mezzanine][PageHeader] ContentHeader size prop will be overridden to "main".',
      ],
    ]);
  });

  it('should not warn when the size is main or left out', () => {
    classesOf('header', 'main');
    classesOf('header');

    expect(warn).not.toHaveBeenCalled();
  });

  it('should leave deeper headers alone', () => {
    expect(classesOf('nested')).toContain('mzn-content-header--sub');
  });
});
