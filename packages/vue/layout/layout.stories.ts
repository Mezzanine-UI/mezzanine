import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { FileIcon, HomeIcon, PlusIcon, UserIcon } from '@mezzanine-ui/icons';
import MznFloatingButton from '../floating-button/floating-button.vue';
import MznNavigationFooter from '../navigation/navigation-footer.vue';
import MznNavigationHeader from '../navigation/navigation-header.vue';
import MznNavigationOption from '../navigation/navigation-option.vue';
import MznNavigation from '../navigation/navigation.vue';
import MznLayoutLeftPanel from './layout-left-panel.vue';
import MznLayoutMain from './layout-main.vue';
import MznLayoutRightPanel from './layout-right-panel.vue';
import MznLayout from './layout.vue';

const meta: Meta<typeof MznLayout> = {
  title: 'Foundation/Layout',
  component: MznLayout,
};

export default meta;

const STORY_COMPONENTS = {
  MznFloatingButton,
  MznLayout,
  MznLayoutLeftPanel,
  MznLayoutMain,
  MznLayoutRightPanel,
  MznNavigation,
  MznNavigationFooter,
  MznNavigationHeader,
  MznNavigationOption,
};

export const Playground: StoryObj<typeof MznLayout> = {
  render: () => ({
    components: STORY_COMPONENTS,
    setup: () => {
      const activatedPath = ref(['首頁']);
      const rightOpen = ref(false);

      return {
        FileIcon,
        HomeIcon,
        PlusIcon,
        UserIcon,
        activatedPath,
        onOptionClick: (path?: string[]): void => {
          if (path) activatedPath.value = path;
        },
        rightOpen,
      };
    },
    template: `
      <MznLayout navigationClassName="foo" contentWrapperClassName="bar">
        <MznNavigation :activatedPath="activatedPath" @option-click="onOptionClick">
          <MznNavigationHeader title="Mezzanine" />
          <MznNavigationOption :icon="HomeIcon" title="首頁" />
          <MznNavigationOption :icon="FileIcon" title="數據分析">
            <MznNavigationOption title="流量報表" />
            <MznNavigationOption title="轉換率分析" />
          </MznNavigationOption>
          <MznNavigationOption :icon="UserIcon" title="會員管理" />
          <MznNavigationFooter />
        </MznNavigation>
        <MznLayoutMain class="main-foo">
          <div style="height: 100vh; padding: var(--mzn-spacing-primitive-24)">
            <h1>Main Content</h1>
            <p>
              Click the floating button to open the right panel, and drag the
              separator line to resize it.
            </p>
          </div>
          <MznFloatingButton
            autoHideWhenOpen
            :icon="PlusIcon"
            iconType="icon-only"
            :open="rightOpen"
            @click="rightOpen = true"
          >
            Open Panel
          </MznFloatingButton>
        </MznLayoutMain>
        <MznLayoutRightPanel :defaultWidth="320" :open="rightOpen">
          <div style="padding: var(--mzn-spacing-primitive-24)">
            <h2>Right Panel</h2>
            <p>This panel is in-flow and scrolls independently.</p>
            <button @click="rightOpen = false">Close</button>
          </div>
        </MznLayoutRightPanel>
      </MznLayout>
    `,
  }),
};

export const WithDualPanels: StoryObj<typeof MznLayout> = {
  name: 'With Dual Panels (Left + Right)',
  render: () => ({
    components: STORY_COMPONENTS,
    setup: () => {
      const activatedPath = ref(['首頁']);
      const leftOpen = ref(true);
      const rightOpen = ref(false);

      return {
        FileIcon,
        HomeIcon,
        UserIcon,
        activatedPath,
        leftOpen,
        onOptionClick: (path?: string[]): void => {
          if (path) activatedPath.value = path;
        },
        rightOpen,
      };
    },
    template: `
      <MznLayout>
        <MznNavigation :activatedPath="activatedPath" @option-click="onOptionClick">
          <MznNavigationHeader title="Mezzanine" />
          <MznNavigationOption :icon="HomeIcon" title="首頁" />
          <MznNavigationOption :icon="FileIcon" title="數據分析">
            <MznNavigationOption title="流量報表" />
            <MznNavigationOption title="轉換率分析" />
          </MznNavigationOption>
          <MznNavigationOption :icon="UserIcon" title="會員管理" />
          <MznNavigationFooter />
        </MznNavigation>
        <MznLayoutLeftPanel :defaultWidth="240" :open="leftOpen">
          <div style="padding: var(--mzn-spacing-primitive-24)">
            <h2>Left Panel</h2>
            <p>Sidebar content, navigation trees, filters, etc.</p>
            <button @click="leftOpen = false">Close</button>
          </div>
        </MznLayoutLeftPanel>
        <MznLayoutMain>
          <div style="height: 100vh; padding: var(--mzn-spacing-primitive-24)">
            <h1>Main Content</h1>
            <p>
              The main area fills remaining space and scrolls independently.
            </p>
            <div style="display: flex; gap: var(--mzn-spacing-primitive-8)">
              <button v-if="!leftOpen" @click="leftOpen = true">Open Left</button>
              <button v-if="!rightOpen" @click="rightOpen = true">Open Right</button>
            </div>
          </div>
        </MznLayoutMain>
        <MznLayoutRightPanel :defaultWidth="320" :open="rightOpen">
          <div style="padding: var(--mzn-spacing-primitive-24)">
            <h2>Right Panel</h2>
            <p>Detail view, preview, contextual actions, etc.</p>
            <button @click="rightOpen = false">Close</button>
          </div>
        </MznLayoutRightPanel>
      </MznLayout>
    `,
  }),
};

