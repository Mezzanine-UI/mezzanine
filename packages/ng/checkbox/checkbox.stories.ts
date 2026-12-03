import { Component } from '@angular/core';
import { Meta, StoryObj, moduleMetadata } from '@storybook/angular';
import { FormsModule } from '@angular/forms';
import { MznCheckbox } from './checkbox.component';
import { MznTag } from '@mezzanine-ui/ng/tag';
import { MznTypography } from '@mezzanine-ui/ng/typography';

export default {
  title: 'Data Entry/Checkbox',
  decorators: [
    moduleMetadata({
      imports: [MznCheckbox, FormsModule, MznTag, MznTypography],
    }),
  ],
} satisfies Meta;

type Story = StoryObj;

export const Playground: Story = {
  argTypes: {
    description: {
      control: { type: 'text' },
      description: 'The description text displayed below the label',
    },
    disabled: {
      control: { type: 'boolean' },
      description: 'Whether the checkbox is disabled',
    },
    indeterminate: {
      control: { type: 'boolean' },
      description: 'Whether the checkbox is in indeterminate state',
    },
    mode: {
      options: ['default', 'chip'],
      control: { type: 'select' },
      description: 'The mode of checkbox',
    },
    severity: {
      options: ['info', 'error'],
      control: { type: 'select' },
      description:
        'Visual severity: info for hint state, error for error state',
    },
    size: {
      options: ['main', 'sub', 'minor'],
      control: { type: 'select' },
      description:
        'The size of checkbox. In chip mode, "minor" is also available.',
    },
    withEditInput: {
      control: { type: 'boolean' },
      description:
        'Whether to show an editable input when the checkbox is checked',
    },
  },
  args: {
    checked: false,
    description: 'Supporting text',
    disabled: false,
    id: 'playground-checkbox',
    indeterminate: false,
    label: 'Checkbox Label',
    mode: 'default',
    name: 'playground-checkbox',
    severity: 'info',
    size: 'main',
    value: 'checkbox-value',
    withEditInput: false,
  },
  render: (args) => ({
    props: {
      ...args,
    },
    template: `
      <div mznCheckbox
        [checked]="checked"
        [description]="description"
        [disabled]="disabled"
        [id]="id"
        [indeterminate]="indeterminate"
        [label]="label"
        [mode]="mode"
        [name]="name"
        [severity]="severity"
        [size]="size"
        [value]="value"
        [withEditInput]="withEditInput"
      ></div>
    `,
  }),
};

export const Severity: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    template: `
      <div style="display: flex; gap: 36px; align-items: flex-start;">
        <div style="display: flex; flex-direction: column; gap: 8px; width: 33%; padding: 32px; background-color: #F3F4F6;">
          <span mznTag type="static" label="Default mode" size="main"></span>
          <div style="display: flex; flex-direction: column; justify-content: flex-start; align-items: flex-start; gap: 16px; margin-top: 8px;">
            <div style="display: flex; flex-direction: column; width: 100%; margin-bottom: 16px;">
              <p mznTypography variant="body">Info:</p>
              <div mznCheckbox id="severity-default-info" label="Info checkbox" name="severity-default-info" severity="info"></div>
            </div>
            <div style="display: flex; flex-direction: column; width: 100%; margin-bottom: 16px;">
              <p mznTypography variant="body">Error:</p>
              <div mznCheckbox id="severity-default-error" label="Error checkbox" name="severity-default-error" severity="error"></div>
            </div>
          </div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px; width: 33%; padding: 32px; background-color: #F3F4F6;">
          <span mznTag type="static" label="Chip mode" size="main"></span>
          <div style="display: flex; flex-direction: column; justify-content: flex-start; align-items: flex-start; gap: 16px; margin-top: 8px;">
            <div style="display: flex; flex-direction: column; width: 100%; margin-bottom: 16px;">
              <p mznTypography variant="body">Info:</p>
              <div mznCheckbox id="severity-chip-info" label="Info chip" mode="chip" name="severity-chip-info" severity="info"></div>
            </div>
            <div style="display: flex; flex-direction: column; width: 100%; margin-bottom: 16px;">
              <p mznTypography variant="body">Error:</p>
              <div mznCheckbox id="severity-chip-error" label="Error chip" mode="chip" name="severity-chip-error" severity="error"></div>
            </div>
          </div>
        </div>
      </div>
    `,
  }),
};

