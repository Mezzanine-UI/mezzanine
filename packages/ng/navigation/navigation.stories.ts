import { Component, input, signal } from '@angular/core';
import { Meta, StoryObj, moduleMetadata } from '@storybook/angular';
import {
  CalendarIcon,
  DownloadIcon,
  FileIcon,
  FolderIcon,
  HomeIcon,
  ListIcon,
  NotificationIcon,
  QuestionOutlineIcon,
  SystemIcon,
  UploadIcon,
  UserIcon,
} from '@mezzanine-ui/icons';
import { MznBadge } from '@mezzanine-ui/ng/badge';
import { MznNavigation } from './navigation.component';
import { MznNavigationOption } from './navigation-option.component';
import { MznNavigationHeader } from './navigation-header.component';
import { MznNavigationFooter } from './navigation-footer.component';
import { MznNavigationIconButton } from './navigation-icon-button.component';
import { MznNavigationOptionCategory } from './navigation-option-category.component';
import { MznNavigationUserMenu } from './navigation-user-menu.component';

const userMenuOptions = [
  { id: 'member', name: '帳號設定' },
  { id: 'logout', name: '登出' },
];

export default {
  title: 'Navigation/Navigation',
  decorators: [
    moduleMetadata({
      imports: [
        MznNavigation,
        MznNavigationOption,
        MznNavigationHeader,
        MznNavigationFooter,
        MznNavigationIconButton,
        MznNavigationOptionCategory,
        MznNavigationUserMenu,
        MznBadge,
      ],
    }),
  ],
} satisfies Meta;

type Story = StoryObj;

