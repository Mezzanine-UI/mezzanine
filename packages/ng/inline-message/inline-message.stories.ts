import { Meta, StoryObj, moduleMetadata } from '@storybook/angular';
import { MznInlineMessage } from './inline-message.component';

export default {
  title: 'Data Display/Inline Messages',
  decorators: [
    moduleMetadata({
      imports: [MznInlineMessage],
    }),
  ],
} satisfies Meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    template: `
      <div mznInlineMessage severity="info" content="系統正在處理您的請求，請稍候。" ></div>
    `,
  }),
};

export const InlineMessageWarning: Story = {
  render: () => ({
    template: `
      <div mznInlineMessage severity="warning" content="系統正在處理您的請求，請稍候。" ></div>
    `,
  }),
};

export const InlineMessageError: Story = {
  render: () => ({
    template: `
      <div mznInlineMessage severity="error" content="系統正在處理您的請求，請稍候。" ></div>
    `,
  }),
};

const longContent =
  '無法完成您的請求：伺服器回傳了一段長度無法事先預期的錯誤訊息，請確認輸入內容後再試一次；若問題持續發生，請聯絡系統管理員並提供這段訊息。';

/**
 * Content longer than the space available stays on one line and is truncated
 * with an ellipsis inside the message box.
 */
export const LongContent: Story = {
  render: () => ({
    props: { longContent },
    template: `
      <div style="width: 400px;">
        <div mznInlineMessage severity="info" [content]="longContent" ></div>
        <div mznInlineMessage severity="warning" [content]="longContent" ></div>
        <div mznInlineMessage severity="error" [content]="longContent" ></div>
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
    props: { longContent },
    template: `
      <div style="width: 400px;">
        <div mznInlineMessage severity="info" [content]="longContent" [multiline]="true" ></div>
        <div mznInlineMessage severity="warning" [content]="longContent" [multiline]="true" ></div>
        <div mznInlineMessage severity="error" [content]="longContent" [multiline]="true" ></div>
      </div>
    `,
  }),
};

export const MultipleInlineMessages: Story = {
  render: () => ({
    template: `
      <div mznInlineMessage severity="info" content="系統正在處理您的請求，請稍候。" ></div>
      <div mznInlineMessage severity="warning" content="系統正在處理您的請求，請稍候。" ></div>
      <div mznInlineMessage severity="error" content="系統正在處理您的請求，請稍候。" ></div>
    `,
  }),
};
