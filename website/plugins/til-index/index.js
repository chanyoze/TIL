// til-index — 빌드 때 vault 글을 읽어 사이트 곳곳(홈 · 사이드바 · 글 머리 · 목록 · 404 · 검색)이
// 같이 쓰는 데이터를 만든다. 숫자(글 수 · 월별 수)는 손으로 박지 않고 여기서 센다.
//
//   globalData  — 글마다 날짜 · 읽는 시간 · 요약 · 다음에 · 관련 글 · 가리키는 글, TIL 목록, 구역별 수
//   search.json — 본문 색인(검색 페이지 · 상단 검색창이 필요할 때만 불러온다)
const fs = require('fs');
const path = require('path');

// vault 맨 윗단 폴더 → 사이트 구역. 순서 = 사이드바 · 홈 순서
const SECTIONS = [
  {dir: 'TIL', label: 'TIL', icon: 'cal', to: '/docs/TIL'},
  {dir: '회사', label: '회고', icon: 'hist', to: '/docs/company'},
  {dir: '개발노트', label: '개발노트', icon: 'code', to: '/docs/devnote'},
  {dir: 'toyProject', label: '프로젝트', icon: 'folder', to: '/docs/toy'},
  {dir: 'AI R&D', label: 'AI 공부', icon: 'book', to: '/docs/ai-rnd'},
];

const REPO_BLOB = 'https://github.com/chanyoze/TIL/blob/main/vault/';

