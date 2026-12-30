import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Meta, StoryObj, moduleMetadata } from '@storybook/angular';
import { MznTypography } from '@mezzanine-ui/ng/typography';
import { MznSelect } from './select.component';
import { DropdownOption } from '@mezzanine-ui/core/dropdown';

export default {
  title: 'Data Entry/Select',
  decorators: [
    moduleMetadata({
      imports: [FormsModule, MznSelect, MznTypography],
    }),
  ],
  argTypes: {
    clearable: {
      control: { type: 'boolean' },
      description: '是否顯示清除按鈕',
      table: { defaultValue: { summary: 'false' } },
    },
    disabled: {
      control: { type: 'boolean' },
      description: '是否禁用',
      table: { defaultValue: { summary: 'false' } },
    },
    error: {
      control: { type: 'boolean' },
      description: '是否為錯誤狀態',
      table: { defaultValue: { summary: 'false' } },
    },
    flip: {
      control: { type: 'boolean' },
      description:
        '空間不足時下拉選單是否自動向上翻轉（沿主軸 flip，保持與輸入框同寬與水平對齊）',
      table: { defaultValue: { summary: 'false' } },
    },
    fullWidth: {
      control: { type: 'boolean' },
      description: '是否撐滿父容器寬度',
      table: { defaultValue: { summary: 'false' } },
    },
    loading: {
      control: { type: 'boolean' },
      description: '是否顯示載入狀態',
      table: { defaultValue: { summary: 'false' } },
    },
    loadingText: {
      control: { type: 'text' },
      description: '載入狀態顯示的文字',
    },
    menuMaxHeight: {
      control: { type: 'number' },
      description: '下拉選單最大高度',
    },
    mode: {
      control: { type: 'select' },
      options: ['single', 'multiple'],
      description: '選擇模式',
      table: { defaultValue: { summary: 'single' } },
    },
    overflowStrategy: {
      control: { type: 'select' },
      options: ['counter', 'wrap'],
      description: '多選時 tag 的溢出策略（僅 multiple 模式有效）',
      table: { defaultValue: { summary: 'counter' } },
    },
    placeholder: {
      control: { type: 'text' },
      description: '未選擇時的提示文字',
    },
    readOnly: {
      control: { type: 'boolean' },
      description: '是否為唯讀狀態',
      table: { defaultValue: { summary: 'false' } },
    },
    required: {
      control: { type: 'boolean' },
      description: '是否為必填',
      table: { defaultValue: { summary: 'false' } },
    },
    size: {
      control: { type: 'select' },
      options: ['main', 'sub'],
      description: '輸入框尺寸',
      table: { defaultValue: { summary: 'main' } },
    },
  },
} satisfies Meta;

type Story = StoryObj;

const basicOptions: DropdownOption[] = [
  { id: '1', name: 'item1 has very long description' },
  { id: '2', name: 'item2 has very long description' },
  { id: '3', name: 'item3 has very long description' },
  { id: '4', name: 'item4 has very long description' },
  { id: '5', name: 'item5 has very long description' },
];

const simpleOptions: DropdownOption[] = [
  { id: '1', name: 'item1' },
  { id: '2', name: 'item2' },
  { id: '3', name: 'item3' },
];

const multipleOptions: DropdownOption[] = [
  { id: '1', name: 'item123' },
  { id: '2', name: 'item26666' },
  { id: '3', name: 'item3' },
];

export const Basic: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      simpleOptions,
      basicOptions,
      multipleOptions,
      multiValue: ['1', '2'],
    },
    template: `
      <div style="display: inline-grid; grid-template-columns: repeat(2, 300px); gap: 16px; align-items: center;">
        <div mznSelect
          [clearable]="true"
          [fullWidth]="true"
          [required]="true"
          [options]="basicOptions"
          placeholder="預設文字"
        ></div>
        <div mznSelect
          [disabled]="true"
          [fullWidth]="true"
          [options]="simpleOptions"
          placeholder="預設文字"
        ></div>
        <div mznSelect
          [error]="true"
          [fullWidth]="true"
          [options]="simpleOptions"
          placeholder="預設文字"
        ></div>
        <div mznSelect
          [clearable]="true"
          [fullWidth]="true"
          mode="multiple"
          [options]="multipleOptions"
          [(ngModel)]="multiValue"
          placeholder="我是多選"
        ></div>
      </div>
    `,
  }),
};

