import { useState } from 'react';
import { Meta, StoryFn } from '@storybook/react-webpack5';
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
import Navigation, { NavigationProps } from '.';
import NavigationOption from './NavigationOption';
import NavigationHeader from './NavigationHeader';
import NavigationFooter from './NavigationFooter';
import NavigationIconButton from './NavigationIconButton';
import NavigationUserMenu from './NavigationUserMenu';
import Badge from '../Badge';
import NavigationOptionCategory from './NavigationOptionCategory';

export default {
  component: Navigation,
  subcomponents: { NavigationFooter, NavigationHeader, NavigationOption },
  title: 'Navigation/Navigation',
} as Meta;

const userMenuOptions = [
  { id: 'member', name: '帳號設定' },
  { id: 'logout', name: '登出' },
];

export const Basic: StoryFn<NavigationProps> = (args) => {
  const [activatedPath, setActivatedPath] = useState(['首頁']);

  return (
    <div style={{ display: 'grid', height: 'calc(100vh - 32px)' }}>
      <Navigation
        activatedPath={activatedPath}
        onOptionClick={(activePath) => {
          if (activePath) setActivatedPath(activePath);
        }}
        {...args}
      >
        <NavigationHeader title="Mezzanine">
          <span
            aria-label="logo"
            style={{
              backgroundColor: '#5D74E9',
              borderRadius: '4px',
              height: '28px',
              width: '28px',
            }}
          />
        </NavigationHeader>
        <NavigationOption icon={HomeIcon} title={'首頁'} />
        <NavigationOption icon={FileIcon} title={'數據分析'}>
          <NavigationOption title={'流量報表'} />
          <NavigationOption title={'轉換率分析'} />
        </NavigationOption>
        <NavigationOption icon={ListIcon} title={'訂單管理'}>
          <Badge count={5} variant="count-brand" />
          <NavigationOption title={'待處理訂單'} />
          <NavigationOption title={'已完成訂單'} />
        </NavigationOption>
        {/* Leaf item with only a Badge child: renders an anchor leaf with a
            right-aligned badge and no chevron (no expandable group). */}
        <NavigationOption
          icon={NotificationIcon}
          title={'通知中心'}
          href="/notifications"
        >
          <Badge count={8} variant="count-alert" />
        </NavigationOption>
        <NavigationOption icon={UserIcon} title={'會員管理'} />
        <>
          {Array.from(Array(5)).map((_, index) => (
            <NavigationOption
              icon={FolderIcon}
              key={index}
              title={`專案 ${index + 1}`}
            >
              <NavigationOption title={`專案設定 ${index + 1}`} />
              <NavigationOption title={`成員管理 ${index + 1}`} />
            </NavigationOption>
          ))}
        </>
        <NavigationFooter>
          <NavigationUserMenu
            imgSrc="https://i.pravatar.cc/150?u=admin"
            options={userMenuOptions}
          >
            王小明
          </NavigationUserMenu>
          <NavigationIconButton aria-label="說明" icon={QuestionOutlineIcon} />
          <Badge variant="dot-error">
            <NavigationIconButton aria-label="通知" icon={NotificationIcon} />
          </Badge>
        </NavigationFooter>
      </Navigation>
    </div>
  );
};

export const LeafWithBadge: StoryFn<NavigationProps> = (args) => {
  const [activatedPath, setActivatedPath] = useState(['通知中心']);

  return (
    <div style={{ display: 'grid', height: 'calc(100vh - 32px)' }}>
      <Navigation
        activatedPath={activatedPath}
        onOptionClick={(activePath) => {
          if (activePath) setActivatedPath(activePath);
        }}
        {...args}
      >
        <NavigationHeader title="Mezzanine">
          <span
            aria-label="logo"
            style={{
              backgroundColor: '#5D74E9',
              borderRadius: '4px',
              height: '28px',
              width: '28px',
            }}
          />
        </NavigationHeader>
        {/* Leaf with a badge → anchor row, right-aligned badge, no chevron. */}
        <NavigationOption
          icon={NotificationIcon}
          title={'通知中心'}
          href="/notifications"
        >
          <Badge count={8} variant="count-alert" />
        </NavigationOption>
        <NavigationOption icon={ListIcon} title={'訂單管理'} href="/orders">
          <Badge count={5} variant="count-brand" />
        </NavigationOption>
        {/* Group with a badge → keeps chevron + collapsible sub-options. */}
        <NavigationOption icon={FileIcon} title={'數據分析'}>
          <Badge count={2} variant="count-brand" />
          <NavigationOption title={'流量報表'} />
          <NavigationOption title={'轉換率分析'} />
        </NavigationOption>
      </Navigation>
    </div>
  );
};

type MyComponentProps = {
  href?: string;
  children?: React.ReactNode;
  [key: string]: any;
};

const MyComponent = (props: MyComponentProps) => {
  const { href, children, ...rest } = props;

  return (
    <a data-message="MyComponent" href={href} {...rest}>
      {children}
    </a>
  );
};

