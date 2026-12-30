import { Component, Input, OnChanges } from '@angular/core';
import { Meta, StoryObj, moduleMetadata } from '@storybook/angular';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import type {
  MotionDurationType,
  MotionEasingType,
} from '@mezzanine-ui/system/motion';
import { MOTION_DURATION, MOTION_EASING } from '@mezzanine-ui/system/motion';
import { ChevronUpIcon } from '@mezzanine-ui/icons';
import { FormsModule } from '@angular/forms';
import { MznToggle } from '../toggle/toggle.component';
import { MznButton } from '../button/button.directive';
import { MznIcon } from '../icon/icon.component';
import { MznCollapse } from './collapse.directive';
import { MznFade } from './fade.directive';
import { MznRotate } from './rotate.directive';
import { MznScale } from './scale.directive';
import { MznSlide } from './slide.directive';
import { MznTranslate, type TranslateFrom } from './translate.directive';

const durations: MotionDurationType[] = [
  'fast',
  'moderate',
  'slow',
  'loop',
  'pauseShort',
  'pauseLong',
];

const easings: MotionEasingType[] = ['entrance', 'exit', 'standard'];

const translateFrom: TranslateFrom[] = ['top', 'bottom', 'left', 'right'];

const defaultArgs = {
  durationEnter: 'moderate' as MotionDurationType,
  durationExit: 'moderate' as MotionDurationType,
  easingEnter: 'standard' as MotionEasingType,
  easingExit: 'standard' as MotionEasingType,
};

const defaultArgTypes = {
  durationEnter: {
    options: durations,
    control: { type: 'select' as const },
    description: 'Duration of the enter transition.',
    table: { defaultValue: { summary: 'moderate' } },
  },
  durationExit: {
    options: durations,
    control: { type: 'select' as const },
    description: 'Duration of the exit transition.',
    table: { defaultValue: { summary: 'moderate' } },
  },
  easingEnter: {
    options: easings,
    control: { type: 'select' as const },
    description: 'Easing of the enter transition.',
    table: { defaultValue: { summary: 'standard' } },
  },
  easingExit: {
    options: easings,
    control: { type: 'select' as const },
    description: 'Easing of the exit transition.',
    table: { defaultValue: { summary: 'standard' } },
  },
};

// ─── Fade ─────────────────────────────────────────

@Component({
  selector: 'story-fade',
  standalone: true,
  imports: [FormsModule, MznToggle, MznFade],
  template: `
    <div mznToggle [(ngModel)]="checked" size="main"></div>
    <div
      mznFade
      [in]="checked"
      [duration]="{ enter: enterDuration, exit: exitDuration }"
      [easing]="{ enter: enterEasing, exit: exitEasing }"
      style="width: 200px; height: 200px; background: var(--mzn-color-background-brand);"
    ></div>
  `,
})
class FadeStoryComponent implements OnChanges {
  @Input() durationEnter: MotionDurationType = 'moderate';
  @Input() durationExit: MotionDurationType = 'moderate';
  @Input() easingEnter: MotionEasingType = 'standard';
  @Input() easingExit: MotionEasingType = 'standard';

  checked = false;
  enterDuration: number = MOTION_DURATION.moderate;
  exitDuration: number = MOTION_DURATION.moderate;
  enterEasing: string = MOTION_EASING.standard;
  exitEasing: string = MOTION_EASING.standard;

  ngOnChanges(): void {
    this.enterDuration = MOTION_DURATION[this.durationEnter];
    this.exitDuration = MOTION_DURATION[this.durationExit];
    this.enterEasing = MOTION_EASING[this.easingEnter];
    this.exitEasing = MOTION_EASING[this.easingExit];
  }
}

// ─── Scale ────────────────────────────────────────

