// The graphical editors (from porthole), loaded when one is opened (diagram.js).
import { createRoot } from 'react-dom/client';
import { lazy, Suspense, type ComponentType } from 'react';
import { ConfigProvider, Spin, theme } from 'antd';
import { isFlowchart } from './lib/mermaidFlow';
import { isStateDiagram } from './lib/mermaidState';
import { isErd } from './lib/mermaidErd';
import { isClassDiagram } from './lib/mermaidClass';
import { isSequence } from './lib/mermaidSequence';
import { isArchitecture } from './lib/mermaidArchitecture';
import { isMindmap } from './lib/mermaidMindmap';

interface Props {
  code: string;
  fill?: boolean;
  onSave: (code: string, opts?: { stay?: boolean }) => void;
  onClose?: () => void;
}
type Editor = ComponentType<Props>;
const KINDS: [(code: string) => boolean, Editor][] = [
  [isFlowchart, lazy(() => import('./components/FlowEditor')) as Editor],
  [isStateDiagram, lazy(() => import('./components/StateEditor')) as Editor],
  [isErd, lazy(() => import('./components/ErdEditor')) as Editor],
  [isClassDiagram, lazy(() => import('./components/ClassEditor')) as Editor],
  [isSequence, lazy(() => import('./components/SequenceEditor')) as Editor],
  [isArchitecture, lazy(() => import('./components/ArchitectureEditor')) as Editor],
  [isMindmap, lazy(() => import('./components/MindmapEditor')) as Editor],
];
const D2 = lazy(() => import('./components/D2Editor')) as Editor;
const Board = lazy(() => import('./components/ExcalidrawEditor')) as Editor;

const editorOf = (lang: string, code: string) =>
  lang === 'd2' ? D2 : lang === 'excalidraw' ? Board : KINDS.find(([is]) => is(code))?.[1];

/** Shows the editor for `code` in `host`. False if this kind of diagram has none. */
export function open(host: HTMLElement, lang: string, props: Props): (() => void) | false {
  const Editor = editorOf(lang, props.code);
  if (!Editor) return false;
  const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const look = {
    algorithm: theme.darkAlgorithm,
    token: {
      colorPrimary: css('--accent'), colorInfo: css('--accent'), colorLink: css('--accent'), colorError: css('--danger'),
      colorBgBase: css('--bg'), colorTextBase: css('--text'), colorBgContainer: css('--surface'), colorBgElevated: css('--card'),
      colorBorder: css('--line'), colorBorderSecondary: css('--line'), borderRadius: 6, fontSize: 14,
    },
  };
  const root = createRoot(host);
  root.render(
    <ConfigProvider theme={look}>
      <Suspense fallback={<Spin />}>
        <Editor {...props} fill />
      </Suspense>
    </ConfigProvider>,
  );
  return () => root.unmount();
}
