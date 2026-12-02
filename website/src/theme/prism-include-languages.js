// 기본 prism-include-languages 에 별칭만 더한다 — gradle 은 Prism 에 따로 없어 groovy 로 칠한다.
import siteConfig from '@generated/docusaurus.config';

export default function prismIncludeLanguages(PrismObject) {
  const {
    themeConfig: {prism},
  } = siteConfig;
  const {additionalLanguages} = prism;

  const PrismBefore = globalThis.Prism;
  globalThis.Prism = PrismObject;

  additionalLanguages.forEach((lang) => {
    if (lang === 'php') {
      // eslint-disable-next-line global-require
      require('prismjs/components/prism-markup-templating.js');
    }
    // eslint-disable-next-line global-require, import/no-dynamic-require
    require(`prismjs/components/prism-${lang}`);
  });

  const L = PrismObject.languages;
  if (L.groovy && !L.gradle) L.gradle = L.groovy;
  if (L.bash) {
    L.shell = L.shell || L.bash;
    L.sh = L.sh || L.bash;
  }
  if (L.powershell) L.ps1 = L.ps1 || L.powershell;
  if (L.markup) {
    L.xml = L.xml || L.markup;
    L.html = L.html || L.markup;
  }
  if (L.ini && !L.toml) L.toml = L.ini;

  delete globalThis.Prism;
  if (typeof PrismBefore !== 'undefined') {
    globalThis.Prism = PrismObject;
  }
}
