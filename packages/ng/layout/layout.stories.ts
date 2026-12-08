import { Meta, StoryObj, moduleMetadata } from '@storybook/angular';
import { Component, signal } from '@angular/core';
import { HomeIcon, FileIcon, UserIcon, PlusIcon } from '@mezzanine-ui/icons';
import { MznLayout } from './layout.component';
import { MznLayoutMain } from './layout-main.component';
import { MznLayoutLeftPanel } from './layout-left-panel.component';
import { MznLayoutRightPanel } from './layout-right-panel.component';
import { MznNavigation } from '../navigation/navigation.component';
import { MznNavigationHeader } from '../navigation/navigation-header.component';
import { MznNavigationOption } from '../navigation/navigation-option.component';
import { MznNavigationFooter } from '../navigation/navigation-footer.component';
import { MznFloatingButton } from '../floating-button/floating-button.component';

@Component({
  selector: 'story-layout-playground',
  standalone: true,
  imports: [
    MznLayout,
    MznLayoutMain,
    MznLayoutRightPanel,
    MznNavigation,
    MznNavigationHeader,
    MznNavigationOption,
    MznNavigationFooter,
    MznFloatingButton,
  ],
  template: `
    <div mznLayout navigationClassName="foo" contentWrapperClassName="bar">
      <nav
        mznNavigation
        [activatedPath]="activatedPath()"
        (optionClick)="onOptionClick($event)"
      >
        <header mznNavigationHeader>
          <span title>Mezzanine</span>
        </header>
        <mzn-navigation-option
          [icon]="HomeIcon"
          title="首頁"
        ></mzn-navigation-option>
        <mzn-navigation-option [icon]="FileIcon" title="數據分析">
          <mzn-navigation-option title="流量報表"></mzn-navigation-option>
          <mzn-navigation-option title="轉換率分析"></mzn-navigation-option>
        </mzn-navigation-option>
        <mzn-navigation-option
          [icon]="UserIcon"
          title="會員管理"
        ></mzn-navigation-option>
        <footer mznNavigationFooter></footer>
      </nav>
      <div mznLayoutMain>
        <div style="height: 100vh; padding: var(--mzn-spacing-primitive-24);">
          <h1>Main Content</h1>
          <p
            >Click the floating button to open the right panel, and drag the
            separator line to resize it.</p
          >
        </div>
        <div
          mznFloatingButton
          [autoHideWhenOpen]="true"
          [icon]="PlusIcon"
          iconType="icon-only"
          [open]="rightOpen()"
          (click)="rightOpen.set(true)"
        >
          Open Panel
        </div>
      </div>
      <aside mznLayoutRightPanel [defaultWidth]="320" [open]="rightOpen()">
        <div style="padding: var(--mzn-spacing-primitive-24);">
          <h2>Right Panel</h2>
          <p>This panel is in-flow and scrolls independently.</p>
          <button (click)="rightOpen.set(false)">Close</button>
        </div>
      </aside>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 600px;
        border: 1px solid rgba(128, 128, 128, 0.3);
        border-radius: 4px;
        overflow-x: auto;
      }
    `,
  ],
})
class LayoutPlaygroundComponent {
  readonly HomeIcon = HomeIcon;
  readonly FileIcon = FileIcon;
  readonly UserIcon = UserIcon;
  readonly PlusIcon = PlusIcon;
  readonly activatedPath = signal<readonly string[]>(['首頁']);
  readonly rightOpen = signal(false);

  onOptionClick(path: readonly string[]): void {
    if (path) {
      this.activatedPath.set(path);
    }
  }
}