export const Basic: Story = {
  parameters: { controls: { disable: true } },
  argTypes: {
    activatedPath: {
      control: false,
      description:
        '目前啟用的選項路徑(由選項標題組成的陣列)。未提供時使用內部狀態,提供後進入 controlled mode。',
      table: { type: { summary: 'readonly string[]' } },
    },
    collapsed: {
      control: 'boolean',
      description:
        '是否收合側邊欄。未提供時使用內部狀態,提供後進入 controlled mode。',
      table: { type: { summary: 'boolean' } },
    },
    collapsedPlacement: {
      control: 'select',
      options: ['right', 'left', 'top', 'bottom'],
      description: '收合時子選單 popper 的展開方向。',
      table: {
        type: { summary: "'right' | 'left' | 'top' | 'bottom'" },
        defaultValue: { summary: "'right'" },
      },
    },
    exactActivatedMatch: {
      control: 'boolean',
      description:
        '啟用路徑比對是否需要完全相符。預設為前綴比對(父層 active 時子層也會高亮)。',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    filter: {
      control: 'boolean',
      description: '是否在側邊欄頂端顯示搜尋輸入框以過濾選項。',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    items: {
      control: false,
      description:
        '資料驅動 API。接受 `NavigationItemConfig[]`,支援 `navigation-option-category` 分類群組與巢狀子選項。與 content projection 宣告式寫法二擇一。',
      table: { type: { summary: 'readonly NavigationItemConfig[]' } },
    },
    collapseChange: {
      control: false,
      description: '當收合狀態由使用者點擊切換時發出的事件。',
      table: { type: { summary: 'EventEmitter<boolean>' } },
    },
    optionClick: {
      control: false,
      description: '點擊選項時發出的事件,payload 為由根到葉的標題路徑陣列。',
      table: { type: { summary: 'EventEmitter<readonly string[]>' } },
    },
  },
  render: () => ({
    props: {
      HomeIcon,
      FileIcon,
      ListIcon,
      UserIcon,
      FolderIcon,
      QuestionOutlineIcon,
      NotificationIcon,
      items: Array.from({ length: 5 }, (_, i) => i + 1),
      activatedPath: signal<readonly string[]>(['首頁']),
      userMenuOptions,
    },
    template: `
      <div style="height: calc(100vh - 32px); display: grid;">
        <nav
          mznNavigation
          [activatedPath]="activatedPath()"
          (optionClick)="activatedPath.set($event)"
        >
          <header mznNavigationHeader title="Mezzanine">
            <span aria-label="logo" style="background-color: #5D74E9; border-radius: 4px; height: 28px; width: 28px; display: block;"></span>
          </header>
          <li mznNavigationOption title="首頁" [icon]="HomeIcon"></li>
          <li mznNavigationOption title="數據分析" [icon]="FileIcon" [hasChildren]="true">
            <ng-container>
              <li mznNavigationOption title="流量報表"></li>
              <li mznNavigationOption title="轉換率分析"></li>
            </ng-container>
          </li>
          <li mznNavigationOption title="訂單管理" [icon]="ListIcon" [hasChildren]="true">
            <div navBadge mznBadge variant="count-brand" [count]="5"></div>
            <ng-container>
              <li mznNavigationOption title="待處理訂單"></li>
              <li mznNavigationOption title="已完成訂單"></li>
            </ng-container>
          </li>
          <!-- Leaf item with only a badge: renders an anchor leaf with a
               right-aligned badge and no chevron (no expandable group). -->
          <li mznNavigationOption title="通知中心" href="/notifications" [icon]="NotificationIcon">
            <div navBadge mznBadge variant="count-alert" [count]="8"></div>
          </li>
          <li mznNavigationOption title="會員管理" [icon]="UserIcon"></li>
          @for (i of items; track i) {
            <li mznNavigationOption [title]="'專案 ' + i" [icon]="FolderIcon" [hasChildren]="true">
              <ng-container>
                <li mznNavigationOption [title]="'專案設定 ' + i"></li>
                <li mznNavigationOption [title]="'成員管理 ' + i"></li>
              </ng-container>
            </li>
          }
          <footer mznNavigationFooter>
            <div mznNavigationUserMenu
              imgSrc="https://i.pravatar.cc/150?u=admin"
              [options]="userMenuOptions"
            >王小明</div>
            <button icons mznNavigationIconButton aria-label="說明" [icon]="QuestionOutlineIcon"></button>
            <div icons mznBadge variant="dot-error">
              <button mznNavigationIconButton aria-label="通知" [icon]="NotificationIcon"></button>
            </div>
          </footer>
        </nav>
      </div>
    `,
  }),
};

export const LeafWithBadge: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      FileIcon,
      ListIcon,
      NotificationIcon,
      activatedPath: signal<readonly string[]>(['通知中心']),
    },
    template: `
      <div style="height: calc(100vh - 32px); display: grid;">
        <nav
          mznNavigation
          [activatedPath]="activatedPath()"
          (optionClick)="activatedPath.set($event)"
        >
          <header mznNavigationHeader title="Mezzanine">
            <span aria-label="logo" style="background-color: #5D74E9; border-radius: 4px; height: 28px; width: 28px; display: block;"></span>
          </header>
          <!-- Leaf with a badge → anchor row, right-aligned badge, no chevron. -->
          <li mznNavigationOption title="通知中心" href="/notifications" [icon]="NotificationIcon">
            <div navBadge mznBadge variant="count-alert" [count]="8"></div>
          </li>
          <li mznNavigationOption title="訂單管理" href="/orders" [icon]="ListIcon">
            <div navBadge mznBadge variant="count-brand" [count]="5"></div>
          </li>
          <!-- Group with a badge → keeps chevron + collapsible sub-options. -->
          <li mznNavigationOption title="數據分析" [icon]="FileIcon" [hasChildren]="true">
            <div navBadge mznBadge variant="count-brand" [count]="2"></div>
            <ng-container>
              <li mznNavigationOption title="流量報表"></li>
              <li mznNavigationOption title="轉換率分析"></li>
            </ng-container>
          </li>
        </nav>
      </div>
    `,
  }),
};

@Component({
  selector: 'a[storyMyComponent]',
  standalone: true,
  template: '<ng-content />',
  host: {
    'data-message': 'MyComponent',
    '[attr.href]': 'href()',
  },
})
class MyComponent {
  readonly href = input<string>();
}

