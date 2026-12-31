import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ResultStateSize,
  ResultStateType,
} from '@mezzanine-ui/core/result-state';
import { PlusIcon } from '@mezzanine-ui/icons';
import { MznResultState } from './result-state.component';
import type { ResultStateActions } from './typings';

@Component({
  standalone: true,
  imports: [MznResultState],
  template: `
    <div
      mznResultState
      [description]="description"
      [size]="size"
      [title]="title"
      [type]="type"
    >
      <button actions>Action</button>
    </div>
  `,
})
class TestHostComponent {
  description?: string;
  size: ResultStateSize = 'main';
  title = '操作成功';
  type: ResultStateType = 'information';
}

@Component({
  standalone: true,
  imports: [MznResultState],
  template: `<div mznResultState title="操作成功"></div>`,
})
class TestNoActionsHostComponent {}

@Component({
  standalone: true,
  imports: [MznResultState],
  template: `
    <div mznResultState title="操作成功">
      @if (showAction) {
        <button actions>Action</button>
      }
    </div>
  `,
})
class TestConditionalActionsHostComponent {
  showAction = false;
}

function createFixture(overrides: Partial<TestHostComponent> = {}): {
  fixture: ComponentFixture<TestHostComponent>;
  host: TestHostComponent;
  getEl: () => HTMLElement;
} {
  const fixture = TestBed.createComponent(TestHostComponent);
  const host = fixture.componentInstance;

  Object.assign(host, overrides);
  fixture.detectChanges();

  return {
    fixture,
    host,
    getEl: (): HTMLElement =>
      fixture.nativeElement.querySelector('[mznResultState]')!,
  };
}

describe('MznResultState', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestHostComponent],
    });
  });

  it('should create', () => {
    const { getEl } = createFixture();

    expect(getEl()).toBeTruthy();
  });

  it('should apply host, type, and size classes', () => {
    const { getEl } = createFixture();
    const el = getEl();

    expect(el.classList.contains('mzn-result-state')).toBe(true);
    expect(el.classList.contains('mzn-result-state--information')).toBe(true);
    expect(el.classList.contains('mzn-result-state--main')).toBe(true);
  });

  it('should render title', () => {
    const { getEl } = createFixture();

    expect(
      getEl().querySelector('.mzn-result-state__title')?.textContent,
    ).toContain('操作成功');
  });

  it('should render icon', () => {
    const { getEl } = createFixture();

    expect(getEl().querySelector('i[mznIcon]')).toBeTruthy();
  });

  it('should render description when provided', () => {
    const { getEl } = createFixture({ description: '已完成處理' });

    expect(
      getEl().querySelector('.mzn-result-state__description')?.textContent,
    ).toContain('已完成處理');
  });

  it('should not render description when not provided', () => {
    const { getEl } = createFixture();

    expect(getEl().querySelector('.mzn-result-state__description')).toBeNull();
  });

  it('should render projected action content', () => {
    const { getEl } = createFixture();
    const actionsArea = getEl().querySelector('.mzn-result-state__actions');

    expect(actionsArea?.querySelector('button')?.textContent).toContain(
      'Action',
    );
  });

  it('should apply sub size class', () => {
    const { getEl } = createFixture({ size: 'sub' });

    expect(getEl().classList.contains('mzn-result-state--sub')).toBe(true);
  });

  it('should apply success type class', () => {
    const { getEl } = createFixture({ type: 'success' });

    expect(getEl().classList.contains('mzn-result-state--success')).toBe(true);
  });

  it('should apply error type class', () => {
    const { getEl } = createFixture({ type: 'error' });

    expect(getEl().classList.contains('mzn-result-state--error')).toBe(true);
  });

  it('should apply warning type class', () => {
    const { getEl } = createFixture({ type: 'warning' });

    expect(getEl().classList.contains('mzn-result-state--warning')).toBe(true);
  });

  describe('actions container (as React)', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        imports: [
          TestConditionalActionsHostComponent,
          TestNoActionsHostComponent,
        ],
      });
    });

    it('should not render the actions container when nothing is projected', async () => {
      const fixture = TestBed.createComponent(TestNoActionsHostComponent);

      // The projected content is checked after render (afterRenderEffect),
      // which runs on an application tick.
      fixture.autoDetectChanges();
      await fixture.whenStable();

      expect(
        fixture.nativeElement.querySelector('.mzn-result-state__actions'),
      ).toBeNull();
    });

    it('should keep the actions container for conditionally projected actions', async () => {
      const fixture = TestBed.createComponent(
        TestConditionalActionsHostComponent,
      );

      fixture.autoDetectChanges();
      await fixture.whenStable();
      fixture.componentInstance.showAction = true;
      fixture.changeDetectorRef.markForCheck();
      await fixture.whenStable();

      const actionsArea = fixture.nativeElement.querySelector(
        '.mzn-result-state__actions',
      );

      expect(actionsArea?.querySelector('button')?.textContent).toContain(
        'Action',
      );
    });
  });
});

@Component({
  imports: [MznResultState],
  template: `
    <div mznResultState size="sub" title="Failed" [actions]="actions()">
      <button actions id="projected">Projected</button>
    </div>
  `,
})
class ActionsHost {
  readonly actions = signal<ResultStateActions | undefined>(undefined);
}

describe('MznResultState actions', () => {
  const setup = (actions?: ResultStateActions) => {
    const fixture = TestBed.createComponent(ActionsHost);

    fixture.componentInstance.actions.set(actions);
    fixture.detectChanges();

    return Array.from<HTMLButtonElement>(
      fixture.nativeElement.querySelectorAll(
        '.mzn-result-state__actions button',
      ),
    );
  };

  it('should render one secondary button in the size of the result state', () => {
    const buttons = setup({
      secondaryButton: {
        children: 'Back',
        size: 'main',
        variant: 'base-ghost',
      },
    });

    expect(buttons.map(({ textContent }) => textContent?.trim())).toEqual([
      'Back',
    ]);
    expect(buttons[0].classList).toContain('mzn-button--base-secondary');
    expect(buttons[0].classList).toContain('mzn-button--sub');
  });

  it('should render the primary button after the secondary one', () => {
    const buttons = setup({
      primaryButton: { children: 'Retry' },
      secondaryButton: { children: 'Back' },
    });

    expect(buttons.map(({ textContent }) => textContent?.trim())).toEqual([
      'Back',
      'Retry',
    ]);
    expect(buttons[1].classList).toContain('mzn-button--base-primary');
  });

  it('should pass the settings of a button through', () => {
    const onClick = jest.fn();
    const [secondary, primary] = setup({
      primaryButton: { children: 'Retry', disabled: true, onClick },
      secondaryButton: {
        children: 'Back',
        icon: PlusIcon,
        iconType: 'leading',
        onClick,
        type: 'button',
      },
    });

    primary.click();
    expect(primary.disabled).toBe(true);
    expect(primary.hasAttribute('type')).toBe(false);
    expect(onClick).not.toHaveBeenCalled();

    secondary.click();
    expect(secondary.firstElementChild?.classList).toContain('mzn-icon');
    expect(secondary.getAttribute('type')).toBe('button');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('should ignore projected buttons only while actions is set', () => {
    const texts = (actions?: ResultStateActions): (string | undefined)[] =>
      setup(actions).map(({ textContent }) => textContent?.trim());

    expect(texts()).toEqual(['Projected']);
    expect(texts({ secondaryButton: { children: 'Back' } })).toEqual(['Back']);
  });
});