export const Size: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      options: simpleOptions,
    },
    template: `
      <div style="display: inline-grid; grid-template-columns: repeat(2, 300px); gap: 16px; align-items: center;">
        <div>
          <p mznTypography variant="body" style="margin-bottom: 8px;">size = main (default)</p>
          <div mznSelect
            [fullWidth]="true"
            [options]="options"
            placeholder="預設文字"
            size="main"
          ></div>
        </div>
        <div>
          <p mznTypography variant="body" style="margin-bottom: 8px;">size = sub</p>
          <div mznSelect
            [fullWidth]="true"
            [options]="options"
            placeholder="預設文字"
            size="sub"
          ></div>
        </div>
      </div>
    `,
  }),
};

export const Multiple: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      options: [
        { id: '1', name: 'item1' },
        { id: '2', name: 'item2' },
        { id: '3', name: 'item3' },
        { id: '4', name: 'item4' },
        { id: '5', name: 'item5' },
        { id: '6', name: 'item6' },
      ] as DropdownOption[],
    },
    template: `
      <div style="max-width: 300px;">
        <div mznSelect
          [clearable]="true"
          [fullWidth]="true"
          mode="multiple"
          [options]="options"
          overflowStrategy="wrap"
          placeholder="請選擇多個項目"
        ></div>
      </div>
    `,
  }),
};

export const WithReadOnly: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      options: simpleOptions,
      selectedValue: '1',
    },
    template: `
      <div style="display: inline-grid; grid-template-columns: repeat(2, 300px); gap: 16px; align-items: center;">
        <div>
          <p mznTypography variant="body" style="margin-bottom: 8px;">readOnly = false (default)</p>
          <div mznSelect
            [clearable]="true"
            [fullWidth]="true"
            [options]="options"
            [(ngModel)]="selectedValue"
            placeholder="預設文字"
          ></div>
        </div>
        <div>
          <p mznTypography variant="body" style="margin-bottom: 8px;">readOnly = true</p>
          <div mznSelect
            [clearable]="true"
            [fullWidth]="true"
            [options]="options"
            [(ngModel)]="selectedValue"
            [readOnly]="true"
            placeholder="預設文字"
          ></div>
        </div>
      </div>
    `,
  }),
};

// WithScroll: demonstrates lazy-loading via onReachBottom event
@Component({
  selector: 'div[storySelectWithScroll]',
  standalone: true,
  imports: [MznSelect],
  host: { '[style.max-width.px]': '300' },
  template: `
    <div
      mznSelect
      [clearable]="true"
      [fullWidth]="true"
      [loading]="loading()"
      loadingText="載入中..."
      [menuMaxHeight]="200"
      [options]="options()"
      placeholder="滾動載入更多"
      (reachBottom)="loadMore()"
      (leaveBottom)="onLeaveBottom()"
    ></div>
  `,
})
class SelectWithScrollStoryComponent {
  readonly loading = signal(false);
  readonly options = signal<DropdownOption[]>(
    Array.from({ length: 10 }, (_, i) => ({
      id: String(i + 1),
      name: `item${i + 1}`,
    })),
  );

  private isFetching = false;
  private hasReachedBottom = false;

  loadMore(): void {
    if (!this.hasReachedBottom && !this.isFetching) {
      this.hasReachedBottom = true;
      this.isFetching = true;
      this.loading.set(true);

      setTimeout(() => {
        const current = this.options();
        this.options.set([
          ...current,
          ...Array.from({ length: 10 }, (_, i) => ({
            id: String(current.length + i + 1),
            name: `item${current.length + i + 1}`,
          })),
        ]);
        this.loading.set(false);
        this.isFetching = false;
        this.hasReachedBottom = false;
      }, 1000);
    }
  }

