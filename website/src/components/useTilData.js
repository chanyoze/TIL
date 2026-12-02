import {usePluginData} from '@docusaurus/useGlobalData';

// til-index 플러그인이 빌드 때 만든 데이터(글 수 · TIL 목록 · 태그 · 글마다 메타)
export default function useTilData() {
  return usePluginData('til-index') || {docMeta: {}, tils: [], tags: [], notes: [], sections: []};
}

export function useDocMeta(permalink) {
  const {docMeta} = useTilData();
  return docMeta[permalink] || null;
}
