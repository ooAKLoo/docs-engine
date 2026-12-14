import React from 'react';
import {createRoot} from 'react-dom/client';
import {Board} from '../src/components/Board';
import {withImageToolbar} from '../src/components/DocumentImage';
import '../styles/index.css';

const Image = withImageToolbar((props) => <img className="mdx" {...props} />);
const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="80"><rect width="160" height="80" fill="red"/></svg>';

createRoot(document.querySelector('main')).render(
  <>
    <p><a href="#original"><Image src={'data:image/svg+xml,' + encodeURIComponent(svg)} alt="示意图" width={320} height={160} /></a></p>
    <Board aria-label="流程" importSource={{format: 'mermaid', source: 'flowchart LR\n A[开始] -.-> B[完成]'}} />
    <Image src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGO48+wDAAVUArN93vTuAAAAAElFTkSuQmCC" alt="位图" width={240} />
  </>,
);
