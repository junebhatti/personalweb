// Morning Brief issues. The Apps Script sender (github.com/junebhatti/morning-brief)
// commits each day's public copy to src/briefs/YYYY-MM-DD.html after emailing it,
// with the calendar and reaction links already taken out. A push redeploys the
// site, so /brief always shows the newest one.
//
// Each file is a complete email document: tables and inline styles, plus one
// <style> block (the phone layout) and a fonts link in its <head>. The pages
// keep those two and drop the rest of the head.

const files = import.meta.glob<string>('../briefs/*.html', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export type Brief = {
  date: string;
  /** "Morning Brief — Oct 21: Iran prolongs talks…" */
  title: string;
  /** The part after the colon: the day's hook. */
  hook: string;
  head: string;
  body: string;
};

export const briefs: Brief[] = Object.entries(files)
  .map(([file, html]) => {
    const date = file.match(/(\d{4}-\d{2}-\d{2})\.html$/)?.[1] ?? '';
    const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1].trim() || 'Morning Brief';
    const hook = title.includes(':') ? title.slice(title.indexOf(':') + 1).trim() : title;
    const head =
      (html.match(/<link [^>]*fonts\.googleapis\.com[^>]*>/)?.[0] ?? '') +
      (html.match(/<style>[\s\S]*?<\/style>/)?.[0] ?? '');
    // Pinterest images show as plain pictures here; only the emailed copy links to the pins.
    const body = (html.match(/<body[^>]*>([\s\S]*)<\/body>/)?.[1] ?? '').replace(
      /<a [^>]*href="https:\/\/(?:www\.)?pinterest\.com\/[^"]*"[^>]*>\s*(<img [^>]*>)\s*<\/a>/g,
      '$1'
    );
    return { date, title, hook, head, body };
  })
  .filter((b) => b.date && b.body)
  .sort((a, b) => b.date.localeCompare(a.date));

export type LaterItem = {
  date: string;
  /** "X account", "Tool", "App", "Repo", "Channel", "Video" */
  kind: string;
  name: string;
  href: string;
  reason: string;
};

// Kinds kept on /brief/later: things to follow, try, or install. Early issues also
// suggested blogs and newsletters, which aren't worth keeping a list of.
const LATER_KINDS = ['X account', 'API', 'Tool', 'App', 'Repo', 'Channel', 'Video'];

const stripTags = (s: string) => s.replace(/<[^>]+>/g, '').trim();

/** Every "Look into later" item across all issues, newest first. */
export const laterItems: LaterItem[] = Object.entries(files)
  .flatMap(([file, html]) => {
    const date = file.match(/(\d{4}-\d{2}-\d{2})\.html$/)?.[1] ?? '';
    const section = html.slice(html.indexOf('Look into later'));
    const cells = section.matchAll(
      /<td valign="top"><div[^>]*>([\s\S]*?)<\/div><div[^>]*><a href="([^"]+)"[^>]*>([\s\S]*?)<\/a><\/div><div[^>]*>([\s\S]*?)<\/div>/g
    );
    return [...cells].map(([, kind, href, name, reason]) => ({
      date,
      kind: stripTags(kind),
      href: href.replace(/&amp;/g, '&'),
      name: stripTags(name),
      reason: stripTags(reason),
    }));
  })
  .filter((item) => item.date && LATER_KINDS.some((k) => k.toLowerCase() === item.kind.toLowerCase()))
  .sort((a, b) => b.date.localeCompare(a.date));

/** "2026-10-21" → "October 21, 2026" */
export function briefDate(date: string): string {
  return new Date(date + 'T12:00:00Z').toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