@Component({
  selector: 'story-layout-dual-panels',
  standalone: true,
  imports: [
    MznLayout,
    MznLayoutMain,
    MznLayoutLeftPanel,
    MznLayoutRightPanel,
    MznNavigation,
    MznNavigationHeader,
    MznNavigationOption,
    MznNavigationFooter,
  ],
  template: `
    <div mznLayout>
      <nav
        mznNavigation
        [activatedPath]="activatedPath()"
        (optionClick)="onOptionClick($event)"
      >
        <header mznNavigationHeader>
          <span title>Mezzanine</span>
        </header>
        <mzn-navigation-option
          [icon]="HomeIcon"
          title="首頁"
        ></mzn-navigation-option>
        <mzn-navigation-option [icon]="FileIcon" title="數據分析">
          <mzn-navigation-option title="流量報表"></mzn-navigation-option>
          <mzn-navigation-option title="轉換率分析"></mzn-navigation-option>
        </mzn-navigation-option>
        <mzn-navigation-option
          [icon]="UserIcon"
          title="會員管理"
        ></mzn-navigation-option>
        <footer mznNavigationFooter></footer>
      </nav>
      <aside mznLayoutLeftPanel [defaultWidth]="240" [open]="leftOpen()">
        <div style="padding: var(--mzn-spacing-primitive-24);">
          <h2>Left Panel</h2>
          <p>Sidebar content, navigation trees, filters, etc.</p>
          <button (click)="leftOpen.set(false)">Close</button>
        </div>
      </aside>
      <div mznLayoutMain>
        <div style="height: 100vh; padding: var(--mzn-spacing-primitive-24);">
          <h1>Main Content</h1>
          <p>The main area fills remaining space and scrolls independently.</p>
          <div style="display: flex; gap: var(--mzn-spacing-primitive-8);">
            @if (!leftOpen()) {
              <button (click)="leftOpen.set(true)">Open Left</button>
            }
            @if (!rightOpen()) {
              <button (click)="rightOpen.set(true)">Open Right</button>
            }
          </div>
        </div>
      </div>
      <aside mznLayoutRightPanel [defaultWidth]="320" [open]="rightOpen()">
        <div style="padding: var(--mzn-spacing-primitive-24);">
          <h2>Right Panel</h2>
          <p>Detail view, preview, contextual actions, etc.</p>
          <button (click)="rightOpen.set(false)">Close</button>
        </div>
      </aside>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 600px;
        border: 1px solid rgba(128, 128, 128, 0.3);
        border-radius: 4px;
        overflow-x: auto;
      }
    `,
  ],
})
class LayoutDualPanelsComponent {
  readonly HomeIcon = HomeIcon;
  readonly FileIcon = FileIcon;
  readonly UserIcon = UserIcon;
  readonly activatedPath = signal<readonly string[]>(['首頁']);
  readonly leftOpen = signal(true);
  readonly rightOpen = signal(false);

  onOptionClick(path: readonly string[]): void {
    if (path) {
      this.activatedPath.set(path);
    }
  }
}

@Component({
  selector: 'story-layout-narrow-viewport',
  standalone: true,
  imports: [
    MznLayout,
    MznLayoutMain,
    MznNavigation,
    MznNavigationHeader,
    MznNavigationOption,
    MznNavigationFooter,
  ],
  template: `
    <div
      mznLayout
      [style.--mzn-layout-main-content-min-inline-size]="
        shrinkContent() ? '0' : null
      "
    >
      <nav
        mznNavigation
        [activatedPath]="activatedPath()"
        (optionClick)="onOptionClick($event)"
      >
        <header mznNavigationHeader>
          <span title>Mezzanine</span>
        </header>
        <mzn-navigation-option
          [icon]="HomeIcon"
          title="首頁"
        ></mzn-navigation-option>
        <mzn-navigation-option [icon]="FileIcon" title="數據分析">
          <mzn-navigation-option title="流量報表"></mzn-navigation-option>
          <mzn-navigation-option title="轉換率分析"></mzn-navigation-option>
        </mzn-navigation-option>
        <mzn-navigation-option
          [icon]="UserIcon"
          title="會員管理"
        ></mzn-navigation-option>
        <footer mznNavigationFooter></footer>
      </nav>
      <div
        mznLayoutMain
        [scrollbarMaxHeight]="viewportHeight() ? '100dvh' : undefined"
      >
        <div style="height: 200vh; padding: var(--mzn-spacing-primitive-24);">
          <div
            style="align-items: center; display: flex; gap: var(--mzn-spacing-primitive-8); justify-content: space-between;"
          >
            <h1>Main Content</h1>
            <button type="button">Header Action</button>
          </div>
          <p
            >Narrow the window below the navigation width plus 720px. By default
            the content keeps its minimum width and scrolls sideways.</p
          >
          <label style="display: block;">
            <input
              [checked]="shrinkContent()"
              (change)="shrinkContent.set($any($event.target).checked)"
              type="checkbox"
            />
            Set --mzn-layout-main-content-min-inline-size to 0
          </label>
          <label style="display: block;">
            <input
              [checked]="viewportHeight()"
              (change)="viewportHeight.set($any($event.target).checked)"
              type="checkbox"
            />
            Limit the main scroll area to the viewport height (maxHeight:
            100dvh)
          </label>
        </div>
      </div>
    </div>
  `,
})
class LayoutNarrowViewportComponent {
  readonly HomeIcon = HomeIcon;
  readonly FileIcon = FileIcon;
  readonly UserIcon = UserIcon;
  readonly activatedPath = signal<readonly string[]>(['首頁']);
  readonly shrinkContent = signal(false);
  readonly viewportHeight = signal(false);