@Component({
  selector: 'story-custom-anchor',
  standalone: true,
  imports: [
    MznNavigation,
    MznNavigationOption,
    MznNavigationHeader,
    MznNavigationFooter,
    MznNavigationIconButton,
    MznNavigationUserMenu,
    MznBadge,
  ],
  template: `
    <div style="height: calc(100vh - 32px); display: grid;">
      <nav
        mznNavigation
        [activatedPath]="activatedPath()"
        [optionsAnchorComponent]="MyComponent"
        (optionClick)="activatedPath.set($event)"
      >
        <header mznNavigationHeader title="Mezzanine">
          <span
            aria-label="logo"
            style="background-color: #5D74E9; border-radius: 4px; height: 28px; width: 28px; display: block;"
          ></span>
        </header>
        <li
          mznNavigationOption
          title="首頁"
          [icon]="HomeIcon"
          href="http://localhost:6006/?path=/story/navigation-navigation--basic"
        ></li>
        <li
          mznNavigationOption
          title="數據分析"
          [icon]="FileIcon"
          [hasChildren]="true"
          [defaultOpen]="true"
        >
          <ng-container>
            <li
              mznNavigationOption
              title="流量報表"
              href="http://localhost:6006/?path=/story/navigation-navigation--custom-anchor-component#report1"
            ></li>
            <li
              mznNavigationOption
              title="轉換率分析"
              href="http://localhost:6006/?path=/story/navigation-navigation--custom-anchor-component#report2"
            ></li>
          </ng-container>
        </li>
        <li
          mznNavigationOption
          title="訂單管理"
          [icon]="ListIcon"
          [hasChildren]="true"
        >
          <div navBadge mznBadge variant="count-brand" [count]="5"></div>
          <ng-container>
            <li mznNavigationOption title="待處理訂單"></li>
            <li mznNavigationOption title="已完成訂單"></li>
          </ng-container>
        </li>
        <li mznNavigationOption title="會員管理" [icon]="UserIcon"></li>
        @for (i of items; track i) {
          <li
            mznNavigationOption
            [title]="'專案 ' + i"
            [icon]="FolderIcon"
            [hasChildren]="true"
          >
            <ng-container>
              <li mznNavigationOption [title]="'專案設定 ' + i"></li>
              <li mznNavigationOption [title]="'成員管理 ' + i"></li>
            </ng-container>
          </li>
        }
        <footer mznNavigationFooter>
          <div
            mznNavigationUserMenu
            imgSrc="https://i.pravatar.cc/150?u=admin"
            [options]="userMenuOptions"
            >王小明</div
          >
          <button
            icons
            mznNavigationIconButton
            aria-label="說明"
            [icon]="QuestionOutlineIcon"
          ></button>
          <div icons mznBadge variant="dot-error">
            <button
              mznNavigationIconButton
              aria-label="通知"
              [icon]="NotificationIcon"
            ></button>
          </div>
        </footer>
      </nav>
    </div>
  `,
})
class CustomAnchorStoryComponent {
  readonly MyComponent = MyComponent;
  readonly HomeIcon = HomeIcon;
  readonly FileIcon = FileIcon;
  readonly ListIcon = ListIcon;
  readonly UserIcon = UserIcon;
  readonly FolderIcon = FolderIcon;
  readonly QuestionOutlineIcon = QuestionOutlineIcon;
  readonly NotificationIcon = NotificationIcon;
  readonly items = Array.from({ length: 5 }, (_, i) => i + 1);
  readonly userMenuOptions = userMenuOptions;
  readonly activatedPath = signal<readonly string[]>(['數據分析', '流量報表']);
}

export const CustomAnchorComponent: Story = {
  parameters: { controls: { disable: true } },
  decorators: [moduleMetadata({ imports: [CustomAnchorStoryComponent] })],
  render: () => ({
    template: `<story-custom-anchor />`,
  }),
};

export const Overflow: Story = {
  parameters: {
    controls: { disable: true },
    layout: 'fullscreen',
  },
  render: () => ({
    template: `
      <div style="height: calc(100vh - 32px); display: grid;">
        <nav mznNavigation>
          <header mznNavigationHeader title="Mezzanine">
            <span aria-label="logo" style="background-color: #5D74E9; border-radius: 4px; height: 28px; width: 28px; display: block;"></span>
          </header>
          <li mznNavigationOption title="首頁首頁首頁首頁首頁首頁首頁首頁首頁首頁首頁首頁首頁首頁首頁首頁首頁首頁首頁首頁" [icon]="HomeIcon"></li>
          <li mznNavigationOption title="數據分析" [icon]="FileIcon" [hasChildren]="true">
            <ng-container>
              <li mznNavigationOption title="流量報表流量報表流量報表流量報表流量報表流量報表流量報表流量報表流量報表流量報表流量報表流量報表流量報表流量報表流量報表流量報表流量報表流量報表流量報表"></li>
              <li mznNavigationOption title="轉換率分析轉換率分析轉換率分析轉換率分析轉換率分析轉換率分析轉換率分析轉換率分析轉換率分析轉換率分析轉換率分析轉換率分析轉換率分析轉換率分析"></li>
            </ng-container>
          </li>
          @for (i of items; track i) {
            <li mznNavigationOption [title]="'專案 ' + i" [icon]="FolderIcon" [hasChildren]="true">
              <ng-container>
                <li mznNavigationOption [title]="'專案設定 ' + i"></li>
                <li mznNavigationOption [title]="'成員管理 ' + i"></li>
              </ng-container>
            </li>
          }
          <footer mznNavigationFooter>
            <div mznNavigationUserMenu
              imgSrc="https://i.pravatar.cc/150?u=admin"
              [options]="userMenuOptions"
            >Very long username Very long username Very long username</div>
            <button icons mznNavigationIconButton aria-label="說明" [icon]="QuestionOutlineIcon"></button>
            <div icons mznBadge variant="dot-error">
              <button mznNavigationIconButton aria-label="通知" [icon]="NotificationIcon"></button>
            </div>
          </footer>
        </nav>
      </div>
    `,
    props: {
      items: Array.from({ length: 20 }, (_, i) => i + 1),
      HomeIcon,
      FileIcon,
      FolderIcon,
      QuestionOutlineIcon,
      NotificationIcon,
      userMenuOptions,
    },
  }),
};

