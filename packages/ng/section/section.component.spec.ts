import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MznContentHeader } from '@mezzanine-ui/ng/content-header';
import { MznFilterArea, MznFilterLine } from '@mezzanine-ui/ng/filter-area';
import { MznSection } from './section.component';
import {
  MznSectionGroup,
  SectionGroupDirection,
} from './section-group.component';

@Component({
  standalone: true,
  imports: [MznSection, MznContentHeader],
  template: `
    <div mznSection>
      <div mznContentHeader [title]="contentTitle" size="sub"></div>
      <p class="test-content">主要內容</p>
    </div>
  `,
})
class TestSectionHost {
  contentTitle = '區段標題';
}

@Component({
  standalone: true,
  imports: [MznSectionGroup, MznSection],
  template: `
    <div mznSectionGroup [direction]="direction">
      <div mznSection><p>區段一</p></div>
      <div mznSection><p>區段二</p></div>
    </div>
  `,
})
class TestSectionGroupHost {
  direction: SectionGroupDirection = 'vertical';
}

describe('MznSection', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestSectionHost],
    });
  });

  function createFixture(overrides: Partial<TestSectionHost> = {}): {
    fixture: ComponentFixture<TestSectionHost>;
    getEl: () => HTMLElement;
  } {
    const fixture = TestBed.createComponent(TestSectionHost);

    Object.assign(fixture.componentInstance, overrides);
    fixture.detectChanges();

    return {
      fixture,
      getEl: (): HTMLElement =>
        fixture.nativeElement.querySelector('[mznSection]')!,
    };
  }

  it('should create', () => {
    const { getEl } = createFixture();

    expect(getEl()).toBeTruthy();
  });

  it('should apply host class', () => {
    const { getEl } = createFixture();

    expect(getEl().classList.contains('mzn-section')).toBe(true);
  });

  it('should render content-header slot', () => {
    const { getEl } = createFixture();

    expect(getEl().querySelector('[mznContentHeader]')).toBeTruthy();
  });

  it('should render main content inside content wrapper', () => {
    const { getEl } = createFixture();
    const contentWrapper = getEl().querySelector('.mzn-section__content');

    expect(contentWrapper).toBeTruthy();
    expect(contentWrapper!.querySelector('.test-content')).toBeTruthy();
  });
});

describe('MznSectionGroup', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestSectionGroupHost],
    });
  });

  function createFixture(overrides: Partial<TestSectionGroupHost> = {}): {
    fixture: ComponentFixture<TestSectionGroupHost>;
    getEl: () => HTMLElement;
  } {
    const fixture = TestBed.createComponent(TestSectionGroupHost);

    Object.assign(fixture.componentInstance, overrides);
    fixture.detectChanges();

    return {
      fixture,
      getEl: (): HTMLElement =>
        fixture.nativeElement.querySelector('[mznSectionGroup]')!,
    };
  }

  it('should create', () => {
    const { getEl } = createFixture();

    expect(getEl()).toBeTruthy();
  });

  it('should apply host class', () => {
    const { getEl } = createFixture();

    expect(getEl().classList.contains('mzn-section-group')).toBe(true);
  });

  it('should not apply horizontal class by default', () => {
    const { getEl } = createFixture();

    expect(getEl().classList.contains('mzn-section-group--horizontal')).toBe(
      false,
    );
  });

  it('should apply horizontal class when direction is horizontal', () => {
    const { getEl } = createFixture({ direction: 'horizontal' });

    expect(getEl().classList.contains('mzn-section-group--horizontal')).toBe(
      true,
    );
  });

  it('should render children sections', () => {
    const { getEl } = createFixture();

    expect(getEl().querySelectorAll('[mznSection]')).toHaveLength(2);
  });
});

@Component({
  imports: [MznContentHeader, MznFilterArea, MznFilterLine, MznSection],
  template: `
    <div mznSection>
      <header mznContentHeader id="header" title="Title"></header>
      <div mznFilterArea id="filters"><div mznFilterLine></div></div>
      <div>
        <header mznContentHeader id="nested" title="Title"></header>
      </div>
    </div>
    <div mznSection>
      <header mznContentHeader id="own" size="main" title="Title"></header>
      <div mznFilterArea id="own-filters" size="main">
        <div mznFilterLine></div>
      </div>
    </div>
    <header mznContentHeader id="outside" title="Title"></header>
  `,
})
class SizeHost {}

describe('MznSection size (as React, direct children only)', () => {
  const classesOf = (id: string): string => {
    const fixture = TestBed.createComponent(SizeHost);

    fixture.detectChanges();

    return fixture.nativeElement.querySelector(`#${id}`).className;
  };

  it('should make its ContentHeader and FilterArea sub, whatever size they set', () => {
    expect(classesOf('header')).toContain('mzn-content-header--sub');
    expect(classesOf('own')).toContain('mzn-content-header--sub');
    expect(classesOf('filters')).toContain('mzn-filter-area--sub');
    expect(classesOf('own-filters')).toContain('mzn-filter-area--sub');
  });

  it('should leave deeper and outside headers alone', () => {
    expect(classesOf('nested')).toContain('mzn-content-header--main');
    expect(classesOf('outside')).toContain('mzn-content-header--main');
  });
});