export const CustomAnchorComponent: StoryFn<NavigationProps> = (args) => {
  const [activatedPath, setActivatedPath] = useState(['數據分析', '流量報表']);

  return (
    <div style={{ display: 'grid', height: 'calc(100vh - 32px)' }}>
      <Navigation
        activatedPath={activatedPath}
        onOptionClick={(activePath) => {
          if (activePath) setActivatedPath(activePath);
        }}
        optionsAnchorComponent={MyComponent}
        {...args}
      >
        <NavigationHeader title="Mezzanine">
          <span
            aria-label="logo"
            style={{
              backgroundColor: '#5D74E9',
              borderRadius: '4px',
              height: '28px',
              width: '28px',
            }}
          />
        </NavigationHeader>
        <NavigationOption
          icon={HomeIcon}
          title={'首頁'}
          href="http://localhost:6006/?path=/story/navigation-navigation--basic"
        />
        <NavigationOption defaultOpen={true} icon={FileIcon} title={'數據分析'}>
          <NavigationOption
            title={'流量報表'}
            href="http://localhost:6006/?path=/story/navigation-navigation--custom-anchor-component#report1"
          />
          <NavigationOption
            title={'轉換率分析'}
            href="http://localhost:6006/?path=/story/navigation-navigation--custom-anchor-component#report2"
          />
        </NavigationOption>
        <NavigationOption icon={ListIcon} title={'訂單管理'}>
          <Badge count={5} variant="count-brand" />
          <NavigationOption title={'待處理訂單'} />
          <NavigationOption title={'已完成訂單'} />
        </NavigationOption>
        <NavigationOption icon={UserIcon} title={'會員管理'} />
        <>
          {Array.from(Array(5)).map((_, index) => (
            <NavigationOption
              icon={FolderIcon}
              key={index}
              title={`專案 ${index + 1}`}
            >
              <NavigationOption title={`專案設定 ${index + 1}`} />
              <NavigationOption title={`成員管理 ${index + 1}`} />
            </NavigationOption>
          ))}
        </>
        <NavigationFooter>
          <NavigationUserMenu
            imgSrc="https://i.pravatar.cc/150?u=admin"
            options={userMenuOptions}
          >
            王小明
          </NavigationUserMenu>
          <NavigationIconButton aria-label="說明" icon={QuestionOutlineIcon} />
          <Badge variant="dot-error">
            <NavigationIconButton aria-label="通知" icon={NotificationIcon} />
          </Badge>
        </NavigationFooter>
      </Navigation>
    </div>
  );
};

export const Overflow: StoryFn<NavigationProps> = (args) => (
  <div style={{ display: 'grid', height: 'calc(100vh - 32px)' }}>
    <Navigation {...args}>
      <NavigationHeader title="Mezzanine">
        <span
          aria-label="logo"
          style={{
            backgroundColor: '#5D74E9',
            borderRadius: '4px',
            height: '28px',
            width: '28px',
          }}
        />
      </NavigationHeader>
      <NavigationOption
        icon={HomeIcon}
        title={
          '首頁首頁首頁首頁首頁首頁首頁首頁首頁首頁首頁首頁首頁首頁首頁首頁首頁首頁首頁首頁'
        }
      />
      <NavigationOption icon={FileIcon} title={'數據分析'}>
        <NavigationOption
          title={
            '流量報表流量報表流量報表流量報表流量報表流量報表流量報表流量報表流量報表流量報表流量報表流量報表流量報表流量報表流量報表流量報表流量報表流量報表流量報表'
          }
        />
        <NavigationOption
          title={
            '轉換率分析轉換率分析轉換率分析轉換率分析轉換率分析轉換率分析轉換率分析轉換率分析轉換率分析轉換率分析轉換率分析轉換率分析轉換率分析轉換率分析'
          }
        />
      </NavigationOption>
      <>
        {Array.from(Array(20)).map((_, index) => (
          <NavigationOption
            icon={FolderIcon}
            key={index}
            title={`專案 ${index + 1}`}
          >
            <NavigationOption title={`專案設定 ${index + 1}`} />
            <NavigationOption title={`成員管理 ${index + 1}`} />
          </NavigationOption>
        ))}
      </>
      <NavigationFooter>
        <NavigationUserMenu
          imgSrc="https://i.pravatar.cc/150?u=admin"
          options={userMenuOptions}
        >
          Very long username Very long username Very long username
        </NavigationUserMenu>
        <NavigationIconButton aria-label="說明" icon={QuestionOutlineIcon} />
        <Badge variant="dot-error">
          <NavigationIconButton aria-label="通知" icon={NotificationIcon} />
        </Badge>
      </NavigationFooter>
    </Navigation>
  </div>
);

