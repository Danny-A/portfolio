import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical';
import { type JSXConvertersFunction, RichText as LexicalRichText } from '@payloadcms/richtext-lexical/react';

import CodeSnippet from '~/components/CodeSnippet';
import { cn } from '~/utils/tailwindmerge';

const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  blocks: {
    Code: ({ node }: { node: { fields: { code?: string; language?: string } } }) => (
      <CodeSnippet code={node.fields.code || ''} language={node.fields.language} />
    ),
  },
});

interface RichTextProps {
  // Payload's generated rich text type is a looser version of the editor state
  data?: object | null;
  className?: string;
}

export default function RichText({ data, className }: RichTextProps) {
  if (!data) return null;

  return (
    <LexicalRichText
      className={cn('richtext', className)}
      converters={converters}
      data={data as SerializedEditorState}
    />
  );
}