export const NarrowViewport: StoryObj<typeof MznLayout> = {
  name: 'Narrow Viewport',
  parameters: { layout: 'fullscreen' },
  render: () => ({
    components: STORY_COMPONENTS,
    setup: () => {
      const activatedPath = ref(['首頁']);
      const shrinkContent = ref(false);
      const viewportHeight = ref(false);

      return {
        FileIcon,
        HomeIcon,
        UserIcon,
        activatedPath,
        onOptionClick: (path?: string[]): void => {
          if (path) activatedPath.value = path;
        },
        shrinkContent,
        viewportHeight,
      };
    },
    template: `
      <MznLayout
        :style="shrinkContent ? { '--mzn-layout-main-content-min-inline-size': '0' } : undefined"
      >
        <MznNavigation :activatedPath="activatedPath" @option-click="onOptionClick">
          <MznNavigationHeader title="Mezzanine" />
          <MznNavigationOption :icon="HomeIcon" title="首頁" />
          <MznNavigationOption :icon="FileIcon" title="數據分析">
            <MznNavigationOption title="流量報表" />
            <MznNavigationOption title="轉換率分析" />
          </MznNavigationOption>
          <MznNavigationOption :icon="UserIcon" title="會員管理" />
          <MznNavigationFooter />
        </MznNavigation>
        <MznLayoutMain
          :scrollbarProps="viewportHeight ? { maxHeight: '100dvh' } : undefined"
        >
          <div style="height: 200vh; padding: var(--mzn-spacing-primitive-24)">
            <div
              style="align-items: center; display: flex; gap: var(--mzn-spacing-primitive-8); justify-content: space-between"
            >
              <h1>Main Content</h1>
              <button type="button">Header Action</button>
            </div>
            <p>
              Narrow the window below the navigation width plus 720px. By
              default the content keeps its minimum width and scrolls
              sideways.
            </p>
            <label style="display: block">
              <input v-model="shrinkContent" type="checkbox" />
              Set --mzn-layout-main-content-min-inline-size to 0
            </label>
            <label style="display: block">
              <input v-model="viewportHeight" type="checkbox" />
              Limit the main scroll area to the viewport height (maxHeight:
              100dvh)
            </label>
          </div>
        </MznLayoutMain>
      </MznLayout>
    `,
  }),
};

export const WidthLimits: StoryObj<typeof MznLayout> = {
  name: 'Width Limits',
  render: () => ({
    components: STORY_COMPONENTS,
    setup: () => ({ HomeIcon, UserIcon, activatedPath: ['首頁'] }),
    template: `
      <MznLayout>
        <MznNavigation :activatedPath="activatedPath">
          <MznNavigationHeader title="Mezzanine" />
          <MznNavigationOption :icon="HomeIcon" title="首頁" />
          <MznNavigationOption :icon="UserIcon" title="會員管理" />
          <MznNavigationFooter />
        </MznNavigation>
        <MznLayoutLeftPanel :defaultWidth="240" :maxWidth="400" :minWidth="200" open>
          <div style="padding: var(--mzn-spacing-primitive-24)">
            <h2>Left Panel</h2>
            <p>Resizable between 200px and 400px.</p>
          </div>
        </MznLayoutLeftPanel>
        <MznLayoutMain>
          <div style="height: 100vh; padding: var(--mzn-spacing-primitive-24)">
            <h1>Main Content</h1>
            <p>
              Drag either divider past its limit and back: the panel follows
              the pointer as soon as it turns around.
            </p>
          </div>
        </MznLayoutMain>
        <MznLayoutRightPanel :defaultWidth="400" :maxWidth="560" :minWidth="360" open>
          <div style="padding: var(--mzn-spacing-primitive-24)">
            <h2>Right Panel</h2>
            <p>Resizable between 360px and 560px.</p>
          </div>
        </MznLayoutRightPanel>
      </MznLayout>
    `,
  }),
};
