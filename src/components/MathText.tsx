import { useMemo } from 'react';
import katex from 'katex';

interface MathTextProps {
  content: string;
  className?: string;
}

type Segment =
  | { type: 'text'; value: string }
  | { type: 'inline'; value: string }
  | { type: 'display'; value: string };

/**
 * Splits a string containing LaTeX delimiters (`$$...$$` display and `$...$` inline)
 * into safe typed segments. Plain text stays as React text nodes (no raw HTML injection).
 */
function parseMathSegments(input: string): Segment[] {
  const segments: Segment[] = [];
  const regex = /(\$\$[\s\S]+?\$\$|\$(?!\$)(?:\\.|[^$\\])+\$)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: 'text',
        value: input.slice(lastIndex, match.index),
      });
    }

    const token = match[0];
    if (token.startsWith('$$') && token.endsWith('$$')) {
      segments.push({
        type: 'display',
        value: token.slice(2, -2).trim(),
      });
    } else {
      segments.push({
        type: 'inline',
        value: token.slice(1, -1).trim(),
      });
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < input.length) {
    segments.push({
      type: 'text',
      value: input.slice(lastIndex),
    });
  }

  return segments;
}

export function MathText({ content, className }: MathTextProps) {
  const rendered = useMemo(() => {
    const segments = parseMathSegments(content);
    return segments.map((segment, index) => {
      if (segment.type === 'text') {
        return { key: `t-${index}`, type: 'text' as const, value: segment.value };
      }

      const html = katex.renderToString(segment.value, {
        displayMode: segment.type === 'display',
        throwOnError: false,
        strict: false,
      });

      return {
        key: `m-${index}`,
        type: segment.type,
        html,
      };
    });
  }, [content]);

  return (
    <span className={className}>
      {rendered.map((item) => {
        if (item.type === 'text') {
          return <span key={item.key}>{item.value}</span>;
        }
        if (item.type === 'display') {
          return (
            <span
              key={item.key}
              className="math-display-block"
              dangerouslySetInnerHTML={{ __html: item.html }}
            />
          );
        }
        return (
          <span
            key={item.key}
            className="inline"
            dangerouslySetInnerHTML={{ __html: item.html }}
          />
        );
      })}
    </span>
  );
}