  onLeaveBottom(): void {
    this.hasReachedBottom = false;
  }
}

export const WithScroll: Story = {
  parameters: { controls: { disable: true } },
  decorators: [moduleMetadata({ imports: [SelectWithScrollStoryComponent] })],
  render: () => ({
    template: `<div storySelectWithScroll></div>`,
  }),
};

const treeOptions: DropdownOption[] = [
  {
    name: '前端框架',
    id: 'frontend',
    children: [
      {
        name: 'React',
        id: 'react',
        children: [
          { name: 'React.js', id: 'reactjs' },
          { name: 'React Native', id: 'react-native' },
          { name: 'Next.js', id: 'nextjs' },
        ],
      },
      { name: 'Vue', id: 'vue' },
      { name: 'Angular', id: 'angular' },
    ],
  },
  {
    name: '後端框架',
    id: 'backend',
    children: [
      { name: 'Node.js', id: 'nodejs' },
      { name: 'Express', id: 'express' },
      { name: 'NestJS', id: 'nestjs' },
    ],
  },
  {
    name: '資料庫',
    id: 'database',
    children: [
      { name: 'PostgreSQL', id: 'postgresql' },
      { name: 'MySQL', id: 'mysql' },
      { name: 'MongoDB', id: 'mongodb' },
    ],
  },
];

@Component({
  selector: 'div[storySelectWithTree]',
  standalone: true,
  imports: [FormsModule, MznSelect, MznTypography],
  host: {
    '[style.display]': "'flex'",
    '[style.flex-direction]': "'column'",
    '[style.gap.px]': '24',
    '[style.max-width.px]': '400',
  },
  template: `
    <div>
      <p mznTypography variant="body" style="margin-bottom: 8px;">
        Multiple Mode (Tree) - 所有選項都有 checkbox:
      </p>
      <div
        mznSelect
        [clearable]="true"
        [fullWidth]="true"
        mode="multiple"
        [options]="treeOptions"
        [(ngModel)]="selectedValue"
        placeholder="請選擇多個技術棧"
      ></div>
    </div>
    @if (selectedValue.length > 0) {
      <div style="padding: 8px; background-color: #f5f5f5; border-radius: 4px;">
        <p mznTypography variant="body" style="margin-bottom: 4px;">
          已選擇 ({{ selectedValue.length }} 項):
        </p>
        @for (id of selectedValue; track id) {
          <p mznTypography variant="body" style="font-size: 12px;">
            • {{ getOptionName(id) }} (ID: {{ id }})
          </p>
        }
      </div>
    }
  `,
})
class SelectWithTreeStoryComponent {
  readonly treeOptions = treeOptions;
  selectedValue: string[] = [];

  getOptionName(id: string): string {
    const find = (opts: DropdownOption[]): string | null => {
      for (const opt of opts) {
        if (opt.id === id) return opt.name;
        if (opt.children) {
          const found = find(opt.children);
          if (found) return found;
        }
      }
      return null;
    };

    return find(this.treeOptions) ?? id;
  }
}

export const WithTree: Story = {
  parameters: { controls: { disable: true } },
  decorators: [
    moduleMetadata({ imports: [FormsModule, SelectWithTreeStoryComponent] }),
  ],
  render: () => ({
    template: `<div storySelectWithTree></div>`,
  }),
};

export const WithFlip: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      options: Array.from({ length: 6 }, (_, i) => ({
        id: String(i + 1),
        name: `item${i + 1}`,
      })),
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 8px; justify-content: flex-end; min-height: calc(100vh - 48px); max-width: 300px;">
        <p mznTypography variant="body">flip = true：靠近視窗底部，開啟時自動向上翻轉</p>
        <div mznSelect
          [flip]="true"
          [fullWidth]="true"
          [options]="options"
          placeholder="請選擇"
        ></div>
      </div>
    `,
  }),
};