export const All: StoryFn<NavigationProps> = () => {
  const [active, setActive] = useState<string[]>();
  const [collapsed, setCollapsed] = useState(true);

  const navChildren = (hasIcon: boolean, hasLogo: boolean) => (
    <>
      <NavigationHeader
        onBrandClick={() => alert('返回首頁')}
        title="企業管理平台"
      >
        {hasLogo && (
          <span
            aria-label="logo"
            style={{
              backgroundColor: '#5D74E9',
              borderRadius: '4px',
              height: '28px',
              width: '28px',
            }}
          />
        )}
      </NavigationHeader>
      <NavigationOptionCategory title="主要功能">
        <NavigationOption
          icon={hasIcon ? HomeIcon : undefined}
          title={'儀表板'}
        />
        <NavigationOption
          icon={hasIcon ? FileIcon : undefined}
          title={'數據分析'}
        >
          <NavigationOption title={'銷售報表'} href="/iframe.html" />
          <NavigationOption title={'流量分析'} />
          <NavigationOption title={'用戶行為'} />
        </NavigationOption>
        <NavigationOption
          icon={hasIcon ? ListIcon : undefined}
          title={'訂單管理'}
        >
          <NavigationOption title={'全部訂單'} />
          <NavigationOption title={'待出貨'} />
          <NavigationOption title={'退換貨處理'} />
        </NavigationOption>
      </NavigationOptionCategory>
      <NavigationOptionCategory title="內容管理">
        <NavigationOption
          icon={hasIcon ? FileIcon : undefined}
          title={'文章管理'}
        >
          <NavigationOption title={'文章列表'}>
            <NavigationOption title={'已發布'} />
            <NavigationOption title={'草稿'} />
          </NavigationOption>
          <NavigationOption title={'分類設定'} />
        </NavigationOption>
        <NavigationOption
          icon={hasIcon ? FolderIcon : undefined}
          title={'媒體庫'}
        >
          <NavigationOption title={'圖片'} />
          <NavigationOption title={'影片'} />
          <NavigationOption title={'文件'} />
        </NavigationOption>
      </NavigationOptionCategory>
      <NavigationOptionCategory title="系統設定">
        <NavigationOption
          icon={hasIcon ? UserIcon : undefined}
          title={'用戶管理'}
        >
          <NavigationOption title={'用戶列表'}>
            <NavigationOption title={'活躍用戶'} />
            <NavigationOption title={'停用帳號'} />
          </NavigationOption>
          <NavigationOption title={'角色權限'} />
        </NavigationOption>
        <NavigationOption
          icon={hasIcon ? CalendarIcon : undefined}
          title={'排程任務'}
        >
          <NavigationOption title={'定時任務'}>
            <NavigationOption title={'資料備份'} />
            <NavigationOption title={'報表寄送'} />
          </NavigationOption>
          <NavigationOption title={'執行紀錄'} />
        </NavigationOption>
        <NavigationOption
          icon={hasIcon ? SystemIcon : undefined}
          title={'系統設定'}
        >
          <NavigationOption title={'基本設定'}>
            <NavigationOption title={'網站資訊'} />
            <NavigationOption title={'SEO 設定'} />
          </NavigationOption>
          <NavigationOption title={'安全性設定'} />
        </NavigationOption>
        <NavigationOption
          href="#download-center"
          icon={hasIcon ? DownloadIcon : undefined}
          title={'下載中心'}
        />
        <NavigationOption
          icon={hasIcon ? UploadIcon : undefined}
          onTriggerClick={(path, currentKey) => {
            alert(`匯入資料：${path.join(' > ')}，目前項目：${currentKey}`);
          }}
          title={'匯入資料'}
        />
      </NavigationOptionCategory>
      <NavigationFooter>
        <NavigationUserMenu
          imgSrc="https://i.pravatar.cc/150?u=manager"
          onSelect={(v) => {
            alert(v.name);
          }}
          options={userMenuOptions}
        >
          李經理
        </NavigationUserMenu>
        <NavigationIconButton aria-label="說明" icon={QuestionOutlineIcon} />
        <Badge variant="dot-error">
          <NavigationIconButton aria-label="通知" icon={NotificationIcon} />
        </Badge>
      </NavigationFooter>
    </>
  );

  return (
    <div style={{ display: 'flex', gap: '48px', height: 'calc(100vh - 32px)' }}>
      <Navigation activatedPath={active} filter onOptionClick={setActive}>
        {navChildren(true, true)}
      </Navigation>
      <Navigation activatedPath={active} filter onOptionClick={setActive}>
        {navChildren(true, false)}
      </Navigation>
      <Navigation
        activatedPath={active}
        collapsed={collapsed}
        onCollapseChange={setCollapsed}
        onOptionClick={setActive}
      >
        {navChildren(false, true)}
      </Navigation>
      <p style={{ height: '20px' }}>{active?.join(' , ')}</p>
    </div>
  );
};

All.args = {};

All.argTypes = {};

All.parameters = {
  // 移除預設padding
  layout: 'fullscreen',
};
