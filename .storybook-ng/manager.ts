import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming/create';

const theme = create({
  base: 'dark',
  brandTitle: 'Mezzanine (Angular)',
  brandUrl: 'https://github.com/Mezzanine-UI/mezzanine',
});

addons.setConfig({
  theme,
  layout: {
    panelPosition: 'bottom',
  },
  sidebar: {
    showRoots: true,
  },
});
