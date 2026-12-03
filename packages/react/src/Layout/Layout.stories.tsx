import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-webpack5';
import { HomeIcon, FileIcon, UserIcon } from '@mezzanine-ui/icons';
import { PlusIcon } from '@mezzanine-ui/icons';
import Navigation, {
  NavigationFooter,
  NavigationHeader,
  NavigationOption,
} from '../Navigation';
import FloatingButton from '../FloatingButton';
import Layout from './Layout';

const meta: Meta<typeof Layout> = {
  title: 'Foundation/Layout',
  component: Layout,
};

export default meta;

export const Playground: StoryObj<typeof Layout> = {
  render: function Playground() {
    const [activatedPath, setActivatedPath] = useState(['首頁']);
    const [rightOpen, setRightOpen] = useState(false);

    return (
      <Layout navigationClassName="foo" contentWrapperClassName="bar">
        <Navigation
          activatedPath={activatedPath}
          onOptionClick={(path) => {
            if (path) setActivatedPath(path);
          }}
        >
          <NavigationHeader title="Mezzanine" />
          <NavigationOption icon={HomeIcon} title="首頁" />
          <NavigationOption icon={FileIcon} title="數據分析">
            <NavigationOption title="流量報表" />
            <NavigationOption title="轉換率分析" />
          </NavigationOption>
          <NavigationOption icon={UserIcon} title="會員管理" />
          <NavigationFooter />
        </Navigation>
        <Layout.Main className="main-foo">
          <div
            style={{
              height: '100vh',
              padding: 'var(--mzn-spacing-primitive-24)',
            }}
          >
            <h1>Main Content</h1>
            <p>
              Click the floating button to open the right panel, and drag the
              separator line to resize it.
            </p>
          </div>
          <FloatingButton
            autoHideWhenOpen
            icon={PlusIcon}
            iconType="icon-only"
            onClick={() => setRightOpen(true)}
            open={rightOpen}
          >
            Open Panel
          </FloatingButton>
        </Layout.Main>
        <Layout.RightPanel defaultWidth={320} open={rightOpen}>
          <div style={{ padding: 'var(--mzn-spacing-primitive-24)' }}>
            <h2>Right Panel</h2>
            <p>This panel is in-flow and scrolls independently.</p>
            <button onClick={() => setRightOpen(false)}>Close</button>
          </div>
        </Layout.RightPanel>
      </Layout>
    );
  },
};

export const WithDualPanels: StoryObj<typeof Layout> = {
  name: 'With Dual Panels (Left + Right)',
  render: function WithDualPanels() {
    const [activatedPath, setActivatedPath] = useState(['首頁']);
    const [leftOpen, setLeftOpen] = useState(true);
    const [rightOpen, setRightOpen] = useState(false);

    return (
      <Layout>
        <Navigation
          activatedPath={activatedPath}
          onOptionClick={(path) => {
            if (path) setActivatedPath(path);
          }}
        >
          <NavigationHeader title="Mezzanine" />
          <NavigationOption icon={HomeIcon} title="首頁" />
          <NavigationOption icon={FileIcon} title="數據分析">
            <NavigationOption title="流量報表" />
            <NavigationOption title="轉換率分析" />
          </NavigationOption>
          <NavigationOption icon={UserIcon} title="會員管理" />
          <NavigationFooter />
        </Navigation>
        <Layout.LeftPanel defaultWidth={240} open={leftOpen}>
          <div style={{ padding: 'var(--mzn-spacing-primitive-24)' }}>
            <h2>Left Panel</h2>
            <p>Sidebar content, navigation trees, filters, etc.</p>
            <button onClick={() => setLeftOpen(false)}>Close</button>
          </div>
        </Layout.LeftPanel>
        <Layout.Main>
          <div
            style={{
              height: '100vh',
              padding: 'var(--mzn-spacing-primitive-24)',
            }}
          >
            <h1>Main Content</h1>
            <p>
              The main area fills remaining space and scrolls independently.
            </p>
            <div
              style={{ display: 'flex', gap: 'var(--mzn-spacing-primitive-8)' }}
            >
              {!leftOpen && (
                <button onClick={() => setLeftOpen(true)}>Open Left</button>
              )}
              {!rightOpen && (
                <button onClick={() => setRightOpen(true)}>Open Right</button>
              )}
            </div>
          </div>
        </Layout.Main>
        <Layout.RightPanel defaultWidth={320} open={rightOpen}>
          <div style={{ padding: 'var(--mzn-spacing-primitive-24)' }}>
            <h2>Right Panel</h2>
            <p>Detail view, preview, contextual actions, etc.</p>
            <button onClick={() => setRightOpen(false)}>Close</button>
          </div>
        </Layout.RightPanel>
      </Layout>
    );
  },
};

