// The vocab list as JSON, for the Morning Brief's daily run (it can fetch
// pages but can't run the /vocab page's JavaScript). Built at deploy time,
// which happens every morning when the sender commits the day's brief, so it
// can lag a day behind edits. For fresh data it also gives `live`: the same
// public, read-only Supabase query the /vocab page makes in the browser. The
// anon key in it is the public one already shipped in that page; reads only.
const URL_ = import.meta.env.PUBLIC_SUPABASE_URL ?? '';
const KEY = import.meta.env.PUBLIC_SUPABASE_ANON_KEY ?? '';

type Word = { id: number; term: string; meaning: string };

export async function GET() {
  let words: Word[] = [];
  let error = '';
  const query = `${URL_}/rest/v1/vocab?select=id,term,meaning&order=term.asc`;
  if (URL_ && KEY) {
    try {
      const res = await fetch(query, { headers: { apikey: KEY, authorization: `Bearer ${KEY}` } });
      if (res.ok) words = await res.json();
      else error = `HTTP ${res.status}`;
    } catch (e) {
      // Never fail the site build over the word list.
      error = String(e);
      console.error('vocab.json: Supabase fetch failed', e);
    }
  } else {
    error = 'Supabase not configured';
  }

  const body = {
    built: new Date().toISOString(),
    live: URL_ && KEY ? `${query}&apikey=${KEY}` : null,
    error: error || null,
    count: words.length,
    words: words.map((w) => ({
      id: w.id,
      term: w.term,
      meaning: (w.meaning ?? '').trim(),
      page: `https://junaidrbhatti.com/vocab#${w.id}`,
      edit: `https://junaidrbhatti.com/vocab/edit#${w.id}`,
    })),
  };
  return new Response(JSON.stringify(body, null, 1), {
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}
