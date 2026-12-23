// Basie's Place gate: any valid family cookie (fam_<name>) unlocks it, nobody else. Runs before any file is served, and bots are refused.
import { next } from '@vercel/functions';

const PEOPLE = ['tanis', 'maisie', 'soma', 'osha', 'viridian', 'joe', 'basie', 'papa', 'luna'];
const SPLASH = 'https://xmas.chefmyklove.com/';
const BOTS = /GPTBot|ChatGPT-User|OAI-SearchBot|ClaudeBot|Claude-Web|Claude-User|anthropic-ai|CCBot|Google-Extended|PerplexityBot|Bytespider|Amazonbot|Applebot-Extended|cohere-ai|Diffbot|FacebookBot|meta-externalagent|omgili|ImagesiftBot|YouBot|Timpibot|AI2Bot/i;

export const config = { matcher: '/((?!robots\.txt$).*)' };

// Returns the names whose cookies are present and correctly signed.
export async function who(request) {
  const jar = request.headers.get('cookie') || '', out = [];
  if (!process.env.FAM_SECRET) return out; // fail closed
  try {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(process.env.FAM_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    for (const w of PEOPLE) {
      const m = jar.match(new RegExp(`(?:^|;\\s*)fam_${w}=([^;]+)`));
      if (!m) continue;
      const [exp, sig] = m[1].split('.');
      if (Number(exp) > Date.now() / 1000 && await crypto.subtle.verify('HMAC', key, Buffer.from(sig, 'base64url'), new TextEncoder().encode(`${w}.${exp}`))) out.push(w);
    }
  } catch { /* locked */ }
  return out;
}

export default async function middleware(request) {
  if (BOTS.test(request.headers.get('user-agent') || '')) return new Response('Forbidden', { status: 403 });
  if (!(await who(request)).length) return Response.redirect(SPLASH + '?for=basie', 302);
  return next({ headers: { 'X-Robots-Tag': 'noindex, nofollow, noarchive, noimageai', 'Cache-Control': 'private, no-store' } });
}
