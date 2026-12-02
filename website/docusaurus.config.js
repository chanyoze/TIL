// @ts-check
// See: https://docusaurus.io/docs/api/docusaurus-config

import {createRequire} from 'module';
import tilPrismTheme from './src/theme/tilPrismTheme.js';

const require = createRequire(import.meta.url);
const remarkTilShape = require('./plugins/remark-til-shape.js');

// 맨 윗단 카테고리 → 아이콘 (sidebarItemsGenerator 에서 customProps 로 넣는다)
const TOP_ICON = {TIL: 'cal', 회고: 'hist', 개발노트: 'code', 프로젝트: 'folder', 'AI 공부': 'book'};

function countDocs(items) {
  let n = 0;
  for (const it of items) {
    if (it.type === 'doc') n++;
    else if (it.type === 'category') n += countDocs(it.items);
  }
  return n;
}

// 카테고리마다 글 수 · (맨 윗단은) 아이콘. TIL 은 월 · 날짜를 최신이 위로
function decorate(items, depth, inTil) {
  return items.map((it) => {
    if (it.type !== 'category') return it;
    const til = inTil || (depth === 0 && it.label === 'TIL');
    let children = decorate(it.items, depth + 1, til);
    if (til) children = [...children].reverse();
    return {
      ...it,
      items: children,
      customProps: {
        ...(it.customProps || {}),
        count: countDocs(it.items),
        ...(depth === 0 && TOP_ICON[it.label] ? {icon: TOP_ICON[it.label]} : {}),
      },
    };
  });
}

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: '이찬호 노트',
  tagline: '일하며 배운 것을 다시 찾으려고 적는 기술일지',
  favicon: 'img/favicon.png',

  future: {
    v4: true,
  },

  markdown: {
    mermaid: true,
    // .md = CommonMark(레거시 일반 마크다운 허용: <br>, {}, <details> 등), .mdx = MDX(부품 쓰는 글)
    format: 'detect',
    hooks: {
      onBrokenMarkdownImages: 'warn',
      onBrokenMarkdownLinks: 'warn',
    },
  },

  // 배포 URL: https://chanyoze.github.io/TIL/
  url: 'https://chanyoze.github.io',
  baseUrl: '/TIL/',
  organizationName: 'chanyoze',
  projectName: 'TIL',

  onBrokenLinks: 'warn',

  i18n: {
    defaultLocale: 'ko',
    locales: ['ko'],
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          path: '../vault',
          routeBasePath: 'docs',
          sidebarPath: './sidebars.js',
          // 「원문(md) 보기」 — GitHub blob 주소
          editUrl: 'https://github.com/chanyoze/TIL/blob/main/vault/',
          beforeDefaultRemarkPlugins: [remarkTilShape],
          async sidebarItemsGenerator({defaultSidebarItemsGenerator, ...args}) {
            const items = await defaultSidebarItemsGenerator(args);
            // 소개(intro)는 `// 고정` 에 따로 둔다
            const rest = items.filter((it) => !(it.type === 'doc' && it.id === 'intro'));
            return decorate(rest, 0, false);
          },
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],

  plugins: [
    './plugins/til-index',
    './plugins/til-head',
  ],

  themes: ['@docusaurus/theme-mermaid'],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      image: 'img/og-card.png',
      colorMode: {
        respectPrefersColorScheme: true,
      },
      docs: {
        sidebar: {autoCollapseCategories: false},
      },
      navbar: {
        title: '',
        items: [
          {to: '/docs/TIL', label: 'TIL', position: 'left', activeBaseRegex: '/docs/TIL'},
          {to: '/docs/company', label: '회고', position: 'left', activeBaseRegex: '/docs/(company|회사)'},
          {to: '/docs/devnote', label: '개발노트', position: 'left', activeBaseRegex: '/docs/(devnote|개발노트)'},
          {to: '/docs/toy', label: '프로젝트', position: 'left', activeBaseRegex: '/docs/(toy|toyProject)'},
          {to: '/docs/ai-rnd', label: 'AI 공부', position: 'left', activeBaseRegex: '/docs/(ai-rnd|AI)'},
          {to: '/search', label: '검색', position: 'left', className: 'til-drawer-only'},
          {type: 'search', position: 'right'},
          {type: 'custom-widthToggle', position: 'right'},
        ],
      },
      footer: {
        links: [],
        copyright: '이찬호 노트',
      },
      prism: {
        theme: tilPrismTheme,
        darkTheme: tilPrismTheme,
        additionalLanguages: [
          'java',
          'sql',
          'bash',
          'powershell',
          'groovy',
          'gradle',
          'properties',
          'ini',
          'diff',
          'http',
          'turtle',
          'cypher',
          'docker',
          'csharp',
          'css',
        ],
      },
      mermaid: {
        theme: {light: 'neutral', dark: 'dark'},
        options: {
          fontFamily: "'Pretendard Variable', Pretendard, 'Noto Sans KR', sans-serif",
        },
      },
      tableOfContents: {
        minHeadingLevel: 2,
        maxHeadingLevel: 3,
      },
    }),
};

export default config;
