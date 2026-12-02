import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MenuIcon } from '@mezzanine-ui/icons';
import { MznNavigationIconButton } from './navigation-icon-button.component';

@Component({
  standalone: true,
  imports: [MznNavigationIconButton],
  template: `
    <form>
      <button class="plain" mznNavigationIconButton [icon]="icon"></button>
      <button
        class="submit"
        mznNavigationIconButton
        type="submit"
        [icon]="icon"
      ></button>
    </form>
  `,
})
class TestHostComponent {
  readonly icon = MenuIcon;
}

describe('MznNavigationIconButton', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
  });

  const render = (): HTMLElement => {
    const fixture = TestBed.createComponent(TestHostComponent);

    fixture.detectChanges();

    return fixture.nativeElement as HTMLElement;
  };

  // React's NavigationIconButton is a `<button type="button">`; without a
  // type, a native button inside a form submits it.
  it('should default a button host to type="button"', () => {
    expect(render().querySelector('.plain')?.getAttribute('type')).toBe(
      'button',
    );
  });

  it('should keep a type the consumer sets', () => {
    expect(render().querySelector('.submit')?.getAttribute('type')).toBe(
      'submit',
    );
  });
});
