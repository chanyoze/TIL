import MDXComponents from '@theme-original/MDXComponents';
import SlideEmbed from '@site/src/components/SlideEmbed';
import PdfViewer from '@site/src/components/PdfViewer';
import ZoomImg from '@site/src/components/ZoomImg';
import WideTable from '@site/src/components/WideTable';

// 글에서 바로 쓰는 부품(.mdx): <SlideEmbed /> · <PdfViewer />
// 모든 글(.md 포함)의 표 · 그림은 스크롤 상자 · 크게 보기로 감싼다.
export default {
  ...MDXComponents,
  img: ZoomImg,
  table: WideTable,
  SlideEmbed,
  PdfViewer,
};
