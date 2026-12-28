import { highlightCode } from '~/utils/codeHighlighting/highlight';
import { normalizeLanguage } from '~/utils/codeHighlighting/language';

export default async function CodeSnippet({ code, language }: { code: string; language?: string | null }) {
  const lang = normalizeLanguage(language || 'text');
  const source = code.replace(/\t/g, '  ');
  let html: string | null = null;

  try {
    html = await highlightCode(source, lang);
  } catch {
    // Unknown language: fall through to plain text
  }

  if (!html) {
    return (
      <pre className="my-4 overflow-x-auto rounded-md bg-gray-100 p-4 font-mono text-sm text-gray-800">
        <code>{source}</code>
      </pre>
    );
  }

  return (
    <div
      className="my-4 overflow-x-auto rounded-md"
      dangerouslySetInnerHTML={{ __html: html }}
      role="region"
      aria-label={`Code block: ${lang}`}
    />
  );
}
