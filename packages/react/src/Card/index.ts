import { PropsWithoutRef, ReactElement, ReactNode, RefAttributes } from 'react';
import BaseCard, { BaseCardComponentProps } from './BaseCard';
import FourThumbnailCard, {
  FourThumbnailCardComponentProps,
} from './FourThumbnailCard';
import QuickActionCard, {
  QuickActionCardComponentProps,
} from './QuickActionCard';
import SingleThumbnailCard, {
  SingleThumbnailCardComponentProps,
} from './SingleThumbnailCard';
import Thumbnail, { ThumbnailComponentProps } from './Thumbnail';
import {
  BaseCardComponent,
  FourThumbnailCardComponent,
  QuickActionCardComponent,
  SingleThumbnailCardComponent,
  ThumbnailComponent,
} from './typings';

export { default as CardGroup } from './CardGroup';
export type { CardGroupLoadingType, CardGroupProps } from './CardGroup';

export { default as ThumbnailCardInfo } from './ThumbnailCardInfo';
export type { ThumbnailCardInfoProps } from './ThumbnailCardInfo';

export { default as BaseCardSkeleton } from './BaseCardSkeleton';
export type { BaseCardSkeletonProps } from './BaseCardSkeleton';

export { default as FourThumbnailCardSkeleton } from './FourThumbnailCardSkeleton';
export type { FourThumbnailCardSkeletonProps } from './FourThumbnailCardSkeleton';

export { default as QuickActionCardSkeleton } from './QuickActionCardSkeleton';
export type { QuickActionCardSkeletonProps } from './QuickActionCardSkeleton';

export { default as SingleThumbnailCardSkeleton } from './SingleThumbnailCardSkeleton';
export type { SingleThumbnailCardSkeletonProps } from './SingleThumbnailCardSkeleton';

export type {
  BaseCardComponentProps,
  FourThumbnailCardComponentProps,
  QuickActionCardComponentProps,
  SingleThumbnailCardComponentProps,
  ThumbnailComponentProps,
};

export type {
  BaseCardComponent,
  BaseCardActionVariant,
  BaseCardType,
  BaseCardProps,
  BaseCardPropsCommon,
  BaseCardDefaultProps,
  BaseCardActionProps,
  BaseCardOverflowProps,
  BaseCardToggleProps,
  FourThumbnailCardComponent,
  FourThumbnailCardType,
  FourThumbnailCardProps,
  FourThumbnailCardPropsCommon,
  FourThumbnailCardDefaultProps,
  FourThumbnailCardActionProps,
  FourThumbnailCardOverflowProps,
  QuickActionCardComponent,
  QuickActionCardMode,
  QuickActionCardProps,
  QuickActionCardPropsCommon,
  QuickActionCardWithIconProps,
  QuickActionCardWithTitleProps,
  SingleThumbnailCardComponent,
  SingleThumbnailCardType,
  SingleThumbnailCardProps,
  SingleThumbnailCardPropsCommon,
  SingleThumbnailCardDefaultProps,
  SingleThumbnailCardActionProps,
  SingleThumbnailCardOverflowProps,
  ThumbnailComponent,
  ThumbnailPropsBase,
} from './typings';

/**
 * Type alias for proper generic inference when using component prop
 */
type GenericBaseCard = <C extends BaseCardComponent = 'div'>(
  props: PropsWithoutRef<BaseCardComponentProps<C>> &
    RefAttributes<HTMLElement>,
) => ReactElement<any>;

type GenericFourThumbnailCard = <C extends FourThumbnailCardComponent = 'div'>(
  props: PropsWithoutRef<FourThumbnailCardComponentProps<C>> &
    RefAttributes<HTMLElement> & {
      children: ReactNode;
      title: string;
    },
) => ReactElement<any>;

type GenericQuickActionCard = <C extends QuickActionCardComponent = 'button'>(
  props: PropsWithoutRef<QuickActionCardComponentProps<C>> &
    RefAttributes<HTMLElement>,
) => ReactElement<any>;

type GenericSingleThumbnailCard = <
  C extends SingleThumbnailCardComponent = 'div',
>(
  props: PropsWithoutRef<SingleThumbnailCardComponentProps<C>> &
    RefAttributes<HTMLElement> & {
      children: ReactElement;
      title: string;
    },
) => ReactElement<any>;

type GenericThumbnail = <C extends ThumbnailComponent = 'div'>(
  props: PropsWithoutRef<ThumbnailComponentProps<C>> &
    RefAttributes<HTMLElement> & {
      children: ReactNode;
    },
) => ReactElement<any>;

export {
  BaseCard,
  FourThumbnailCard,
  QuickActionCard,
  SingleThumbnailCard,
  Thumbnail,
};

/**
 * BaseCard is a versatile card component that can be used as a div, link, or custom component.
 * It supports four types: default, action, overflow, and toggle, each with different header actions.
 */
export const BaseCardGeneric = BaseCard as GenericBaseCard;
/**
 * FourThumbnailCard displays a 2x2 grid of image thumbnails with optional tag, personal action,
 * and info section. Supports three action types: default, action, and overflow.
 *
 * Children must be Thumbnail components. If less than 4 are provided, empty slots will be rendered.
 * If more than 4 are provided, only the first 4 will be used (with a console warning in development).
 */
export const FourThumbnailCardGeneric =
  FourThumbnailCard as GenericFourThumbnailCard;
/**
 * QuickActionCard is a compact card component for quick actions.
 * It displays an icon with a title and optional subtitle.
 * Either icon or title must be provided.
 */
export const QuickActionCardGeneric = QuickActionCard as GenericQuickActionCard;
/**
 * SingleThumbnailCard displays a single image thumbnail with optional tag, personal action,
 * and info section. Supports three action types: default, action, and overflow.
 *
 * The card width is determined by the image child element.
 */
export const SingleThumbnailCardGeneric =
  SingleThumbnailCard as GenericSingleThumbnailCard;
export const ThumbnailGeneric = Thumbnail as GenericThumbnail;
