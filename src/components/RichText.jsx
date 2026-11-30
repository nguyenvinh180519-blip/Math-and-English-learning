import React, { useMemo } from 'react';
import katex from 'katex';

/**
 * Tokenize text into LaTeX blocks ($$...$$), inline LaTeX ($...$),
 * IPA phonetic badges (/.../), bold (**...**), italic (*...*), and inline code (`...`).
 */
function tokenizeRichText(text) {
  if (!text) return [];
  const tokens = [];
  let i = 0;
  let buf = '';

  const flush = () => {
    if (buf) {
      tokens.push({ type: 'text', value: buf });
      buf = '';
    }
  };

  while (i < text.length) {
    // Escaped dollar
    if (text[i] === '\\' && text[i + 1] === '$') {
      buf += '$';
      i += 2;
      continue;
    }

    // Block math $$...$$
    if (text[i] === '$' && text[i + 1] === '$') {
      const end = text.indexOf('$$', i + 2);
      if (end !== -1) {
        flush();
        tokens.push({ type: 'math-block', value: text.slice(i + 2, end).trim() });
        i = end + 2;
        continue;
      }
    }

    // Inline math $...$
    if (text[i] === '$') {
      let end = i + 1;
      while (end < text.length) {
        if (text[end] === '\\') {
          end += 2;
          continue;
        }
        if (text[end] === '$') break;
        end += 1;
      }
      if (end < text.length && text[end] === '$') {
        flush();
        tokens.push({ type: 'math-inline', value: text.slice(i + 1, end).trim() });
        i = end + 1;
        continue;
      }
    }

    // Inline code `...`
    if (text[i] === '`') {
      const end = text.indexOf('`', i + 1);
      if (end !== -1) {
        flush();
        tokens.push({ type: 'code', value: text.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }

    // Bold **...**
    if (text[i] === '*' && text[i + 1] === '*') {
      const end = text.indexOf('**', i + 2);
      if (end !== -1) {
        flush();
        tokens.push({ type: 'bold', value: text.slice(i + 2, end) });
        i = end + 2;
        continue;
      }
    }

    // IPA /.../ (e.g. /ˈstʌd.i/, /ˌæk.əˈdem.ɪk/) — avoid matching fractions like 1/2 or URLs
    if (
      text[i] === '/' &&
      (i === 0 || /[\s(]/.test(text[i - 1])) &&
      text[i + 1] !== '/'
    ) {
      const end = text.indexOf('/', i + 1);
      if (end !== -1 && end - i <= 40) {
        const inner = text.slice(i + 1, end);
        // Must not contain spaces, newlines, or digits (to avoid dates/fractions)
        if (inner.length >= 2 && !/[\s\n\d]/.test(inner)) {
          flush();
          tokens.push({ type: 'ipa', value: `/${inner}/` });
          i = end + 1;
          continue;
        }
      }
    }

    buf += text[i];
    i += 1;
  }

  flush();
  return tokens;
}

function renderKatex(expr, displayMode) {
  try {
    return katex.renderToString(expr, {
      displayMode,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return expr;
  }
}

export default function RichText({ text, className = '', inline = false }) {
  const tokens = useMemo(() => tokenizeRichText(text), [text]);

  const Wrapper = inline ? 'span' : 'div';

  return (
    <Wrapper className={`leading-relaxed ${inline ? '' : 'space-y-1'} ${className}`}>
      {tokens.map((tok, idx) => {
        if (tok.type === 'math-block') {
          return (
            <span
              key={idx}
              className="block my-2 overflow-x-auto"
              dangerouslySetInnerHTML={{ __html: renderKatex(tok.value, true) }}
            />
          );
        }
        if (tok.type === 'math-inline') {
          return (
            <span
              key={idx}
              className="inline-block align-middle mx-0.5"
              dangerouslySetInnerHTML={{ __html: renderKatex(tok.value, false) }}
            />
          );
        }
        if (tok.type === 'code') {
          return (
            <code
              key={idx}
              className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 font-mono text-[0.9em]"
            >
              {tok.value}
            </code>
          );
        }
        if (tok.type === 'bold') {
          return (
            <strong key={idx} className="font-semibold text-slate-900 dark:text-white">
              {tok.value}
            </strong>
          );
        }
        if (tok.type === 'ipa') {
          return (
            <span
              key={idx}
              className="inline-flex items-center px-2 py-0.5 mx-0.5 rounded-full text-xs font-mono bg-amber-100/90 text-amber-900 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-300/70 dark:border-amber-700/60"
              title="Phiên âm IPA"
            >
              {tok.value}
            </span>
          );
        }
        // Preserve line breaks in plain text
        const lines = tok.value.split('\n');
        return (
          <React.Fragment key={idx}>
            {lines.map((line, lIdx) => (
              <React.Fragment key={lIdx}>
                {lIdx > 0 && <br />}
                {line}
              </React.Fragment>
            ))}
          </React.Fragment>
        );
      })}
    </Wrapper>
  );
}
