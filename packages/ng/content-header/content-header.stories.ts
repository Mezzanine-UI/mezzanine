import { Meta, StoryObj, moduleMetadata } from '@storybook/angular';
import { MznContentHeader } from './content-header.component';
import { MznContentHeaderResponsive } from './content-header-responsive.component';
import { DropdownOption } from '@mezzanine-ui/core/dropdown';
import { MznDropdown } from '../dropdown/dropdown.component';
import { MznButton } from '../button/button.directive';
import { MznButtonGroup } from '../button/button-group.component';
import { MznIcon } from '../icon/icon.component';
import { MznInput } from '../input/input.component';
import { MznToggle } from '../toggle/toggle.component';
import { MznTypography } from '../typography/typography.directive';
import {
  ChevronLeftIcon,
  DotHorizontalIcon,
  MenuIcon,
  PlusIcon,
} from '@mezzanine-ui/icons';

export default {
  title: 'Navigation/ContentHeader',
  decorators: [
    moduleMetadata({
      imports: [
        MznContentHeader,
        MznContentHeaderResponsive,
        MznButton,
        MznButtonGroup,
        MznDropdown,
        MznIcon,
        MznInput,
        MznToggle,
        MznTypography,
      ],
    }),
  ],
} satisfies Meta;

type Story = StoryObj;

