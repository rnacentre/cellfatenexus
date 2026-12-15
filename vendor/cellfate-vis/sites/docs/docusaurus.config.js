import prismLightTheme from './src/pages/_prism-light-theme.js';
import prismDarkTheme from './src/pages/_prism-dark-theme.js';
export default {
  title: 'Visual simulation platform',
  tagline: 'Visual integration tool for exploration of spatial single cell experiments',
  url: 'http://vitessce.io',
  baseUrl: process.env.VITESSCE_DOCS_BASE_URL || '/',
  onBrokenLinks: 'warn',
  onBrokenMarkdownLinks: 'warn',
  favicon: 'img/favicon.ico',
  trailingSlash: true,
  organizationName: 'vitessce', // Usually your GitHub org/user name.
  projectName: 'vitessce', // Usually your repo name.
  themes: ['@docusaurus/theme-live-codeblock'],
  themeConfig: {
    colorMode: {
      defaultMode: 'light',
      respectPrefersColorScheme: false,
      disableSwitch: true,
    },
    prism: {
      additionalLanguages: ['bash', 'diff', 'json'],
      theme: prismLightTheme,
      darkTheme: prismDarkTheme,
    },
    navbar: {
      title: 'Visual simulation platform',
      logo: {
        href: '/',
        alt: 'Visual simulation platform',
        src: 'img/logo-v.png',
      },
      items: [
        {
          to: 'examples',
          label: 'Examples',
          position: 'left',
        },
        {
          href: '/#?edit=true',
          label: 'App',
          position: 'left',
        },
        /* Hidden for now:
        {
          type: 'doc',
          docId: 'introduction',
          label: 'Docs',
          position: 'left',
        },
        {
          type: 'doc',
          docId: 'tutorials',
          label: 'Tutorials',
          position: 'left',
        },
        {
          href: 'https://python-docs.vitessce.io/',
          label: 'Python',
          position: 'left',
        },
        {
          href: 'https://r-docs.vitessce.io/',
          label: 'R',
          position: 'left',
        },
        {
          to: 'blog',
          label: 'Blog',
          position: 'left',
        },
        */
        {
          href: '/#?edit=true',
          label: 'Open app',
          position: 'right',
          className: 'navbar-button navbar-button--primary',
        },
      ],
    },
    footer: {
      links: [
        {
          title: 'Ecosystem',
          items: [
            {
              label: 'JavaScript',
              to: 'docs',
            },
            {
              label: 'Python',
              href: 'https://github.com/vitessce/vitessce-python',
            },
            {
              label: 'R',
              href: 'https://github.com/vitessce/vitessceR',
            },
          ],
        },
        {
          title: 'Built with',
          items: [
            {
              label: 'Viv',
              href: 'http://viv.gehlenborglab.org/',
            },
            {
              label: 'HiGlass',
              href: 'http://higlass.io',
            },
          ],
        },
      ],
    },
  },
  presets: [
    [
      '@docusaurus/preset-classic',
      {
        docs: {
          sidebarPath: './sidebars.js',
          editUrl: 'https://github.com/vitessce/vitessce/edit/main/sites/docs/',
          showLastUpdateTime: false,
        },
        blog: {
          showReadingTime: true,
        },
        theme: {
          customCss: [
            './src/css/custom.css',
            // TODO(monorepo)
            //require.resolve('../dist/esm/index.css'),
          ],
        },
      },
    ],
  ],
  plugins: [
    './plugins/vitessce-plugin',
    './plugins/monaco-editor-plugin',
    //path.resolve(__dirname, 'plugins', 'vitessce-plugin'),
  ],
  // Analytics disabled for local deployment.
  // scripts: [
  //   {
  //     src: "https://www.googletagmanager.com/gtag/js?id=UA-96954979-2",
  //     async: true,
  //   }
  // ],
  // clientModules: [
  //   './analytics.js',
  // ],
};