@Component({
  selector: 'story-navigation-all',
  standalone: true,
  imports: [
    MznNavigation,
    MznNavigationOption,
    MznNavigationHeader,
    MznNavigationFooter,
    MznNavigationIconButton,
    MznNavigationOptionCategory,
    MznNavigationUserMenu,
    MznBadge,
  ],
  template: `
    <div style="display: flex; gap: 48px; height: calc(100vh - 32px);">
      <!-- Nav 1: filter + hasIcon + hasLogo -->
      <nav
        mznNavigation
        [filter]="true"
        [activatedPath]="activatedPath()"
        (optionClick)="activatedPath.set($event)"
      >
        <header
          mznNavigationHeader
          title="企業管理平台"
          (brandClick)="onBrandClick()"
        >
          <span
            aria-label="logo"
            style="background-color: #5D74E9; border-radius: 4px; height: 28px; width: 28px; display: block;"
          ></span>
        </header>
        <li mznNavigationOptionCategory title="主要功能">
          <ng-container>
            <li mznNavigationOption title="儀表板" [icon]="HomeIcon"></li>
            <li
              mznNavigationOption
              title="數據分析"
              [icon]="FileIcon"
              [hasChildren]="true"
            >
              <ng-container>
                <li
                  mznNavigationOption
                  title="銷售報表"
                  href="/iframe.html"
                ></li>
                <li mznNavigationOption title="流量分析"></li>
                <li mznNavigationOption title="用戶行為"></li>
              </ng-container>
            </li>
            <li
              mznNavigationOption
              title="訂單管理"
              [icon]="ListIcon"
              [hasChildren]="true"
            >
              <ng-container>
                <li mznNavigationOption title="全部訂單"></li>
                <li mznNavigationOption title="待出貨"></li>
                <li mznNavigationOption title="退換貨處理"></li>
              </ng-container>
            </li>
          </ng-container>
        </li>
        <li mznNavigationOptionCategory title="內容管理">
          <ng-container>
            <li
              mznNavigationOption
              title="文章管理"
              [icon]="FileIcon"
              [hasChildren]="true"
            >
              <ng-container>
                <li mznNavigationOption title="文章列表" [hasChildren]="true">
                  <ng-container>
                    <li mznNavigationOption title="已發布"></li>
                    <li mznNavigationOption title="草稿"></li>
                  </ng-container>
                </li>
                <li mznNavigationOption title="分類設定"></li>
              </ng-container>
            </li>
            <li
              mznNavigationOption
              title="媒體庫"
              [icon]="FolderIcon"
              [hasChildren]="true"
            >
              <ng-container>
                <li mznNavigationOption title="圖片"></li>
                <li mznNavigationOption title="影片"></li>
                <li mznNavigationOption title="文件"></li>
              </ng-container>
            </li>
          </ng-container>
        </li>
        <li mznNavigationOptionCategory title="系統設定">
          <ng-container>
            <li
              mznNavigationOption
              title="用戶管理"
              [icon]="UserIcon"
              [hasChildren]="true"
            >
              <ng-container>
                <li mznNavigationOption title="用戶列表" [hasChildren]="true">
                  <ng-container>
                    <li mznNavigationOption title="活躍用戶"></li>
                    <li mznNavigationOption title="停用帳號"></li>
                  </ng-container>
                </li>
                <li mznNavigationOption title="角色權限"></li>
              </ng-container>
            </li>
            <li
              mznNavigationOption
              title="排程任務"
              [icon]="CalendarIcon"
              [hasChildren]="true"
            >
              <ng-container>
                <li mznNavigationOption title="定時任務" [hasChildren]="true">
                  <ng-container>
                    <li mznNavigationOption title="資料備份"></li>
                    <li mznNavigationOption title="報表寄送"></li>
                  </ng-container>
                </li>
                <li mznNavigationOption title="執行紀錄"></li>
              </ng-container>
            </li>
            <li
              mznNavigationOption
              title="系統設定"
              [icon]="SystemIcon"
              [hasChildren]="true"
            >
              <ng-container>
                <li mznNavigationOption title="基本設定" [hasChildren]="true">
                  <ng-container>
                    <li mznNavigationOption title="網站資訊"></li>
                    <li mznNavigationOption title="SEO 設定"></li>
                  </ng-container>
                </li>
                <li mznNavigationOption title="安全性設定"></li>
              </ng-container>
            </li>
            <li
              mznNavigationOption
              title="下載中心"
              href="#download-center"
              [icon]="DownloadIcon"
            ></li>
            <li
              mznNavigationOption
              title="匯入資料"
              [icon]="UploadIcon"
              (triggerClick)="onImportClick($event)"
            ></li>
          </ng-container>
        </li>
        <footer mznNavigationFooter>
          <div
            mznNavigationUserMenu
            imgSrc="https://i.pravatar.cc/150?u=manager"
            [options]="userMenuOptions"
            (optionSelected)="onUserMenuSelect($event)"
            >李經理</div
          >
          <button
            icons
            mznNavigationIconButton
            aria-label="說明"
            [icon]="QuestionOutlineIcon"
          ></button>
          <div icons mznBadge variant="dot-error">
            <button
              mznNavigationIconButton
              aria-label="通知"
              [icon]="NotificationIcon"
            ></button>
          </div>
        </footer>
      </nav>

      <!-- Nav 2: filter + hasIcon + no logo -->
      <nav
        mznNavigation
        [filter]="true"
        [activatedPath]="activatedPath()"
        (optionClick)="activatedPath.set($event)"
      >
        <header
          mznNavigationHeader
          title="企業管理平台"
          (brandClick)="onBrandClick()"
        ></header>
        <li mznNavigationOptionCategory title="主要功能">
          <ng-container>
            <li mznNavigationOption title="儀表板" [icon]="HomeIcon"></li>
            <li
              mznNavigationOption
              title="數據分析"
              [icon]="FileIcon"
              [hasChildren]="true"
            >
              <ng-container>
                <li
                  mznNavigationOption
                  title="銷售報表"
                  href="/iframe.html"
                ></li>
                <li mznNavigationOption title="流量分析"></li>
                <li mznNavigationOption title="用戶行為"></li>
              </ng-container>
            </li>
            <li
              mznNavigationOption
              title="訂單管理"
              [icon]="ListIcon"
              [hasChildren]="true"
            >
              <ng-container>
                <li mznNavigationOption title="全部訂單"></li>
                <li mznNavigationOption title="待出貨"></li>
                <li mznNavigationOption title="退換貨處理"></li>
              </ng-container>
            </li>
          </ng-container>
        </li>
        <li mznNavigationOptionCategory title="內容管理">
          <ng-container>
            <li
              mznNavigationOption
              title="文章管理"
              [icon]="FileIcon"
              [hasChildren]="true"
            >
              <ng-container>
                <li mznNavigationOption title="文章列表" [hasChildren]="true">
                  <ng-container>
                    <li mznNavigationOption title="已發布"></li>
                    <li mznNavigationOption title="草稿"></li>
                  </ng-container>
                </li>
                <li mznNavigationOption title="分類設定"></li>
              </ng-container>
            </li>
            <li
              mznNavigationOption
              title="媒體庫"
              [icon]="FolderIcon"
              [hasChildren]="true"
            >
              <ng-container>
                <li mznNavigationOption title="圖片"></li>
                <li mznNavigationOption title="影片"></li>
                <li mznNavigationOption title="文件"></li>
              </ng-container>
            </li>
          </ng-container>
        </li>
        <li mznNavigationOptionCategory title="系統設定">
          <ng-container>
            <li
              mznNavigationOption
              title="用戶管理"
              [icon]="UserIcon"
              [hasChildren]="true"
            >
              <ng-container>
                <li mznNavigationOption title="用戶列表" [hasChildren]="true">
                  <ng-container>
                    <li mznNavigationOption title="活躍用戶"></li>
                    <li mznNavigationOption title="停用帳號"></li>
                  </ng-container>
                </li>
                <li mznNavigationOption title="角色權限"></li>
              </ng-container>
            </li>
            <li
              mznNavigationOption
              title="排程任務"
              [icon]="CalendarIcon"
              [hasChildren]="true"
            >
              <ng-container>
                <li mznNavigationOption title="定時任務" [hasChildren]="true">
                  <ng-container>
                    <li mznNavigationOption title="資料備份"></li>
                    <li mznNavigationOption title="報表寄送"></li>
                  </ng-container>
                </li>
                <li mznNavigationOption title="執行紀錄"></li>
              </ng-container>
            </li>
            <li
              mznNavigationOption
              title="系統設定"
              [icon]="SystemIcon"
              [hasChildren]="true"
            >
              <ng-container>
                <li mznNavigationOption title="基本設定" [hasChildren]="true">
                  <ng-container>
                    <li mznNavigationOption title="網站資訊"></li>
                    <li mznNavigationOption title="SEO 設定"></li>
                  </ng-container>
                </li>
                <li mznNavigationOption title="安全性設定"></li>
              </ng-container>
            </li>
            <li
              mznNavigationOption
              title="下載中心"
              href="#download-center"
              [icon]="DownloadIcon"
            ></li>
            <li
              mznNavigationOption
              title="匯入資料"
              [icon]="UploadIcon"
              (triggerClick)="onImportClick($event)"
            ></li>
          </ng-container>
        </li>
        <footer mznNavigationFooter>
          <div
            mznNavigationUserMenu
            imgSrc="https://i.pravatar.cc/150?u=manager"
            [options]="userMenuOptions"
            (optionSelected)="onUserMenuSelect($event)"
            >李經理</div
          >
          <button
            icons
            mznNavigationIconButton
            aria-label="說明"
            [icon]="QuestionOutlineIcon"
          ></button>
          <div icons mznBadge variant="dot-error">
            <button
              mznNavigationIconButton
              aria-label="通知"
              [icon]="NotificationIcon"
            ></button>
          </div>
        </footer>
      </nav>

      <!-- Nav 3: collapsed + no icons + hasLogo -->
      <nav
        mznNavigation
        [collapsed]="collapsed()"
        [activatedPath]="activatedPath()"
        (collapseChange)="collapsed.set($event)"
        (optionClick)="activatedPath.set($event)"
      >
        <header
          mznNavigationHeader
          title="企業管理平台"
          (brandClick)="onBrandClick()"
        >
          <span
            aria-label="logo"
            style="background-color: #5D74E9; border-radius: 4px; height: 28px; width: 28px; display: block;"
          ></span>
        </header>
        <li mznNavigationOptionCategory title="主要功能">
          <ng-container>
            <li mznNavigationOption title="儀表板"></li>
            <li mznNavigationOption title="數據分析" [hasChildren]="true">
              <ng-container>
                <li
                  mznNavigationOption
                  title="銷售報表"
                  href="/iframe.html"
                ></li>
                <li mznNavigationOption title="流量分析"></li>
                <li mznNavigationOption title="用戶行為"></li>
              </ng-container>
            </li>
            <li mznNavigationOption title="訂單管理" [hasChildren]="true">
              <ng-container>
                <li mznNavigationOption title="全部訂單"></li>
                <li mznNavigationOption title="待出貨"></li>
                <li mznNavigationOption title="退換貨處理"></li>
              </ng-container>
            </li>
          </ng-container>
        </li>
        <li mznNavigationOptionCategory title="內容管理">
          <ng-container>
            <li mznNavigationOption title="文章管理" [hasChildren]="true">
              <ng-container>
                <li mznNavigationOption title="文章列表" [hasChildren]="true">
                  <ng-container>
                    <li mznNavigationOption title="已發布"></li>
                    <li mznNavigationOption title="草稿"></li>
                  </ng-container>
                </li>
                <li mznNavigationOption title="分類設定"></li>
              </ng-container>
            </li>
            <li mznNavigationOption title="媒體庫" [hasChildren]="true">
              <ng-container>
                <li mznNavigationOption title="圖片"></li>
                <li mznNavigationOption title="影片"></li>
                <li mznNavigationOption title="文件"></li>
              </ng-container>
            </li>
          </ng-container>
        </li>
        <li mznNavigationOptionCategory title="系統設定">
          <ng-container>
            <li mznNavigationOption title="用戶管理" [hasChildren]="true">
              <ng-container>
                <li mznNavigationOption title="用戶列表" [hasChildren]="true">
                  <ng-container>
                    <li mznNavigationOption title="活躍用戶"></li>
                    <li mznNavigationOption title="停用帳號"></li>
                  </ng-container>
                </li>
                <li mznNavigationOption title="角色權限"></li>
              </ng-container>
            </li>
            <li mznNavigationOption title="排程任務" [hasChildren]="true">
              <ng-container>
                <li mznNavigationOption title="定時任務" [hasChildren]="true">
                  <ng-container>
                    <li mznNavigationOption title="資料備份"></li>
                    <li mznNavigationOption title="報表寄送"></li>
                  </ng-container>
                </li>
                <li mznNavigationOption title="執行紀錄"></li>
              </ng-container>
            </li>
            <li mznNavigationOption title="系統設定" [hasChildren]="true">
              <ng-container>
                <li mznNavigationOption title="基本設定" [hasChildren]="true">
                  <ng-container>
                    <li mznNavigationOption title="網站資訊"></li>
                    <li mznNavigationOption title="SEO 設定"></li>
                  </ng-container>
                </li>
                <li mznNavigationOption title="安全性設定"></li>
              </ng-container>
            </li>
            <li
              mznNavigationOption
              title="下載中心"
              href="#download-center"
            ></li>
            <li
              mznNavigationOption
              title="匯入資料"
              (triggerClick)="onImportClick($event)"
            ></li>
          </ng-container>
        </li>
        <footer mznNavigationFooter>
          <div
            mznNavigationUserMenu
            imgSrc="https://i.pravatar.cc/150?u=manager"
            [options]="userMenuOptions"
            (optionSelected)="onUserMenuSelect($event)"
            >李經理</div
          >
          <button
            icons
            mznNavigationIconButton
            aria-label="說明"
            [icon]="QuestionOutlineIcon"
          ></button>
          <div icons mznBadge variant="dot-error">
            <button
              mznNavigationIconButton
              aria-label="通知"
              [icon]="NotificationIcon"
            ></button>
          </div>
        </footer>
      </nav>

      <p style="height: 20px;">{{ activatedPath()?.join(' , ') }}</p>
    </div>
  `,
})
class NavigationAllStoryComponent {
  readonly HomeIcon = HomeIcon;
  readonly FileIcon = FileIcon;
  readonly ListIcon = ListIcon;
  readonly FolderIcon = FolderIcon;
  readonly UserIcon = UserIcon;
  readonly CalendarIcon = CalendarIcon;
  readonly SystemIcon = SystemIcon;
  readonly DownloadIcon = DownloadIcon;
  readonly UploadIcon = UploadIcon;
  readonly QuestionOutlineIcon = QuestionOutlineIcon;
  readonly NotificationIcon = NotificationIcon;
  readonly userMenuOptions = userMenuOptions;

  // React starts with no activated path and lets Navigation activate the
  // option whose href matches the current pathname (`/iframe.html` →
  // 數據分析 › 銷售報表). Start from that same state.
  readonly activatedPath = signal<readonly string[] | undefined>([
    '數據分析',
    '銷售報表',
  ]);
  readonly collapsed = signal(true);

  protected onBrandClick(): void {
    alert('返回首頁');
  }

  protected onImportClick(event: {
    path: readonly string[];
    key: string;
    href?: string;
  }): void {
    alert(`匯入資料:${event.path.join(' > ')},目前項目:${event.key}`);
  }

  protected onUserMenuSelect(option: { id: string; name: string }): void {
    alert(option.name);
  }
}

export const All: Story = {
  parameters: {
    controls: { disable: true },
    layout: 'fullscreen',
  },
  decorators: [moduleMetadata({ imports: [NavigationAllStoryComponent] })],
  render: () => ({
    template: `<story-navigation-all />`,
  }),
};