function isoDate(v) {
  if (!v) return null;
  if (v instanceof Date) return isNaN(v) ? null : v.toISOString().slice(0, 10);
  const m = String(v).match(/(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : null;
}

// 마크다운 → 검색 · 글자 수용 평문. 코드 안 글자도 남긴다(CRLF 같은 걸 찾으려고)
function toPlain(md) {
  return md
    .replace(/^---\n[\s\S]*?\n---\n?/, '')
    .replace(/\r/g, '')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/^\s*(import|export)\s.*$/gm, '')
    .replace(/^```.*$/gm, '')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<\/?[A-Za-z][^>]*>/g, ' ')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/^\s*(?:[-*+]|\d+\.)\s+/gm, '')
    .replace(/^\s*\|?[\s:|-]+\|[\s:|-]*$/gm, '')
    .replace(/\|/g, ' ')
    .replace(/(\*\*|__|~~)/g, '')
    .replace(/`/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function readingMinutes(plain) {
  // 한글 본문 기준 분당 약 500자(공백 빼고)
  const chars = plain.replace(/\s/g, '').length;
  return Math.max(1, Math.round(chars / 500));
}

module.exports = function tilIndexPlugin(context) {
  const {siteDir} = context;
  return {
    name: 'til-index',

    async allContentLoaded({allContent, actions}) {
      const docsContent = allContent['docusaurus-plugin-content-docs']?.default;
      const version = docsContent?.loadedVersions?.[0];
      if (!version) return;
      const vaultDir = path.resolve(siteDir, version.contentPath || '../vault');

      const docs = version.docs.map((d) => {
        const srcRel = d.source.replace(/^@site\//, '');
        const abs = path.resolve(siteDir, srcRel);
        const vaultRel = path.relative(vaultDir, abs).split(path.sep).join('/');
        let md = '';
        try {
          md = fs.readFileSync(abs, 'utf8');
        } catch (e) {
          // 파일을 못 읽어도 빌드는 계속한다
        }
        const plain = toPlain(md);
        const top = vaultRel.split('/')[0];
        const section = SECTIONS.find((s) => s.dir === top);
        const fm = d.frontMatter || {};
        const date =
          isoDate(fm.date) || isoDate(path.basename(vaultRel)) || null;
        const isTil = top === 'TIL';
        const titleShort = isTil
          ? String(d.title).replace(/^\d{4}-\d{2}-\d{2}\s*\/\s*/, '')
          : d.title;
        return {
          id: d.id,
          permalink: d.permalink,
          title: d.title,
          titleShort,
          description: d.description,
          date,
          tags: (d.tags || []).map((t) => ({label: t.label, permalink: t.permalink})),
          summary: fm.summary ? String(fm.summary) : null,
          next: fm.next ? String(fm.next) : null,
          section: section ? section.label : null,
          isTil,
          vaultRel,
          abs,
          md,
          plain,
          readMin: readingMinutes(plain),
        };
      });

      // ── 가리키는 글(본문 상대 링크 역참조) ─────────────────────────────
      const byAbs = new Map(docs.map((d) => [path.normalize(d.abs).toLowerCase(), d]));
      const byPermalink = new Map(docs.map((d) => [decodeURI(d.permalink), d]));
      const backlinks = new Map();
      for (const d of docs) {
        const seen = new Set();
        const body = d.md.replace(/```[\s\S]*?```/g, '');
        for (const m of body.matchAll(/\]\(([^)\s#]+)(?:#[^)]*)?\)/g)) {
          let target = null;
          let href = m[1];
          try {
            href = decodeURIComponent(href);
          } catch (e) {
            // 그대로 둔다
          }
          if (/^[a-z]+:/i.test(href)) continue;
          if (href.startsWith('/')) {
            target = byPermalink.get(href.replace(/\/$/, '')) || byPermalink.get('/TIL' + href);
          } else {
            const base = path.resolve(path.dirname(d.abs), href);
            for (const c of [base, base + '.md', base + '.mdx']) {
              target = byAbs.get(path.normalize(c).toLowerCase());
              if (target) break;
            }
          }
          if (target && target !== d && !seen.has(target.id)) {
            seen.add(target.id);
            if (!backlinks.has(target.id)) backlinks.set(target.id, []);
            backlinks.get(target.id).push({title: d.titleShort, permalink: d.permalink});
          }
        }
      }

      // ── 관련 글(같은 태그) ───────────────────────────────────────────
      const related = (d) =>
        docs
          .filter((o) => o !== d && o.section)
          .map((o) => ({
            o,
            n: o.tags.filter((t) => d.tags.some((x) => x.label === t.label)).length,
          }))
          .filter((x) => x.n > 0)
          .sort((a, b) => b.n - a.n || String(b.o.date).localeCompare(String(a.o.date)))
          .slice(0, 3)
          .map(({o}) => ({title: o.titleShort, permalink: o.permalink}));

      const byDateDesc = (a, b) =>
        String(b.date || '').localeCompare(String(a.date || '')) ||
        a.title.localeCompare(b.title);

      const docMeta = {};
      for (const d of docs) {
        docMeta[d.permalink] = {
          date: d.date,
          readMin: d.readMin,
          summary: d.summary,
          next: d.next,
          isTil: d.isTil,
          section: d.section,
          tags: d.tags,
          sourceUrl: REPO_BLOB + d.vaultRel.split('/').map(encodeURIComponent).join('/'),
          related: related(d),
          backlinks: backlinks.get(d.id) || [],
        };
      }

      const tils = docs
        .filter((d) => d.isTil)
        .sort(byDateDesc)
        .map((d) => ({
          permalink: d.permalink,
          title: d.titleShort,
          date: d.date,
          summary: d.summary,
          tags: d.tags,
        }));

      const tagCount = new Map();
      for (const d of docs) {
        for (const t of d.tags) {
          const k = t.label;
          if (!tagCount.has(k)) tagCount.set(k, {label: k, permalink: t.permalink, count: 0, tilCount: 0});
          tagCount.get(k).count++;
          if (d.isTil) tagCount.get(k).tilCount++;
        }
      }
      const tags = [...tagCount.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

      const notes = docs
        .filter((d) => d.section && !d.isTil && d.date)
        .sort(byDateDesc)
        .slice(0, 8)
        // 시리즈 글은 제목이 "1. …" 으로 시작한다 — 홈 목록에서는 차례 번호를 뗀다
        .map((d) => ({permalink: d.permalink, title: d.titleShort.replace(/^\d+\.\s+/, ''), date: d.date, section: d.section}));

      const sections = SECTIONS.map((s) => ({
        ...s,
        count: docs.filter((d) => d.section === s.label).length,
      }));

      // 홈 오른쪽 칸 「// 프로젝트」 — toyProject 하위 폴더의 _category_.json
      const projects = [];
      const toyDir = path.join(vaultDir, 'toyProject');
      if (fs.existsSync(toyDir)) {
        for (const name of fs.readdirSync(toyDir)) {
          const f = path.join(toyDir, name, '_category_.json');
          if (!fs.existsSync(f)) continue;
          try {
            const j = JSON.parse(fs.readFileSync(f, 'utf8'));
            const desc = String(j.link?.description || '').split(/ — |\. |\n/)[0].slice(0, 60);
            projects.push({
              label: String(j.label).replace(/\s*\(.*?\)\s*$/, ''),
              desc,
              to: j.link?.slug ? '/docs' + j.link.slug : '/docs/toy',
              position: j.position ?? 99,
              count: docs.filter((d) => d.vaultRel.startsWith(`toyProject/${name}/`)).length,
            });
          } catch (e) {
            // 잘못된 _category_.json 은 건너뛴다
          }
        }
        projects.sort((a, b) => a.position - b.position);
      }

      actions.setGlobalData({docMeta, tils, tags, notes, sections, projects});

      // ── 검색 색인 ───────────────────────────────────────────────────
      const searchDocs = docs
        .filter((d) => d.section || d.vaultRel === 'intro.md')
        .sort(byDateDesc)
        .map((d) => ({
          p: d.permalink,
          t: d.title,
          d: d.date,
          s: d.section || '소개',
          g: d.tags.map((t) => t.label),
          b: d.plain,
        }));
      await actions.createData('search.json', JSON.stringify(searchDocs));
    },
  };
};

module.exports.SECTIONS = SECTIONS;
