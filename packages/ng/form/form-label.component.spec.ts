import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MznFormLabel } from './form-label.component';

@Component({
  standalone: true,
  imports: [MznFormLabel],
  template: `
    <label
      class="html-for"
      mznFormLabel
      htmlFor="email"
      labelText="Email"
    ></label>
    <label
      class="static-for"
      mznFormLabel
      for="phone"
      labelText="Phone"
    ></label>
    <label class="no-for" mznFormLabel labelText="Name"></label>
  `,
})
class TestHostComponent {}

describe('MznFormLabel', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
  });

  const render = (): HTMLElement => {
    const fixture = TestBed.createComponent(TestHostComponent);

    fixture.detectChanges();

    return fixture.nativeElement as HTMLElement;
  };

  it('should point a label host at htmlFor', () => {
    expect(render().querySelector('.html-for')?.getAttribute('for')).toBe(
      'email',
    );
  });

  it('should keep a for attribute the consumer wrote on the host', () => {
    expect(render().querySelector('.static-for')?.getAttribute('for')).toBe(
      'phone',
    );
  });

  it('should add no for attribute when neither is given', () => {
    expect(render().querySelector('.no-for')?.hasAttribute('for')).toBe(false);
  });
});