export const NarrowViewport: StoryObj<typeof Layout> = {
  name: 'Narrow Viewport',
  parameters: { layout: 'fullscreen' },
  render: function NarrowViewport() {
    const [activatedPath, setActivatedPath] = useState(['首頁']);
    const [shrinkContent, setShrinkContent] = useState(false);
    const [viewportHeight, setViewportHeight] = useState(false);

    return (
      <Layout
        style={
          shrinkContent
            ? ({
                '--mzn-layout-main-content-min-inline-size': '0',
              } as React.CSSProperties)
            : undefined
        }
      >
        <Navigation
          activatedPath={activatedPath}
          onOptionClick={(path) => {
            if (path) setActivatedPath(path);
          }}
        >
          <NavigationHeader title="Mezzanine" />
          <NavigationOption icon={HomeIcon} title="首頁" />
          <NavigationOption icon={FileIcon} title="數據分析">
            <NavigationOption title="流量報表" />
            <NavigationOption title="轉換率分析" />
          </NavigationOption>
          <NavigationOption icon={UserIcon} title="會員管理" />
          <NavigationFooter />
        </Navigation>
        <Layout.Main
          scrollbarProps={viewportHeight ? { maxHeight: '100dvh' } : undefined}
        >
          <div
            style={{
              height: '200vh',
              padding: 'var(--mzn-spacing-primitive-24)',
            }}
          >
            <div
              style={{
                alignItems: 'center',
                display: 'flex',
                gap: 'var(--mzn-spacing-primitive-8)',
                justifyContent: 'space-between',
              }}
            >
              <h1>Main Content</h1>
              <button type="button">Header Action</button>
            </div>
            <p>
              Narrow the window below the navigation width plus 720px. By
              default the content keeps its minimum width and scrolls sideways.
            </p>
            <label style={{ display: 'block' }}>
              <input
                checked={shrinkContent}
                onChange={(event) => setShrinkContent(event.target.checked)}
                type="checkbox"
              />{' '}
              Set --mzn-layout-main-content-min-inline-size to 0
            </label>
            <label style={{ display: 'block' }}>
              <input
                checked={viewportHeight}
                onChange={(event) => setViewportHeight(event.target.checked)}
                type="checkbox"
              />{' '}
              Limit the main scroll area to the viewport height (maxHeight:
              100dvh)
            </label>
          </div>
        </Layout.Main>
      </Layout>
    );
  },
};

export const WidthLimits: StoryObj<typeof Layout> = {
  name: 'Width Limits',
  render: function WidthLimits() {
    return (
      <Layout>
        <Navigation activatedPath={['首頁']}>
          <NavigationHeader title="Mezzanine" />
          <NavigationOption icon={HomeIcon} title="首頁" />
          <NavigationOption icon={UserIcon} title="會員管理" />
          <NavigationFooter />
        </Navigation>
        <Layout.LeftPanel defaultWidth={240} maxWidth={400} minWidth={200} open>
          <div style={{ padding: 'var(--mzn-spacing-primitive-24)' }}>
            <h2>Left Panel</h2>
            <p>Resizable between 200px and 400px.</p>
          </div>
        </Layout.LeftPanel>
        <Layout.Main>
          <div
            style={{
              height: '100vh',
              padding: 'var(--mzn-spacing-primitive-24)',
            }}
          >
            <h1>Main Content</h1>
            <p>
              Drag either divider past its limit and back: the panel follows the
              pointer as soon as it turns around.
            </p>
          </div>
        </Layout.Main>
        <Layout.RightPanel
          defaultWidth={400}
          maxWidth={560}
          minWidth={360}
          open
        >
          <div style={{ padding: 'var(--mzn-spacing-primitive-24)' }}>
            <h2>Right Panel</h2>
            <p>Resizable between 360px and 560px.</p>
          </div>
        </Layout.RightPanel>
      </Layout>
    );
  },
};