export const MainSize: Story = {
  render: () => ({
    props: {
      ChevronLeftIcon,
      DotHorizontalIcon,
      MenuIcon,
      PlusIcon,
      mainOptions1: [
        { id: '1', name: '編輯記錄' },
        { id: '2', name: '查看訂單' },
      ] satisfies DropdownOption[],
      mainOptions2: [
        { id: '1', name: '重新整理' },
        { id: '2', name: '批次移除', validate: 'danger' },
      ] satisfies DropdownOption[],
      mainOptions3: [
        { id: '1', name: '重新整理' },
        { id: '2', name: '批次移除' },
      ] satisfies DropdownOption[],
      mainOptions4: [
        { id: '1', name: '匯出報表' },
        { id: '2', name: '列印清單' },
      ] satisfies DropdownOption[],
      onBackClick: (): void => {
        alert('返回商品列表');
      },
      open: {
        mainMore1: false,
        mainMore2: false,
        mainMore3: false,
        mainMore4: false,
      },
    },
    template: `
      <div style="display: grid; gap: 24px; max-width: 1280px;">
        <h3 mznTypography variant="h3">Main Size</h3>

        <header mznContentHeader
          title="商品詳細資料"
          description="檢視並編輯商品的基本資訊、價格與庫存設定"
          size="main"
        >
          <a contentHeaderBackButton href="/?path=/story/navigation-contentheader--default&clickBack=main" title="back">
            <span mznButton variant="base-tertiary" size="sub" iconType="icon-only" aria-label="Back"><i mznIcon [icon]="ChevronLeftIcon" [size]="16"></i></span>
          </a>
          <div mznInput contentHeaderFilter variant="search" placeholder="搜尋商品名稱或 SKU..."></div>
          <div mznButtonGroup contentHeaderActions>
            <button mznButton variant="destructive-secondary">刪除</button>
            <button mznButton variant="base-secondary">儲存草稿</button>
            <button mznButton>發布商品</button>
          </div>
          <div contentHeaderUtilities style="display: contents">
            <button mznButton variant="base-secondary" iconType="icon-only"><i mznIcon [icon]="PlusIcon" [size]="16"></i></button>
            <div mznDropdown [anchor]="mainMore1" [open]="open.mainMore1" [options]="mainOptions1" placement="bottom-end" (close)="open.mainMore1 = false" (select)="open.mainMore1 = false" (visibilityChange)="open.mainMore1 = $event">
              <button #mainMore1 mznButton variant="base-secondary" iconType="icon-only" (click)="open.mainMore1 = !open.mainMore1"><i mznIcon [icon]="DotHorizontalIcon" [size]="16"></i></button>
            </div>
          </div>
        </header>

        <header mznContentHeader title="料號管理" size="main">
          <a contentHeaderBackButton href="/?path=/story/navigation-contentheader--default&clickBack=main" title="back">
            <span mznButton variant="base-tertiary" size="sub" iconType="icon-only" aria-label="Back"><i mznIcon [icon]="ChevronLeftIcon" [size]="16"></i></span>
          </a>
          <div mznInput contentHeaderFilter variant="search" placeholder="請輸入料號或產品名稱..."></div>
          <div mznButtonGroup contentHeaderActions>
            <button mznButton>查詢料號</button>
          </div>
          <div contentHeaderUtilities style="display: contents">
            <button mznButton variant="base-secondary" iconType="icon-only"><i mznIcon [icon]="PlusIcon" [size]="16"></i></button>
            <div mznDropdown [anchor]="mainMore2" [open]="open.mainMore2" [options]="mainOptions2" placement="bottom-end" (close)="open.mainMore2 = false" (select)="open.mainMore2 = false" (visibilityChange)="open.mainMore2 = $event">
              <button #mainMore2 mznButton variant="base-secondary" iconType="icon-only" (click)="open.mainMore2 = !open.mainMore2"><i mznIcon [icon]="DotHorizontalIcon" [size]="16"></i></button>
            </div>
          </div>
        </header>

        <header mznContentHeader title="料號管理" description="響應式" size="main">
          <a contentHeaderBackButton href="/?path=/story/navigation-contentheader--default&clickBack=main" title="back">
            <span mznButton variant="base-tertiary" size="sub" iconType="icon-only" aria-label="Back"><i mznIcon [icon]="ChevronLeftIcon" [size]="16"></i></span>
          </a>
          <div mznInput contentHeaderFilter variant="search" placeholder="請輸入料號或產品名稱..."></div>
          <div mznButtonGroup contentHeaderActions>
            <div mznContentHeaderResponsive breakpoint="above1080px">
              <button mznButton variant="destructive-secondary">批次刪除</button>
            </div>
            <button mznButton>查詢料號</button>
          </div>
          <div contentHeaderUtilities style="display: contents">
            <div mznContentHeaderResponsive breakpoint="above680px">
              <button mznButton variant="base-secondary" iconType="icon-only"><i mznIcon [icon]="PlusIcon" [size]="16"></i></button>
            </div>
            <div mznDropdown [anchor]="mainMore3" [open]="open.mainMore3" [options]="mainOptions3" placement="bottom-end" (close)="open.mainMore3 = false" (select)="open.mainMore3 = false" (visibilityChange)="open.mainMore3 = $event">
              <button #mainMore3 mznButton variant="base-secondary" iconType="icon-only" (click)="open.mainMore3 = !open.mainMore3"><i mznIcon [icon]="DotHorizontalIcon" [size]="16"></i></button>
            </div>
          </div>
        </header>

        <header mznContentHeader
          title="商品庫存總覽"
          description="管理所有商品的上架狀態與庫存數量"
          size="main"
          [showBackButton]="true"
          (backClick)="onBackClick()"
        >
          <div mznInput contentHeaderFilter variant="search" placeholder="搜尋商品名稱..."></div>
          <div mznButtonGroup contentHeaderActions>
            <button mznButton variant="destructive-secondary">批次刪除</button>
            <button mznButton>新增商品</button>
          </div>
          <div contentHeaderUtilities style="display: contents">
            <button mznButton variant="base-secondary" iconType="icon-only"><i mznIcon [icon]="PlusIcon" [size]="16"></i></button>
            <button mznButton variant="base-secondary" iconType="icon-only"><i mznIcon [icon]="MenuIcon" [size]="16"></i></button>
            <div mznDropdown [anchor]="mainMore4" [open]="open.mainMore4" [options]="mainOptions4" placement="bottom-end" (close)="open.mainMore4 = false" (select)="open.mainMore4 = false" (visibilityChange)="open.mainMore4 = $event">
              <button #mainMore4 mznButton variant="base-secondary" iconType="icon-only" (click)="open.mainMore4 = !open.mainMore4"><i mznIcon [icon]="DotHorizontalIcon" [size]="16"></i></button>
            </div>
          </div>
        </header>
      </div>
    `,
  }),
};