@Component({
  selector: 'story-scale',
  standalone: true,
  imports: [FormsModule, MznToggle, MznScale],
  template: `
    <div mznToggle [(ngModel)]="checked" size="main"></div>
    <div
      mznScale
      [in]="checked"
      [duration]="{ enter: enterDuration, exit: exitDuration }"
      [easing]="{ enter: enterEasing, exit: exitEasing }"
      [transformOrigin]="transformOrigin"
      [keepMount]="true"
      style="width: 200px; height: 200px; background: var(--mzn-color-background-brand);"
    ></div>
  `,
})
class ScaleStoryComponent implements OnChanges {
  @Input() durationEnter: MotionDurationType = 'moderate';
  @Input() durationExit: MotionDurationType = 'moderate';
  @Input() easingEnter: MotionEasingType = 'standard';
  @Input() easingExit: MotionEasingType = 'standard';
  @Input() transformOrigin: string = 'initial';

  checked = false;
  enterDuration: number = MOTION_DURATION.moderate;
  exitDuration: number = MOTION_DURATION.moderate;
  enterEasing: string = MOTION_EASING.standard;
  exitEasing: string = MOTION_EASING.standard;

  ngOnChanges(): void {
    this.enterDuration = MOTION_DURATION[this.durationEnter];
    this.exitDuration = MOTION_DURATION[this.durationExit];
    this.enterEasing = MOTION_EASING[this.easingEnter];
    this.exitEasing = MOTION_EASING[this.easingExit];
  }
}

// ─── Collapse ────────────────────────────────────

@Component({
  selector: 'story-collapse',
  standalone: true,
  imports: [FormsModule, MznToggle, MznCollapse],
  template: `
    <div style="display: flex; flex-direction: column; gap: 16px;">
      <div mznToggle [(ngModel)]="checked" size="main"></div>
      <div mznCollapse [in]="checked" [collapsedHeight]="collapsedHeight">
        <div
          style="padding: 16px; background: var(--mzn-color-background-brand); color: white;"
        >
          <p>This content can be collapsed and expanded.</p>
          <p>It measures its height automatically and animates smoothly.</p>
          <p>The duration is auto-calculated based on content height.</p>
        </div>
      </div>
    </div>
  `,
})
class CollapseStoryComponent {
  @Input() collapsedHeight: string | number = 0;

  checked = false;
}

// ─── Translate ────────────────────────────────────

@Component({
  selector: 'story-translate',
  standalone: true,
  imports: [FormsModule, MznToggle, MznTranslate],
  template: `
    <div mznToggle [(ngModel)]="checked" size="main"></div>
    <div
      mznTranslate
      [in]="checked"
      [from]="from"
      [duration]="{ enter: enterDuration, exit: exitDuration }"
      [easing]="{ enter: enterEasing, exit: exitEasing }"
      style="width: 200px; height: 200px; background: var(--mzn-color-background-brand);"
    ></div>
  `,
})
class TranslateStoryComponent implements OnChanges {
  @Input() durationEnter: MotionDurationType = 'moderate';
  @Input() durationExit: MotionDurationType = 'moderate';
  @Input() easingEnter: MotionEasingType = 'standard';
  @Input() easingExit: MotionEasingType = 'standard';
  @Input() from: TranslateFrom = 'top';

  checked = false;
  enterDuration: number = MOTION_DURATION.moderate;
  exitDuration: number = MOTION_DURATION.moderate;
  enterEasing: string = MOTION_EASING.standard;
  exitEasing: string = MOTION_EASING.standard;

  ngOnChanges(): void {
    this.enterDuration = MOTION_DURATION[this.durationEnter];
    this.exitDuration = MOTION_DURATION[this.durationExit];
    this.enterEasing = MOTION_EASING[this.easingEnter];
    this.exitEasing = MOTION_EASING[this.easingExit];
  }
}

// ─── Slide ────────────────────────────────────────