  onOptionClick(path: readonly string[]): void {
    if (path) {
      this.activatedPath.set(path);
    }
  }
}

@Component({
  selector: 'story-layout-width-limits',
  standalone: true,
  imports: [
    MznLayout,
    MznLayoutMain,
    MznLayoutLeftPanel,
    MznLayoutRightPanel,
    MznNavigation,
    MznNavigationHeader,
    MznNavigationOption,
    MznNavigationFooter,
  ],
  template: `
    <div mznLayout>
      <nav mznNavigation [activatedPath]="activatedPath">
        <header mznNavigationHeader>
          <span title>Mezzanine</span>
        </header>
        <mzn-navigation-option
          [icon]="HomeIcon"
          title="首頁"
        ></mzn-navigation-option>
        <mzn-navigation-option
          [icon]="UserIcon"
          title="會員管理"
        ></mzn-navigation-option>
        <footer mznNavigationFooter></footer>
      </nav>
      <aside
        mznLayoutLeftPanel
        [defaultWidth]="240"
        [maxWidth]="400"
        [minWidth]="200"
        [open]="true"
      >
        <div style="padding: var(--mzn-spacing-primitive-24);">
          <h2>Left Panel</h2>
          <p>Resizable between 200px and 400px.</p>
        </div>
      </aside>
      <div mznLayoutMain>
        <div style="height: 100vh; padding: var(--mzn-spacing-primitive-24);">
          <h1>Main Content</h1>
          <p
            >Drag either divider past its limit and back: the panel follows the
            pointer as soon as it turns around.</p
          >
        </div>
      </div>
      <aside
        mznLayoutRightPanel
        [defaultWidth]="400"
        [maxWidth]="560"
        [minWidth]="360"
        [open]="true"
      >
        <div style="padding: var(--mzn-spacing-primitive-24);">
          <h2>Right Panel</h2>
          <p>Resizable between 360px and 560px.</p>
        </div>
      </aside>
    </div>
  `,
})
class LayoutWidthLimitsComponent {
  readonly HomeIcon = HomeIcon;
  readonly UserIcon = UserIcon;
  readonly activatedPath = ['首頁'];
}

export default {
  title: 'Foundation/Layout',
  decorators: [
    moduleMetadata({
      imports: [
        LayoutPlaygroundComponent,
        LayoutDualPanelsComponent,
        LayoutNarrowViewportComponent,
        LayoutWidthLimitsComponent,
      ],
    }),
  ],
} satisfies Meta;

type Story = StoryObj;

export const Playground: Story = {
  render: () => ({
    template: `<story-layout-playground />`,
  }),
};

export const WithDualPanels: Story = {
  name: 'With Dual Panels (Left + Right)',
  render: () => ({
    template: `<story-layout-dual-panels />`,
  }),
};

export const NarrowViewport: Story = {
  name: 'Narrow Viewport',
  parameters: { layout: 'fullscreen' },
  render: () => ({
    template: `<story-layout-narrow-viewport />`,
  }),
};

export const WidthLimits: Story = {
  name: 'Width Limits',
  render: () => ({
    template: `<story-layout-width-limits />`,
  }),
};
