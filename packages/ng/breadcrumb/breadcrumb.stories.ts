import { Meta, StoryObj, moduleMetadata } from '@storybook/angular';
import { MznTypography } from '@mezzanine-ui/ng/typography';
import { BreadcrumbItemData, MznBreadcrumb } from './breadcrumb.component';
import { MznBreadcrumbItem } from './breadcrumb-item.component';

export default {
  title: 'Navigation/Breadcrumb',
  component: MznBreadcrumb,
  decorators: [
    moduleMetadata({
      imports: [MznBreadcrumb, MznBreadcrumbItem, MznTypography],
    }),
  ],
} satisfies Meta;

type Story = StoryObj;

const breadcrumbItem: BreadcrumbItemData[] = [
  { id: 'home', name: 'Home', href: '/' },
  { id: 'category', name: 'Category', href: '/Category', target: '_blank' },
  {
    id: 'subcategory',
    name: 'Subcategory',
    href: '/Category/Subcategory',
    target: '_blank',
  },
  { id: 'tab', name: 'Tab', href: '/Category/Subcategory/Tab' },
  { id: 'detail', name: 'Detail', href: '/Category/Subcategory/Tab/Detail' },
  {
    id: 'history',
    name: 'History',
    href: '/Category/Subcategory/Tab/Detail/History',
  },
];

export const Basic: Story = {
  parameters: {
    controls: { disable: true },
  },
  render: () => ({
    props: {
      items3: breadcrumbItem.slice(0, 3),
      items4: breadcrumbItem.slice(0, 4),
      items5: breadcrumbItem.slice(0, 5),
      items6: breadcrumbItem,
      condensed2: breadcrumbItem.slice(0, 2),
      condensed3: breadcrumbItem.slice(0, 3),
      condensed4: breadcrumbItem.slice(0, 4),
    },
    template: `
      <div style="display: grid; gap: 64px; padding-bottom: 160px;">
        <div style="display: grid; gap: 40px;">
          <h2 mznTypography variant="h2">Default</h2>

          <div style="display: grid; gap: 8px;">
            <span mznTypography variant="caption-highlight">3 items</span>
            <nav mznBreadcrumb [items]="items3"></nav>
          </div>
          <div style="display: grid; gap: 8px;">
            <span mznTypography variant="caption-highlight">4 items</span>
            <nav mznBreadcrumb [items]="items4"></nav>
          </div>
          <div style="display: grid; gap: 8px;">
            <span mznTypography variant="caption-highlight">5 items</span>
            <nav mznBreadcrumb [items]="items5"></nav>
          </div>
          <div style="display: grid; gap: 8px;">
            <span mznTypography variant="caption-highlight">6 items</span>
            <nav mznBreadcrumb [items]="items6"></nav>
          </div>
        </div>

        <div style="display: grid; gap: 24px;">
          <h2 mznTypography variant="h2">Condensed Mode</h2>

          <div style="display: grid; gap: 8px;">
            <span mznTypography variant="caption-highlight">2 items</span>
            <nav mznBreadcrumb [condensed]="true" [items]="condensed2"></nav>
          </div>
          <div style="display: grid; gap: 8px;">
            <span mznTypography variant="caption-highlight">3 items</span>
            <nav mznBreadcrumb [condensed]="true" [items]="condensed3"></nav>
          </div>
          <div style="display: grid; gap: 8px;">
            <span mznTypography variant="caption-highlight">4 items</span>
            <nav mznBreadcrumb [condensed]="true" [items]="condensed4"></nav>
          </div>
        </div>
      </div>
    `,
  }),
};

const withDropdownHref = '/?path=/story/navigation-breadcrumb--with-dropdown';

const toOptions = (...names: string[]): { id: string; name: string }[] =>
  names.map((name) => ({ id: name, name }));

export const WithDropdown: Story = {
  parameters: {
    controls: { disable: true },
  },
  render: () => ({
    props: {
      condensedItems: [
        { name: '首頁', href: withDropdownHref },
        {
          name: '建案管理',
          options: toOptions('建案基本資料', '戶型設定', '預約參觀名單'),
        },
        {
          name: '分類管理',
          options: toOptions('分類清單', '新增分類', '分類排序'),
        },
        { name: '文章列表', href: withDropdownHref },
      ] satisfies BreadcrumbItemData[],
      contentItems: [
        { name: '首頁', href: withDropdownHref },
        { name: '內容管理', options: toOptions('建案管理', '分類管理') },
        { name: '建築', href: withDropdownHref },
      ] satisfies BreadcrumbItemData[],
      dropdownItems: [
        { id: 'Home', name: 'Home', href: '/' },
        { id: 'List', name: 'List', href: '/' },
        { id: 'Tab', name: 'Tab', options: toOptions('tab1', 'tab2', 'tab3') },
        {
          name: 'History',
          options: [
            { id: 'history', name: 'History' },
            { id: 'detail', name: 'Detail' },
            { id: 'order', name: 'Order' },
          ],
        },
        { name: '01', options: toOptions('01', '02', '03') },
      ] satisfies BreadcrumbItemData[],
      linkItems: [
        '首頁',
        '內容管理',
        '相關新聞',
        '建案資訊',
        '活動新訊',
        '文章列表',
        '建築',
      ].map((name) => ({ name, href: withDropdownHref })),
      selectItems: [
        { name: 'Home', href: '/' },
        { name: 'List', href: '/' },
        { name: 'History', href: '/' },
        {
          name: '01',
          onSelect: (option) => alert(option.name),
          options: toOptions('01', '02', '03'),
        },
      ] satisfies BreadcrumbItemData[],
    },
    template: `
      <div style="display: grid; gap: 64px; padding-bottom: 160px;">
        <div style="display: grid; gap: 40px;">
          <h2 mznTypography variant="h2">Item With Dropdown</h2>
          <nav mznBreadcrumb [items]="selectItems"></nav>
          <nav mznBreadcrumb [items]="dropdownItems"></nav>
          <nav mznBreadcrumb [items]="contentItems"></nav>
          <nav mznBreadcrumb [items]="linkItems"></nav>

          <h2 mznTypography variant="h2">Condensed</h2>
          <nav mznBreadcrumb [condensed]="true" [items]="condensedItems"></nav>
        </div>
      </div>
    `,
  }),
};