@Component({
  selector: 'story-checkbox-state',
  standalone: true,
  imports: [FormsModule, MznCheckbox, MznTag, MznTypography],
  template: `
    <p>Check</p>
    <div style="display: flex; gap: 36px; align-items: flex-start;">
      <div
        style="display: flex; flex-direction: column; gap: 8px; width: 33%; padding: 32px; background-color: #F3F4F6;"
      >
        <span mznTag type="static" label="Main" size="main"></span>
        <div
          style="display: flex; flex-direction: column; justify-content: flex-start; align-items: flex-start; gap: 16px; margin-top: 8px;"
        >
          <div
            style="display: flex; flex-direction: column; width: 100%; margin-bottom: 16px;"
          >
            <p mznTypography variant="body">Normal:</p>
            <div
              mznCheckbox
              [(ngModel)]="mainNormal"
              id="state-main-1"
              name="state-main-1"
              value="main-1"
              description="Supporting text"
              >Checkbox Label</div
            >
          </div>
          <div
            style="display: flex; flex-direction: column; width: 100%; margin-bottom: 16px;"
          >
            <p mznTypography variant="body">Checked:</p>
            <div
              mznCheckbox
              [(ngModel)]="mainChecked"
              id="state-main-2"
              name="state-main-2"
              value="main-2"
              description="Supporting text"
              >Checkbox Label</div
            >
          </div>
          <div
            style="display: flex; flex-direction: column; width: 100%; margin-bottom: 16px;"
          >
            <p mznTypography variant="body">Indeterminate:</p>
            <div
              mznCheckbox
              id="state-main-indeterminate"
              name="state-main-indeterminate"
              [indeterminate]="true"
              description="Supporting text"
              >Checkbox Label</div
            >
          </div>
          <div
            style="display: flex; flex-direction: column; width: 100%; margin-bottom: 16px;"
          >
            <p mznTypography variant="body">Disabled:</p>
            <div
              mznCheckbox
              id="state-main-3"
              name="state-main-3"
              value="main-3"
              [disabled]="true"
              description="Supporting text"
              >Checkbox Label</div
            >
          </div>
          <div
            style="display: flex; flex-direction: column; width: 100%; margin-bottom: 16px;"
          >
            <p mznTypography variant="body">With editable input:</p>
            <div
              mznCheckbox
              [(ngModel)]="mainEditInput"
              id="state-main-4"
              name="state-main-4"
              value="main-4"
              description="Supporting text"
              [withEditInput]="true"
              >Checkbox Label</div
            >
          </div>
        </div>
      </div>
      <div
        style="display: flex; flex-direction: column; gap: 8px; width: 33%; padding: 32px; background-color: #F3F4F6;"
      >
        <span mznTag type="static" label="Sub" size="main"></span>
        <div
          style="display: flex; flex-direction: column; justify-content: flex-start; align-items: flex-start; gap: 16px; margin-top: 8px;"
        >
          <div
            style="display: flex; flex-direction: column; width: 100%; margin-bottom: 16px;"
          >
            <p mznTypography variant="body">Normal:</p>
            <div
              mznCheckbox
              [(ngModel)]="subNormal"
              id="state-sub-1"
              name="state-sub-1"
              value="sub-1"
              size="sub"
              description="Supporting text"
              >Checkbox Label</div
            >
          </div>
          <div
            style="display: flex; flex-direction: column; width: 100%; margin-bottom: 16px;"
          >
            <p mznTypography variant="body">Checked:</p>
            <div
              mznCheckbox
              [(ngModel)]="subChecked"
              id="state-sub-2"
              name="state-sub-2"
              value="sub-2"
              size="sub"
              description="Supporting text"
              >Checkbox Label</div
            >
          </div>
          <div
            style="display: flex; flex-direction: column; width: 100%; margin-bottom: 16px;"
          >
            <p mznTypography variant="body">Indeterminate:</p>
            <div
              mznCheckbox
              id="state-sub-indeterminate"
              name="state-sub-indeterminate"
              [indeterminate]="true"
              size="sub"
              description="Supporting text"
              >Checkbox Label</div
            >
          </div>
          <div
            style="display: flex; flex-direction: column; width: 100%; margin-bottom: 16px;"
          >
            <p mznTypography variant="body">Disabled:</p>
            <div
              mznCheckbox
              id="state-sub-disabled"
              name="state-sub-disabled"
              [disabled]="true"
              size="sub"
              description="Supporting text"
              >Checkbox Label</div
            >
          </div>
          <div
            style="display: flex; flex-direction: column; width: 100%; margin-bottom: 16px;"
          >
            <p mznTypography variant="body">With editable input:</p>
            <div
              mznCheckbox
              [(ngModel)]="subEditInput"
              id="state-sub-4"
              name="state-sub-4"
              value="sub-4"
              description="Supporting text"
              [withEditInput]="true"
              >Checkbox Label</div
            >
          </div>
        </div>
      </div>
    </div>
    <p>Checkbox in Chip mode</p>
    <div style="display: flex; gap: 36px; align-items: flex-start;">
      <div
        style="display: flex; flex-direction: column; gap: 8px; width: 33%; padding: 32px; background-color: #F3F4F6;"
      >
        <span mznTag type="static" label="Chip Main" size="main"></span>
        <div
          style="display: flex; flex-direction: column; justify-content: flex-start; align-items: flex-start; gap: 16px; margin-top: 8px;"
        >
          <div
            style="display: flex; flex-direction: column; width: 100%; margin-bottom: 16px;"
          >
            <p mznTypography variant="body">Normal:</p>
            <div
              mznCheckbox
              id="state-chip-1"
              name="state-chip-1"
              mode="chip"
              description="Supporting text"
              >Checkbox Label</div
            >
          </div>
          <div
            style="display: flex; flex-direction: column; width: 100%; margin-bottom: 16px;"
          >
            <p mznTypography variant="body">Checked:</p>
            <div
              mznCheckbox
              id="state-chip-2"
              name="state-chip-2"
              mode="chip"
              [checked]="true"
              description="Supporting text"
              >Checkbox Label</div
            >
          </div>
          <div
            style="display: flex; flex-direction: column; width: 100%; margin-bottom: 16px;"
          >
            <p mznTypography variant="body">Disabled:</p>
            <div
              mznCheckbox
              id="state-chip-3"
              name="state-chip-3"
              mode="chip"
              [disabled]="true"
              description="Supporting text"
              >Checkbox Label</div
            >
          </div>
        </div>
      </div>
      <div
        style="display: flex; flex-direction: column; gap: 8px; width: 33%; padding: 32px; background-color: #F3F4F6;"
      >
        <span mznTag type="static" label="Chip Sub" size="main"></span>
        <div
          style="display: flex; flex-direction: column; justify-content: flex-start; align-items: flex-start; gap: 16px; margin-top: 8px;"
        >
          <div
            style="display: flex; flex-direction: column; width: 100%; margin-bottom: 16px;"
          >
            <p mznTypography variant="body">Normal:</p>
            <div
              mznCheckbox
              id="state-chip-sub-1"
              name="state-chip-sub-1"
              mode="chip"
              size="sub"
              description="Supporting text"
              >Checkbox Label</div
            >
          </div>
          <div
            style="display: flex; flex-direction: column; width: 100%; margin-bottom: 16px;"
          >
            <p mznTypography variant="body">Checked:</p>
            <div
              mznCheckbox
              id="state-chip-sub-2"
              name="state-chip-sub-2"
              mode="chip"
              size="sub"
              [checked]="true"
              description="Supporting text"
              >Checkbox Label</div
            >
          </div>
          <div
            style="display: flex; flex-direction: column; width: 100%; margin-bottom: 16px;"
          >
            <p mznTypography variant="body">Disabled:</p>
            <div
              mznCheckbox
              id="state-chip-sub-3"
              name="state-chip-sub-3"
              mode="chip"
              size="sub"
              [disabled]="true"
              description="Supporting text"
              >Checkbox Label</div
            >
          </div>
        </div>
      </div>
      <div
        style="display: flex; flex-direction: column; gap: 8px; width: 33%; padding: 32px; background-color: #F3F4F6;"
      >
        <span mznTag type="static" label="Chip Minor" size="main"></span>
        <div
          style="display: flex; flex-direction: column; justify-content: flex-start; align-items: flex-start; gap: 16px; margin-top: 8px;"
        >
          <div
            style="display: flex; flex-direction: column; width: 100%; margin-bottom: 16px;"
          >
            <p mznTypography variant="body">Normal:</p>
            <div
              mznCheckbox
              id="state-chip-minor-1"
              name="state-chip-minor-1"
              mode="chip"
              size="minor"
              description="Supporting text"
              >Checkbox Label</div
            >
          </div>
          <div
            style="display: flex; flex-direction: column; width: 100%; margin-bottom: 16px;"
          >
            <p mznTypography variant="body">Checked:</p>
            <div
              mznCheckbox
              id="state-chip-minor-2"
              name="state-chip-minor-2"
              mode="chip"
              size="minor"
              [checked]="true"
              description="Supporting text"
              >Checkbox Label</div
            >
          </div>
          <div
            style="display: flex; flex-direction: column; width: 100%; margin-bottom: 16px;"
          >
            <p mznTypography variant="body">Disabled:</p>
            <div
              mznCheckbox
              id="state-chip-minor-3"
              name="state-chip-minor-3"
              mode="chip"
              size="minor"
              [disabled]="true"
              description="Supporting text"
              >Checkbox Label</div
            >
          </div>
        </div>
      </div>
    </div>
  `,
})
class StateDemoComponent {
  mainNormal = false;
  mainChecked = true;
  mainEditInput = false;
  subNormal = false;
  subChecked = true;
  subEditInput = false;
}

