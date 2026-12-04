import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MznSeparator } from './separator.component';

describe('MznSeparator', () => {
  let fixture: ComponentFixture<MznSeparator>;
  let el: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MznSeparator],
    });
    fixture = TestBed.createComponent(MznSeparator);
    fixture.detectChanges();
    el = fixture.nativeElement;
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should have host class', () => {
    expect(el.classList.contains('mzn-separator')).toBe(true);
  });

  it('should default to horizontal orientation', () => {
    expect(el.classList.contains('mzn-separator--horizontal')).toBe(true);
    expect(el.getAttribute('aria-orientation')).toBeNull();
  });

  it('should apply vertical orientation', () => {
    fixture.componentRef.setInput('orientation', 'vertical');
    fixture.detectChanges();

    expect(el.classList.contains('mzn-separator--vertical')).toBe(true);
    expect(el.classList.contains('mzn-separator--horizontal')).toBe(false);
    expect(el.getAttribute('aria-orientation')).toBe('vertical');
  });

  it('should have separator role', () => {
    expect(el.getAttribute('role')).toBe('separator');
  });
});

@Component({
  standalone: true,
  imports: [MznSeparator],
  template: `<hr mznSeparator /><div mznSeparator></div>`,
})
class SeparatorHostsComponent {}

// React renders a bare <hr>, whose implicit role is already separator.
describe('MznSeparator role (as React)', () => {
  it('should leave the implicit role to an <hr> host and keep it on others', () => {
    TestBed.configureTestingModule({ imports: [SeparatorHostsComponent] });
    const fixture = TestBed.createComponent(SeparatorHostsComponent);

    fixture.detectChanges();

    const [hr, div] = Array.from(
      fixture.nativeElement.querySelectorAll('[mznSeparator]'),
    ) as HTMLElement[];

    expect(hr.hasAttribute('role')).toBe(false);
    expect(div.getAttribute('role')).toBe('separator');
  });
});