export const SubSize: Story = {
  render: () => ({
    props: {
      DotHorizontalIcon,
      PlusIcon,
      open: { subMore1: false, subMore2: false, subMore3: false },
      subOptions1: [
        { id: '1', name: '版本歷史' },
        { id: '2', name: '下架文章' },
      ] satisfies DropdownOption[],
      subOptions2: [
        { id: '1', name: '全部標為完成' },
        { id: '2', name: '清除已完成' },
      ] satisfies DropdownOption[],
    },
    template: `
      <div style="display: grid; gap: 24px; max-width: 720px;">
        <h3 mznTypography variant="h3">Sub Size</h3>

        <header mznContentHeader title="文章編輯" size="sub">
          <div mznToggle contentHeaderFilter label="預覽模式" size="sub"></div>
          <div mznButtonGroup contentHeaderActions size="sub">
            <button mznButton variant="destructive-secondary">刪除文章</button>
            <button mznButton variant="base-secondary">儲存草稿</button>
            <button mznButton>發布文章</button>
          </div>
          <div contentHeaderUtilities style="display: contents">
            <div mznDropdown [anchor]="subMore1" [open]="open.subMore1" [options]="subOptions1" placement="bottom-end" (close)="open.subMore1 = false" (select)="open.subMore1 = false" (visibilityChange)="open.subMore1 = $event">
              <button #subMore1 mznButton variant="base-secondary" size="sub" iconType="icon-only" (click)="open.subMore1 = !open.subMore1"><i mznIcon [icon]="DotHorizontalIcon" [size]="16"></i></button>
            </div>
          </div>
        </header>

        <header mznContentHeader
          title="待辦事項清單"
          description="最後更新的資料會顯示在最上方"
          size="sub"
        >
          <div mznInput contentHeaderFilter variant="search" size="sub" placeholder="搜尋待辦事項..."></div>
          <div mznButtonGroup contentHeaderActions size="sub">
            <button mznButton>篩選查詢</button>
          </div>
          <div contentHeaderUtilities style="display: contents">
            <button mznButton variant="base-secondary" size="sub" iconType="icon-only"><i mznIcon [icon]="PlusIcon" [size]="16"></i></button>
            <div mznDropdown [anchor]="subMore2" [open]="open.subMore2" [options]="subOptions2" placement="bottom-end" (close)="open.subMore2 = false" (select)="open.subMore2 = false" (visibilityChange)="open.subMore2 = $event">
              <button #subMore2 mznButton variant="base-secondary" size="sub" iconType="icon-only" (click)="open.subMore2 = !open.subMore2"><i mznIcon [icon]="DotHorizontalIcon" [size]="16"></i></button>
            </div>
          </div>
        </header>

        <header mznContentHeader
          title="待辦事項清單"
          description="最後更新的資料會顯示在最上方"
          size="sub"
        >
          <div mznContentHeaderResponsive contentHeaderFilter breakpoint="above1080px" style="display: contents">
            <div mznInput variant="search" size="sub" placeholder="搜尋待辦事項..."></div>
          </div>
          <div mznButtonGroup contentHeaderActions size="sub">
            <button mznButton>篩選查詢</button>
          </div>
          <div contentHeaderUtilities style="display: contents">
            <button mznButton variant="base-secondary" size="sub" iconType="icon-only"><i mznIcon [icon]="PlusIcon" [size]="16"></i></button>
            <div mznDropdown [anchor]="subMore3" [open]="open.subMore3" [options]="subOptions2" placement="bottom-end" (close)="open.subMore3 = false" (select)="open.subMore3 = false" (visibilityChange)="open.subMore3 = $event">
              <button #subMore3 mznButton variant="base-secondary" size="sub" iconType="icon-only" (click)="open.subMore3 = !open.subMore3"><i mznIcon [icon]="DotHorizontalIcon" [size]="16"></i></button>
            </div>
          </div>
        </header>
      </div>
    `,
  }),
};