export const State: Story = {
  parameters: { controls: { disable: true } },
  decorators: [moduleMetadata({ imports: [StateDemoComponent] })],
  render: () => ({
    template: `<story-checkbox-state />`,
  }),
};

@Component({
  selector: 'story-checkbox-with-form',
  standalone: true,
  imports: [FormsModule, MznCheckbox, MznTypography],
  template: `
    <form
      (ngSubmit)="onSubmit()"
      style="display: flex; flex-direction: column; gap: 16px; padding: 24px; border: 1px solid #e5e7eb; border-radius: 8px; max-width: 400px;"
    >
      <p mznTypography variant="body">簡單表單範例</p>
      <div
        mznCheckbox
        [(ngModel)]="agreeToTerms"
        id="form-agree-to-terms"
        label="我同意服務條款"
        name="agreeToTerms"
      ></div>
      <div
        mznCheckbox
        [(ngModel)]="subscribeNewsletter"
        description="訂閱我們的電子報以獲得最新消息"
        id="form-subscribe-newsletter"
        label="訂閱電子報"
        name="subscribeNewsletter"
      ></div>
      <button
        style="padding: 8px 16px; background-color: #3b82f6; color: white; border: none; border-radius: 4px; cursor: pointer; margin-top: 8px;"
        type="submit"
        >提交</button
      >
    </form>
  `,
})
class WithFormDemoComponent {
  agreeToTerms = false;
  subscribeNewsletter = false;

