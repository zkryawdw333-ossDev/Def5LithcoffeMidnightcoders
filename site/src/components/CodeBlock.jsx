import { Fragment, useState } from 'react';

// Coloration syntaxique minimale (JS / shell), sans dépendance.
const TOKEN = /(\/\/[^\n]*|#[^\n]*$)|('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)|\b(import|from|const|let|new|await|async|return|function|export|default|if|else|true|false|null)\b|\b(\d+(?:\.\d+)?)\b/gm;
const KIND = ['comment', 'string', 'keyword', 'number'];

function highlight(code) {
  const out = [];
  let last = 0;
  let match;
  TOKEN.lastIndex = 0;
  while ((match = TOKEN.exec(code))) {
    if (match.index > last) out.push(code.slice(last, match.index));
    const kind = KIND[match.slice(1).findIndex((g) => g !== undefined)];
    out.push(<span key={match.index} className={`tok-${kind}`}>{match[0]}</span>);
    last = match.index + match[0].length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

export function CopyButton({ text, label = 'Copier', className = '' }) {
  const [state, setState] = useState('idle');
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState('done');
    } catch {
      setState('error');
    }
    setTimeout(() => setState('idle'), 1600);
  }
  return (
    <button type="button" className={`copy ${className}`} onClick={copy}>
      {state === 'done' ? 'Copié' : state === 'error' ? 'Copie impossible' : label}
      <span className="sr-only" aria-live="polite">{state === 'done' ? 'Code copié dans le presse-papiers' : ''}</span>
    </button>
  );
}

/**
 * @param {{ code: string, title?: string, activeLine?: number, lang?: string }} props
 */
export default function CodeBlock({ code, title, activeLine = -1, lang = 'js' }) {
  const lines = code.split('\n');
  return (
    <figure className="code">
      <figcaption className="code-head">
        <span>{title || (lang === 'sh' ? 'Terminal' : 'JavaScript')}</span>
        <CopyButton text={code} />
      </figcaption>
      <pre tabIndex={0} aria-label={title || 'Exemple de code'}>
        <code>
          {lines.map((line, i) => (
            <Fragment key={i}>
              <span className={`line${i === activeLine ? ' is-active' : ''}`} aria-current={i === activeLine ? 'step' : undefined}>
                {highlight(line)}
                {line === '' ? ' ' : ''}
              </span>
              {i < lines.length - 1 ? '\n' : ''}
            </Fragment>
          ))}
        </code>
      </pre>
    </figure>
  );
}
