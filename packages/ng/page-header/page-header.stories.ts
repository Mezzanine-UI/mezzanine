import { Meta, StoryObj, moduleMetadata } from '@storybook/angular';
import { ChevronLeftIcon, MenuIcon } from '@mezzanine-ui/icons';
import { DropdownOption } from '@mezzanine-ui/core/dropdown';
import { MznPageHeader } from './page-header.component';
import { MznBreadcrumb } from '@mezzanine-ui/ng/breadcrumb';
import { MznContentHeader } from '@mezzanine-ui/ng/content-header';
import { MznDropdown } from '@mezzanine-ui/ng/dropdown';
import { MznButton, MznButtonGroup } from '@mezzanine-ui/ng/button';
import { MznIcon } from '@mezzanine-ui/ng/icon';

export default {
  title: 'Navigation/PageHeader',
  decorators: [
    moduleMetadata({
      imports: [
        MznPageHeader,
        MznBreadcrumb,
        MznContentHeader,
        MznButton,
        MznButtonGroup,
        MznDropdown,
        MznIcon,
      ],
    }),
  ],
} satisfies Meta;

type Story = StoryObj;

export const Default: Story = {
  render: () => ({
    props: {
      ChevronLeftIcon,
      MenuIcon,
      breadcrumbItems: [
        { name: 'Home', href: '/' },
        { name: 'Category', href: '/category' },
        { name: 'Detail', href: '/detail' },
        { name: 'History', href: '/history' },
      ],
      menuOpen: false,
      menuOptions: [
        { id: '1', name: 'Option 1' },
        { id: '2', name: 'Option 2' },
      ] satisfies DropdownOption[],
    },
    template: `
      <div style="display: grid; gap: 24px;">
        <div>
          <header mznPageHeader>
            <nav mznBreadcrumb [items]="breadcrumbItems" ></nav>

            <header mznContentHeader title="Page Title" description="This is a Description.">
              <a contentHeaderBackButton href="./" title="back">
                <span mznButton variant="base-tertiary" size="sub" iconType="icon-only" aria-label="Back"><i mznIcon [icon]="ChevronLeftIcon" [size]="16"></i></span>
              </a>

              <div mznButtonGroup contentHeaderActions>
                <button mznButton variant="base-secondary">Secondary</button>
                <button mznButton>Primary</button>
              </div>
              <div contentHeaderUtilities style="display: contents">
                <div mznDropdown [anchor]="menuAnchor" [open]="menuOpen" [options]="menuOptions" placement="bottom-end" (close)="menuOpen = false" (select)="menuOpen = false" (visibilityChange)="menuOpen = $event">
                  <button #menuAnchor mznButton variant="base-secondary" iconType="icon-only" (click)="menuOpen = !menuOpen"><i mznIcon [icon]="MenuIcon" [size]="16"></i></button>
                </div>
              </div>
            </header>
          </header>
        </div>
      </div>
    `,
  }),
};