  onSubmit(): void {
    // eslint-disable-next-line no-console
    console.log('Form submitted:', {
      agreeToTerms: this.agreeToTerms,
      subscribeNewsletter: this.subscribeNewsletter,
    });
  }
}

export const WithForm: Story = {
  parameters: { controls: { disable: true } },
  decorators: [moduleMetadata({ imports: [WithFormDemoComponent] })],
  render: () => ({
    template: `<story-checkbox-with-form />`,
  }),
};

@Component({
  selector: 'story-checkbox-editable-form',
  standalone: true,
  imports: [FormsModule, MznCheckbox, MznTypography],
  template: `
    <form
      (ngSubmit)="onSubmit()"
      style="display: flex; flex-direction: column; gap: 16px; padding: 24px; border: 1px solid #e5e7eb; border-radius: 8px; max-width: 500px;"
    >
      <p mznTypography variant="body">表單整合範例</p>
      <p mznTypography variant="body" color="text-neutral">
        選擇「其他」選項後，需要填寫自訂內容才能提交。
      </p>
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <div
          mznCheckbox
          [(ngModel)]="option1"
          [ngModelOptions]="{ standalone: true }"
          id="form-option-1"
          label="選項 1"
          name="options"
          value="option1"
        ></div>
        <div
          mznCheckbox
          [(ngModel)]="option2"
          [ngModelOptions]="{ standalone: true }"
          id="form-option-2"
          label="選項 2"
          name="options"
          value="option2"
        ></div>
        <div
          mznCheckbox
          [(ngModel)]="otherChecked"
          [ngModelOptions]="{ standalone: true }"
          id="form-other"
          label="其他"
          name="options"
          value="other"
          [withEditInput]="true"
          [editableInput]="{ value: otherOption }"
          (editableInputChange)="otherOption = $event"
        ></div>
      </div>
      @if (otherChecked && !otherOption) {
        <p mznTypography variant="caption" color="text-error">
          請輸入其他選項的內容
        </p>
      }
      <button
        style="padding: 8px 16px; background-color: #3b82f6; color: white; border: none; border-radius: 4px; cursor: pointer; margin-top: 8px;"
        type="submit"
        [disabled]="otherChecked && !otherOption"
      >
        提交
      </button>
    </form>
  `,
})
class WithEditableInputAndFormDemoComponent {
  option1 = false;
  option2 = false;
  otherChecked = false;
  otherOption = '';

  onSubmit(): void {
    // eslint-disable-next-line no-console
    console.log('Form submitted:', {
      option1: this.option1,
      option2: this.option2,
      otherChecked: this.otherChecked,
      otherOption: this.otherOption,
    });
  }
}

export const WithEditableInputAndForm: Story = {
  parameters: { controls: { disable: true } },
  decorators: [
    moduleMetadata({ imports: [WithEditableInputAndFormDemoComponent] }),
  ],
  render: () => ({
    template: `<story-checkbox-editable-form />`,
  }),
};