@Component({
  selector: 'story-slide',
  standalone: true,
  imports: [FormsModule, MznToggle, MznSlide],
  template: `
    <div mznToggle [(ngModel)]="checked" size="main"></div>
    <div
      mznSlide
      [in]="checked"
      [keepMount]="true"
      [duration]="{ enter: enterDuration, exit: exitDuration }"
      [easing]="{ enter: enterEasing, exit: exitEasing }"
      style="width: 200px; height: 200px; background: var(--mzn-color-background-brand);"
    ></div>
  `,
})
class SlideStoryComponent implements OnChanges {
  @Input() durationEnter: MotionDurationType = 'moderate';
  @Input() durationExit: MotionDurationType = 'moderate';
  @Input() easingEnter: MotionEasingType = 'standard';
  @Input() easingExit: MotionEasingType = 'standard';

  checked = false;
  enterDuration: number = MOTION_DURATION.moderate;
  exitDuration: number = MOTION_DURATION.moderate;
  enterEasing: string = MOTION_EASING.standard;
  exitEasing: string = MOTION_EASING.standard;

  ngOnChanges(): void {
    this.enterDuration = MOTION_DURATION[this.durationEnter];
    this.exitDuration = MOTION_DURATION[this.durationExit];
    this.enterEasing = MOTION_EASING[this.easingEnter];
    this.exitEasing = MOTION_EASING[this.easingExit];
  }
}

// ─── Rotate ───────────────────────────────────────

@Component({
  selector: 'story-rotate',
  standalone: true,
  imports: [MznButton, MznIcon, MznRotate],
  template: `
    <div style="display: flex; flex-direction: column; gap: 24px;">
      <div>
        <h3 style="margin-bottom: 16px;">Rotate Arrow Indicator</h3>
        <button mznButton variant="base-secondary" (click)="checked = !checked">
          <span>Select Options</span>
          <i
            mznIcon
            mznRotate
            [in]="checked"
            [degrees]="degrees"
            [duration]="duration"
            [easing]="easing"
            [icon]="ChevronUpIcon"
          ></i>
        </button>
      </div>
    </div>
  `,
})
class RotateStoryComponent implements OnChanges {
  @Input() degrees = 180;
  @Input() durationEnter: MotionDurationType = 'fast';
  @Input() easingEnter: MotionEasingType = 'standard';

  readonly ChevronUpIcon = ChevronUpIcon;
  checked = false;
  duration: number = MOTION_DURATION.fast;
  easing: string = MOTION_EASING.standard;

  ngOnChanges(): void {
    this.duration = MOTION_DURATION[this.durationEnter];
    this.easing = MOTION_EASING[this.easingEnter];
  }
}

// ─── Stories ──────────────────────────────────────

export default {
  title: 'Motion/Transition',
  decorators: [
    moduleMetadata({
      imports: [BrowserAnimationsModule],
    }),
  ],
  argTypes: {
    duration: {
      description:
        'The duration of the transition, in milliseconds. Can be a single number or an object with `enter` and `exit` keys.',
      table: {
        type: { summary: 'number | { enter?: number; exit?: number }' },
        defaultValue: { summary: 'MOTION_DURATION.moderate' },
      },
      control: false,
    },
    easing: {
      description:
        'The timing function of the transition. Can be a single string or an object with `enter` and `exit` keys.',
      table: {
        type: { summary: 'string | { enter?: string; exit?: string }' },
        defaultValue: { summary: 'MOTION_EASING.standard' },
      },
      control: false,
    },
    in: {
      description:
        'The flag to trigger toggling transition between `enter` and `exit` state.',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
      control: false,
    },
    keepMount: {
      description: 'Whether to keep mounting the child if exited.',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
      control: false,
    },
    lazyMount: {
      description: 'Whether to mount the child at the first time entering.',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'true' },
      },
      control: false,
    },
    delay: {
      description:
        'The delay of the transition, in milliseconds. Can be a single number or an object with `enter` and `exit` keys.',
      table: {
        type: { summary: 'number | { enter?: number; exit?: number }' },
        defaultValue: { summary: '0' },
      },
      control: false,
    },
  },
} satisfies Meta;

