import {
  ErrorFilledIcon,
  InfoFilledIcon,
  WarningFilledIcon,
} from '@mezzanine-ui/icons';

export const inlineMessagePrefix = 'mzn-inline-message';

export const inlineMessageIcons = {
  info: InfoFilledIcon,
  warning: WarningFilledIcon,
  error: ErrorFilledIcon,
} as const;

export type InlineMessageSeverity = keyof typeof inlineMessageIcons;

export const inlineMessageClasses = {
  host: inlineMessagePrefix,
  icon: `${inlineMessagePrefix}__icon`,
  contentContainer: `${inlineMessagePrefix}__content-container`,
  content: `${inlineMessagePrefix}__content`,
  multiline: `${inlineMessagePrefix}--multiline`,
  severity: (severity: InlineMessageSeverity) =>
    `${inlineMessagePrefix}--${severity}`,
} as const;
