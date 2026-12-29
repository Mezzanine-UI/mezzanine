import { Component, signal } from '@angular/core';
import { Meta, StoryObj, moduleMetadata } from '@storybook/angular';
import { FolderIcon } from '@mezzanine-ui/icons';
import { MznTabs } from './tabs.component';
import { MznTabItem } from './tab-item.component';

export default {
  title: 'Navigation/Tab',
  decorators: [
    moduleMetadata({
      imports: [MznTabs, MznTabItem],
    }),
  ],
} satisfies Meta;

type Story = StoryObj;

@Component({
  selector: 'story-tab-all',
  standalone: true,
  imports: [MznTabs, MznTabItem],
  template: `
    <div style="display: grid; gap: 40px;">
      Basic (Horizontal)
      <div
        mznTabs
        [activeKey]="tabKey()"
        (activeKeyChange)="tabKey.set($event)"
        direction="horizontal"
      >
        <button mznTabItem [key]="'0'">TabItem 1</button>
        <button mznTabItem [key]="'1'">TabItem 2</button>
        <button mznTabItem [key]="'2'">TabItem 3</button>
      </div>
      WithIcon and Badge
      <div
        mznTabs
        [activeKey]="tabKey()"
        (activeKeyChange)="tabKey.set($event)"
        direction="horizontal"
      >
        <button mznTabItem [key]="'0'" [icon]="folderIcon">TabItem 1</button>
        <button mznTabItem [key]="'1'" [icon]="folderIcon">TabItem 2</button>
        <button mznTabItem [key]="'2'" [icon]="folderIcon" [badgeCount]="99"
          >TabItem 3</button
        >
      </div>
      Vertical
      <div
        mznTabs
        [activeKey]="tabKey()"
        (activeKeyChange)="tabKey.set($event)"
        direction="vertical"
      >
        <button mznTabItem [key]="'0'" [icon]="folderIcon">TabItem 1</button>
        <button mznTabItem [key]="'1'" [icon]="folderIcon">TabItem 2</button>
        <button mznTabItem [key]="'2'" [icon]="folderIcon" [badgeCount]="99"
          >TabItem 3</button
        >
        <button mznTabItem [key]="'3'" [icon]="folderIcon" [disabled]="true"
          >Disabled</button
        >
      </div>
      <!-- No tab is active here, as in React: the string keys never match the
           default active key, the number 0. -->
      <div mznTabs direction="vertical">
        <button mznTabItem [key]="'0'" [icon]="folderIcon">TabItem 1</button>
        <button mznTabItem [key]="'1'" [icon]="folderIcon">TabItem 2</button>
        <button mznTabItem [key]="'2'" [icon]="folderIcon">TabItem 3</button>
      </div>
    </div>
  `,
})
class TabAllStoryComponent {
  readonly tabKey = signal<string | number>('0');
  readonly folderIcon = FolderIcon;
}

export const All: Story = {
  decorators: [moduleMetadata({ imports: [TabAllStoryComponent] })],
  render: () => ({
    template: `<story-tab-all />`,
  }),
};

@Component({
  selector: 'story-tab-error',
  standalone: true,
  imports: [MznTabs, MznTabItem],
  template: `
    <div style="display: grid; gap: 40px;">
      Error (Horizontal)
      <div
        mznTabs
        [activeKey]="tabKey()"
        (activeKeyChange)="tabKey.set($event)"
        direction="horizontal"
      >
        <button
          mznTabItem
          [key]="'0'"
          [icon]="folderIcon"
          [badgeCount]="99"
          [error]="true"
          >Tab1</button
        >
        <button mznTabItem [key]="'1'">Tab2</button>
        <button mznTabItem [key]="'2'">Tab3</button>
      </div>
      Error (Vertical)
      <div
        mznTabs
        [activeKey]="tabKey()"
        (activeKeyChange)="tabKey.set($event)"
        direction="vertical"
      >
        <button
          mznTabItem
          [key]="'0'"
          [icon]="folderIcon"
          [badgeCount]="99"
          [error]="true"
          >Tab1</button
        >
        <button mznTabItem [key]="'1'">Tab2</button>
        <button mznTabItem [key]="'2'">Tab3</button>
      </div>
    </div>
  `,
})
class TabErrorStoryComponent {
  readonly tabKey = signal<string | number>('0');
  readonly folderIcon = FolderIcon;
}

export const Error: Story = {
  decorators: [moduleMetadata({ imports: [TabErrorStoryComponent] })],
  render: () => ({
    template: `<story-tab-error />`,
  }),
};

@Component({
  selector: 'story-tab-size',
  standalone: true,
  imports: [MznTabs, MznTabItem],
  template: `
    <div style="display: grid; gap: 48px;">
      分頁列尺寸（Tabs Size） 水平分頁列（Horizontal Tabs）
      <div style="display: grid; gap: 24px;">
        Main
        <div
          mznTabs
          [activeKey]="tabKey()"
          (activeKeyChange)="tabKey.set($event)"
          direction="horizontal"
          size="main"
        >
          @for (t of horizontalTabs; track t) {
            <button mznTabItem [key]="t.key">{{ t.label }}</button>
          }
        </div>
        Sub
        <div
          mznTabs
          [activeKey]="tabKey()"
          (activeKeyChange)="tabKey.set($event)"
          direction="horizontal"
          size="sub"
        >
          @for (t of horizontalTabs; track t) {
            <button mznTabItem [key]="t.key">{{ t.label }}</button>
          }
        </div>
      </div>
      垂直分頁列（Vertical Tabs）
      <div style="display: grid; gap: 24px;">
        Main
        <div
          mznTabs
          [activeKey]="tabKey()"
          (activeKeyChange)="tabKey.set($event)"
          direction="vertical"
          size="main"
        >
          @for (t of verticalTabs; track t) {
            <button mznTabItem [key]="t.key">{{ t.label }}</button>
          }
        </div>
        Sub
        <div
          mznTabs
          [activeKey]="tabKey()"
          (activeKeyChange)="tabKey.set($event)"
          direction="vertical"
          size="sub"
        >
          @for (t of verticalTabs; track t) {
            <button mznTabItem [key]="t.key">{{ t.label }}</button>
          }
        </div>
      </div>
    </div>
  `,
})
class TabSizeStoryComponent {
  readonly tabKey = signal<string | number>('0');

  readonly horizontalTabs = [
    { key: '0', label: 'Tab 1' },
    { key: '1', label: 'Tab 2' },
    { key: '2', label: 'Tab 3' },
    { key: '3', label: 'Tab 4' },
    { key: '4', label: 'Tab 5' },
    { key: '5', label: 'Tab 6' },
    { key: '6', label: 'Tab 7' },
  ];

  readonly verticalTabs = [
    { key: '0', label: 'Tab 1' },
    { key: '1', label: 'Tab 2' },
    { key: '2', label: 'Tab 3' },
    { key: '3', label: 'Tab 4' },
    { key: '4', label: 'Tab 5' },
    { key: '5', label: 'Tab 6' },
    { key: '6', label: 'Tab 7' },
    { key: '7', label: 'Tab 8' },
    { key: '8', label: 'Tab 9' },
    { key: '9', label: 'Tab 10' },
  ];
}

export const TabsSize: Story = {
  decorators: [moduleMetadata({ imports: [TabSizeStoryComponent] })],
  render: () => ({
    template: `<story-tab-size />`,
  }),
};
