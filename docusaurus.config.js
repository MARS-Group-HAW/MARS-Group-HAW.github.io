// @ts-check
// Note: type annotations allow type checking and IDEs autocompletion

// const lightCodeTheme = require('prism-react-renderer/themes/github');
// const darkCodeTheme = require('prism-react-renderer/themes/dracula');
const {themes} = require('prism-react-renderer');
const lightCodeTheme = themes.github;
const darkCodeTheme = themes.dracula;
// remark-math and rehype-katex are ES modules; on newer Node.js versions require() returns
// the module namespace, so fall back to its default export.
const mathModule = require('remark-math');
const katexModule = require('rehype-katex');
const math = mathModule.default ?? mathModule;
const katex = katexModule.default ?? katexModule;

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'MARS',
  tagline: 'Multi-Agent Research & Simulation',
  url: 'https://www.mars-group.org/',
  baseUrl: '/',
  onBrokenLinks: 'warn',
  favicon: 'img/favicon.ico',

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'mars-group-haw', // Usually your GitHub org/user name.
  projectName: 'MARS-Group-HAW.github.io', // Usually your repo name.

  // Even if you don't use internalization, you can use this field to set useful
  // metadata like html lang. For example, if your site is Chinese, you may want
  // to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          remarkPlugins: [math],
          rehypePlugins: [katex],
          sidebarPath: require.resolve('./sidebars.js'),
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
          editUrl:
            'https://github.com/MARS-Group-HAW/MARS-Group-HAW.github.io/edit/main/',
        },
        blog: {
          showReadingTime: true,
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
          editUrl:
            'https://github.com/MARS-Group-HAW/MARS-Group-HAW.github.io/edit/main/',
        },
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
      }),
    ],
  ],

  stylesheets: [
    {
      href: '/katex/katex.min.css',
      type: 'text/css',
    },
  ],

  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },
  themes: ['@docusaurus/theme-mermaid'],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      navbar: {
        title: 'MARS',
        logo: {
          alt: 'MARS GROUP Logo',
          src: 'img/MARS GROUP Icon.png',
          href: 'pathname:///index.html',
        },
        items: [
          {href: 'pathname:///research/', label: 'Research', position: 'left'},
          {href: 'pathname:///publications/', label: 'Publications', position: 'left'},
          {href: 'pathname:///framework/', label: 'Framework', position: 'left'},
          {href: 'pathname:///thesis-topics/', label: 'Thesis topics', position: 'left'},
          {href: 'pathname:///student-work/', label: 'Student work', position: 'left'},
          {href: 'pathname:///people/', label: 'Team', position: 'left'},
          {href: 'pathname:///contact/', label: 'Contact', position: 'right'},
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {label: 'Tutorial', to: '/docs/tutorial/intro'},
          {label: 'API', href: 'pathname:///docfx/index.html'},
          {label: 'GitHub', href: 'https://github.com/MARS-Group-HAW/'},
          {label: 'Imprint', to: '/imprint'},
        ],
        copyright: `Copyright © ${new Date().getFullYear()} MARS Group.`,
      },
      prism: {
        theme: lightCodeTheme,
        darkTheme: darkCodeTheme,
        additionalLanguages: ['csharp', 'csv', 'json'],
      },
      algolia: {
        // The application ID provided by Algolia
        appId: 'TCUX0F1UOS',

        // Public API key: it is safe to commit it
        apiKey: '09999c7643d183797c69da0ae8ab02ec',

        indexName: 'mars-group',

        // Optional: see doc section below
        contextualSearch: false,

        // Optional: Specify domains where the navigation should occur through window.location instead on history.push. Useful when our Algolia config crawls multiple documentation sites and we want to navigate with window.location.href to them.
        externalUrlRegex: 'mars-group\\.org/docfx/.*',

        // Optional: Replace parts of the item URLs from Algolia. Useful when using the same search index for multiple deployments using a different baseUrl. You can use regexp or string in the `from` param. For example: localhost:3000 vs myCompany.com/docs
        // replaceSearchResultPathname: {
        //   from: '/docs/', // or as RegExp: /\/docs\//
        //   to: '/',
        // },

        // Optional: Algolia search parameters
        searchParameters: {},

        // Optional: path for search page that enabled by default (`false` to disable it)
        searchPagePath: 'search',

        // Optional: whether the insights feature is enabled or not on Docsearch (`false` by default)
        insights: false,

        //... other Algolia params
      }
    }),
};

module.exports = config;
