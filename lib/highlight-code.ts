import { codeToHtml } from "shiki";

const LANGUAGE_ALIASES: Record<string, string> = {
  js: "javascript",
  ts: "typescript",
  tsx: "tsx",
  jsx: "jsx",
  py: "python",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  yml: "yaml",
  md: "markdown",
  plaintext: "text",
  plain: "text",
};

function decodeHtml(value: string) {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function detectLanguage(className: string) {
  const match = className.match(/language-([a-z0-9_+-]+)/i);
  if (!match) return "text";
  const raw = match[1].toLowerCase();
  return LANGUAGE_ALIASES[raw] || raw;
}

export async function highlightHtmlCodeBlocks(html: string) {
  const prePattern =
    /<pre([^>]*)><code([^>]*)>([\s\S]*?)<\/code><\/pre>/gi;

  const matches = Array.from(html.matchAll(prePattern));
  if (matches.length === 0) return html;

  let result = html;

  for (const match of matches) {
    const [full, , codeAttrs = "", rawCode = ""] = match;
    const language = detectLanguage(codeAttrs);
    const code = decodeHtml(rawCode.replace(/<[^>]+>/g, ""));

    try {
      const highlighted = await codeToHtml(code, {
        lang: language,
        themes: {
          light: "github-light",
          dark: "github-dark",
        },
        defaultColor: false,
      });

      const wrapped = highlighted.replace(
        /<pre([^>]*)class="([^"]*)"/,
        `<pre$1data-language="${language}" class="$2 shiki-code-block"`
      );

      result = result.replace(full, wrapped);
    } catch {
      // Keep the original block if a language fails to load.
    }
  }

  return result;
}
