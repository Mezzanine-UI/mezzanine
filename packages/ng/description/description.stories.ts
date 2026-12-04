import { Meta, StoryObj, moduleMetadata } from '@storybook/angular';
import { QuestionOutlineIcon } from '@mezzanine-ui/icons';
import { MznBadge } from '@mezzanine-ui/ng/badge';
import { MznButton } from '@mezzanine-ui/ng/button';
import { MznProgress } from '@mezzanine-ui/ng/progress';
import { MznTag } from '@mezzanine-ui/ng/tag';
import { MznTypography } from '@mezzanine-ui/ng/typography';
import { MznDescription } from './description.component';
import { MznDescriptionContent } from './description-content.component';
import { MznDescriptionGroup } from './description-group.component';

export default {
  title: 'Data Display/Description/Description',
  decorators: [
    moduleMetadata({
      imports: [
        MznDescription,
        MznDescriptionContent,
        MznDescriptionGroup,
        MznBadge,
        MznButton,
        MznProgress,
        MznTag,
        MznTypography,
      ],
    }),
  ],
} satisfies Meta;

type Story = StoryObj;

export const Playground: Story = {
  render: () => ({
    props: { questionOutlineIcon: QuestionOutlineIcon },
    template: `
      <div style="width: 280px; display: flex; flex-direction: column; gap: 32px;">
        <div>
          <h3 mznTypography variant="h3" style="margin-bottom: 8px;">Normal</h3>
          <div mznDescription title="訂購日期" widthType="narrow">
            <span mznDescriptionContent>2025-11-03</span>
          </div>
        </div>
        <div>
          <h3 mznTypography variant="h3" style="margin-bottom: 8px;">Badge</h3>
          <div mznDescription size="main" title="訂單狀態" widthType="narrow">
            <div mznBadge variant="dot-success" text="已訂購"></div>
          </div>
          <div mznDescription size="sub" title="訂單狀態" widthType="narrow">
            <div mznBadge variant="dot-success" text="已訂購"></div>
          </div>
        </div>
        <div>
          <h3 mznTypography variant="h3" style="margin-bottom: 8px;">Button</h3>
          <div mznDescription title="訂單連結" widthType="narrow">
            <button mznButton variant="base-text-link" size="sub">連結</button>
          </div>
        </div>
        <div>
          <h3 mznTypography variant="h3" style="margin-bottom: 8px;">Progress</h3>
          <div mznDescription title="訂單進度" widthType="narrow">
            <div mznProgress [percent]="80" type="percent" ></div>
          </div>
        </div>
        <div>
          <h3 mznTypography variant="h3" style="margin-bottom: 8px;">Tags</h3>
          <div mznDescription title="訂單標籤" widthType="narrow">
            <div style="display: flex; flex-wrap: wrap; gap: 4px;">
              <span mznTag label="快速" ></span>
              <span mznTag label="冷藏" ></span>
              <span mznTag label="特價" ></span>
            </div>
          </div>
        </div>
        <div>
          <h3 mznTypography variant="h3" style="margin-bottom: 8px;">Vertical</h3>
          <div mznDescription
            orientation="vertical"
            title="訂購日期"
            [icon]="questionOutlineIcon"
            tooltip="tooltip"
            tooltipPlacement="top-start"
          >
            <span mznDescriptionContent>2025-11-03</span>
          </div>
        </div>
      </div>
    `,
  }),
};
