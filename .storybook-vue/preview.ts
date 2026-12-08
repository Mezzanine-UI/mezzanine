import type { Preview } from '@storybook/vue3-vite';
import './global.scss';

const preview: Preview = {
  parameters: {
    docs: {},
    backgrounds: {
      grid: {
        disable: false,
      },
      disabled: true,
    },
    controls: {
      sort: 'requiredFirst',
    },
  },
};

export default preview;
