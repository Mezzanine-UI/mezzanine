import { Meta, StoryObj } from '@storybook/react-webpack5';
import { ComponentProps } from 'react';

import InlineMessage from '.';

const meta: Meta<typeof InlineMessage> = {
  title: 'Data Display/Inline Messages',
  component: InlineMessage,
};

export default meta;

export const Basic: StoryObj<ComponentProps<typeof InlineMessage>> = {
  args: {
    content: '系統正在處理您的請求，請稍候。',
    severity: 'info',
  },
};

export const InlineMessageWarning: StoryObj<
  ComponentProps<typeof InlineMessage>
> = {
  args: {
    content: '系統正在處理您的請求，請稍候。',
    severity: 'warning',
  },
};

export const InlineMessageError: StoryObj<
  ComponentProps<typeof InlineMessage>
> = {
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
export const LongContent: StoryObj<ComponentProps<typeof InlineMessage>> = {
  render: () => (
    <div style={{ width: 400 }}>
      <InlineMessage content={longContent} severity="info" />
      <InlineMessage content={longContent} severity="warning" />
      <InlineMessage content={longContent} severity="error" />
    </div>
  ),
};

/**
 * `multiline` lets the content wrap inside the message box. The icon and the
 * close button stay aligned with the first line.
 */
export const Multiline: StoryObj<ComponentProps<typeof InlineMessage>> = {
  render: () => (
    <div style={{ width: 400 }}>
      <InlineMessage content={longContent} multiline severity="info" />
      <InlineMessage content={longContent} multiline severity="warning" />
      <InlineMessage content={longContent} multiline severity="error" />
    </div>
  ),
};

export const MultipleInlineMessages: StoryObj<
  ComponentProps<typeof InlineMessage>
> = {
  render: () => (
    <>
      <InlineMessage content="系統正在處理您的請求，請稍候。" severity="info" />
      <InlineMessage
        content="系統正在處理您的請求，請稍候。"
        severity="warning"
      />
      <InlineMessage
        content="系統正在處理您的請求，請稍候。"
        severity="error"
      />
    </>
  ),
};
