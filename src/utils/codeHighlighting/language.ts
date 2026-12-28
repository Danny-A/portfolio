/**
 * Language utilities for code highlighting
 */

/**
 * Normalizes language identifiers to Shiki-compatible language names.
 */
export const normalizeLanguage = (lang: string): string => {
  const map: Record<string, string> = {
    js: 'javascript',
    ts: 'typescript',
    py: 'python',
    sh: 'bash',
    zsh: 'bash',
    yml: 'yaml',
    md: 'markdown',
    mdx: 'markdown',
    jsonc: 'json',
  };
  return map[lang.toLowerCase().trim()] || lang.toLowerCase().trim();
};