type Story = StoryObj;

export const FadeStory: Story = {
  name: 'Fade',
  decorators: [moduleMetadata({ imports: [FadeStoryComponent] })],
  args: defaultArgs,
  argTypes: defaultArgTypes,
  render: (args) => ({
    props: args,
    template: `
      <story-fade
        [durationEnter]="durationEnter"
        [durationExit]="durationExit"
        [easingEnter]="easingEnter"
        [easingExit]="easingExit"
      />
    `,
  }),
};

export const ScaleStory: Story = {
  name: 'Scale',
  decorators: [moduleMetadata({ imports: [ScaleStoryComponent] })],
  args: {
    ...defaultArgs,
    transformOrigin: 'initial',
  },
  argTypes: {
    ...defaultArgTypes,
    transformOrigin: {
      control: { type: 'text' as const },
      description:
        'The transform-origin CSS value applied to the scaled element.',
      table: { defaultValue: { summary: 'initial' } },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <story-scale
        [durationEnter]="durationEnter"
        [durationExit]="durationExit"
        [easingEnter]="easingEnter"
        [easingExit]="easingExit"
        [transformOrigin]="transformOrigin"
      />
    `,
  }),
};

export const CollapseStory: Story = {
  name: 'Collapse',
  decorators: [moduleMetadata({ imports: [CollapseStoryComponent] })],
  args: {
    collapsedHeight: 0,
  },
  argTypes: {
    collapsedHeight: {
      control: { type: 'text' as const },
      description:
        'The height of the container while collapsed. Set to a non-zero value (e.g. "48px") to keep partial content visible.',
      table: { defaultValue: { summary: '0' } },
    },
  },
  render: (args) => ({
    props: args,
    template: `<story-collapse [collapsedHeight]="collapsedHeight" />`,
  }),
};

export const TranslateStory: Story = {
  name: 'Translate',
  decorators: [moduleMetadata({ imports: [TranslateStoryComponent] })],
  args: {
    ...defaultArgs,
    from: 'top',
  },
  argTypes: {
    ...defaultArgTypes,
    from: {
      options: translateFrom,
      control: { type: 'select' as const },
      description: 'The position the element enters from.',
      table: { defaultValue: { summary: 'top' } },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <story-translate
        [durationEnter]="durationEnter"
        [durationExit]="durationExit"
        [easingEnter]="easingEnter"
        [easingExit]="easingExit"
        [from]="from"
      />
    `,
  }),
};

export const SlideStory: Story = {
  name: 'Slide',
  decorators: [moduleMetadata({ imports: [SlideStoryComponent] })],
  args: defaultArgs,
  argTypes: defaultArgTypes,
  render: (args) => ({
    props: args,
    template: `
      <story-slide
        [durationEnter]="durationEnter"
        [durationExit]="durationExit"
        [easingEnter]="easingEnter"
        [easingExit]="easingExit"
      />
    `,
  }),
};

export const RotateStory: Story = {
  name: 'Rotate',
  decorators: [moduleMetadata({ imports: [RotateStoryComponent] })],
  args: {
    durationEnter: 'fast' as MotionDurationType,
    easingEnter: 'standard' as MotionEasingType,
    degrees: 180,
  },
  argTypes: {
    durationEnter: {
      options: durations,
      control: { type: 'select' as const },
      description: 'Duration of the rotation transition.',
      table: { defaultValue: { summary: 'fast' } },
    },
    easingEnter: {
      options: easings,
      control: { type: 'select' as const },
      description: 'Easing function of the rotation transition.',
      table: { defaultValue: { summary: 'standard' } },
    },
    degrees: {
      control: { type: 'number' as const },
      description: 'The rotation degrees when `in` is true.',
      table: { defaultValue: { summary: '180' } },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <story-rotate
        [degrees]="degrees"
        [durationEnter]="durationEnter"
        [easingEnter]="easingEnter"
      />
    `,
  }),
};
