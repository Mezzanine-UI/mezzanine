import type { Meta, StoryObj } from '@storybook/vue3-vite';
import MznInlineMessage from './inline-message.vue';
import type { InlineMessageProps } from './inline-message.types';

const meta: Meta<typeof MznInlineMessage> = {
  title: 'Data Display/Inline Messages',
  component: MznInlineMessage,
  argTypes: {
    // React's docgen infers the radio and its options from the union behind
    // `severity`; Vue's cannot see through the imported type alias, so the
    // control is spelled out to keep both Controls panels identical.
    severity: {
      control: 'radio',
      options: ['info', 'warning', 'error'],
    },
  },
};

export default meta;

type Story = StoryObj<InlineMessageProps>;

export const Basic: Story = {
  args: {
    content: '系統正在處理您的請求，請稍候。',
    severity: 'info',
  },
};

export const InlineMessageWarning: Story = {
  args: {
    content: '系統正在處理您的請求，請稍候。',
    severity: 'warning',
  },
};

export const InlineMessageError: Story = {
  args: {
    content: '系統正在處理您的請求，請稍候。',
    severity: 'error',
  },
};

const longContent =
  '無法完成您的請求：伺服器回傳了一段長度無法事先預期的錯誤訊息，請確認輸入內容後再試一次；若問題持續發生，請聯絡系統管理員並提供這段訊息。';

/**
 * Content longer than the space available stays on one line and is truncated
 * with an ellipsis inside the message box.
 */
export const LongContent: Story = {
  render: () => ({
    components: { MznInlineMessage },
    setup: () => ({ longContent }),
    template: `
      <div style="width: 400px;">
        <MznInlineMessage :content="longContent" severity="info" />
        <MznInlineMessage :content="longContent" severity="warning" />
        <MznInlineMessage :content="longContent" severity="error" />
      </div>
    `,
  }),
};

/**
 * `multiline` lets the content wrap inside the message box. The icon and the
 * close button stay aligned with the first line.
 */
export const Multiline: Story = {
  render: () => ({
    components: { MznInlineMessage },
    setup: () => ({ longContent }),
    template: `
      <div style="width: 400px;">
        <MznInlineMessage :content="longContent" multiline severity="info" />
        <MznInlineMessage :content="longContent" multiline severity="warning" />
        <MznInlineMessage :content="longContent" multiline severity="error" />
      </div>
    `,
  }),
};

export const MultipleInlineMessages: Story = {
  render: () => ({
    components: { MznInlineMessage },
    template: `
      <MznInlineMessage content="系統正在處理您的請求，請稍候。" severity="info" />
      <MznInlineMessage content="系統正在處理您的請求，請稍候。" severity="warning" />
      <MznInlineMessage content="系統正在處理您的請求，請稍候。" severity="error" />
    `,
  }),
};
