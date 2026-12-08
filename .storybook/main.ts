import { createRequire } from 'node:module';
import type { StorybookConfig } from '@storybook/react-webpack5';
import { resolve, dirname, join } from 'path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));

const ROOT_PATH = resolve(here, '../');
const PACKAGES_PATH = resolve(ROOT_PATH, 'packages');
const SYSTEM_PATH = resolve(PACKAGES_PATH, 'system');
const CORE_PATH = resolve(PACKAGES_PATH, 'core');
const ICONS_PATH = resolve(PACKAGES_PATH, 'icons');

const config: StorybookConfig = {
  stories: ['../packages/react/src/**/*.@(mdx|stories.@(mjs|ts|tsx))'],

  addons: [
    getAbsolutePath('@storybook/addon-webpack5-compiler-babel'),
    getAbsolutePath('@storybook/addon-links'),
    getAbsolutePath('@storybook/addon-docs'),
  ],

  framework: getAbsolutePath('@storybook/react-webpack5'),

  webpackFinal: (config) => {
    if (config.resolve) {
      config.resolve.alias = {
        '@mezzanine-ui/system': resolve(SYSTEM_PATH, 'src'),
        '@mezzanine-ui/core': resolve(CORE_PATH, 'src'),
        '@mezzanine-ui/icons': resolve(ICONS_PATH, 'src'),
        // Force single React instance
        react: resolve(ROOT_PATH, 'node_modules/react'),
        'react-dom': resolve(ROOT_PATH, 'node_modules/react-dom'),
      };
    }

    if (config.module && config.module.rules) {
      config.module.rules.push({
        test: /\.scss$/,
        use: [
          'style-loader',
          'css-loader',
          'resolve-url-loader',
          { loader: 'sass-loader', options: { sourceMap: true } },
        ],
      });

      // Handle font files
      config.module.rules.push({
        test: /\.(woff|woff2|eot|ttf|otf)$/i,
        type: 'asset/resource',
        generator: {
          filename: 'fonts/[name][ext]',
        },
      });
    }

    return config;
  },

  features: {
    // Storybook 11 turns on server-side docgen (`docgenServer`) by default,
    // which changes how argTypes are inferred. The parity harness compares
    // React's argTypes against Vue's, so both stay on builder docgen until the
    // switch is made on purpose, in one step for both Storybooks.
    docgenServer: false,
  },

  typescript: {
    reactDocgen: 'react-docgen-typescript',
  },

  // Without this the sidebar falls back to the order the builder happens
  // to index files in — webpack's path order here, Vite's module graph in
  // `.storybook-vue`, which is no order at all. Sorting explicitly keeps
  // the Storybooks comparable and survives a file being moved.
  // `includeNames` stays at its default, so this orders sections and
  // components only and leaves each component's stories as declared.
  storySorts: [
    {
      method: 'alphabetical',
      order: [
        'Foundation',
        'Motion',
        'Navigation',
        'Data Entry',
        'Data Display',
        'Feedback',
        'Others',
        'Internal',
        'V1',
      ],
    },
  ],
};

export default config;

function getAbsolutePath(value: string): any {
  return dirname(require.resolve(join(value, 'package.json')));
}
