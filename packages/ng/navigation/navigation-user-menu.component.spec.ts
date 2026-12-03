import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MznNavigationUserMenu } from './navigation-user-menu.component';

@Component({
  standalone: true,
  imports: [MznNavigationUserMenu],
  template: `
    <div class="text" mznNavigationUserMenu>王小明</div>
    <div class="explicit" mznNavigationUserMenu aria-label="Account">
      王小明
    </div>
    <div class="element" mznNavigationUserMenu><b>王小明</b></div>
    <div class="empty" mznNavigationUserMenu></div>
  `,
})
class TestHostComponent {}

describe('MznNavigationUserMenu', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
  });

  const render = (): HTMLElement => {
    const fixture = TestBed.createComponent(TestHostComponent);

    fixture.detectChanges();
    fixture.detectChanges();

    return fixture.nativeElement as HTMLElement;
  };

  const trigger = (root: HTMLElement, cls: string): HTMLButtonElement =>
    root.querySelector(`.${cls} > button`) as HTMLButtonElement;

  // React NavigationUserMenu names its trigger after plain-text children, so
  // the button keeps a name while the collapsed navigation hides the user name.
  it('should label the trigger with plain-text projected content', () => {
    expect(trigger(render(), 'text').getAttribute('aria-label')).toBe('王小明');
  });

  it('should let an explicit aria-label win and keep it off the host', () => {
    const root = render();

    expect(trigger(root, 'explicit').getAttribute('aria-label')).toBe(
      'Account',
    );
    expect(root.querySelector('.explicit')!.hasAttribute('aria-label')).toBe(
      false,
    );
  });

  it('should leave the trigger unnamed for element content', () => {
    expect(trigger(render(), 'element').hasAttribute('aria-label')).toBe(false);
  });

  it("should fall back to 'User menu' when nothing is projected", () => {
    expect(trigger(render(), 'empty').getAttribute('aria-label')).toBe(
      'User menu',
    );
  });
});
