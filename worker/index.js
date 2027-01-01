// Worker del blog. Sirve los archivos estáticos (dist/) y hace tres cosas más:
// - redirige www al dominio principal, para que Google no vea el blog duplicado;
// - atiende /blog/cms-auth/*, el login con GitHub del panel de carga (Sveltia CMS);
// - publica los artículos programados: cada 5 minutos mira si llegó la hora de alguno y, si es así, vuelve a armar el sitio.
// Las fotos, estilos y scripts no pasan por acá (ver run_worker_first en wrangler.toml).
import cmsAuth from './sveltia-cms-auth.js';

const AUTH_PREFIX = '/blog/cms-auth';
// Si un build falla se reintenta en la próxima vuelta, pero solo durante la primera hora, para no gastar builds sin fin.
const RETRY_WINDOW_MS = 60 * 60 * 1000;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === 'www.dosviajerosalinfinito.com') {
      url.protocol = 'https:';
      url.hostname = 'dosviajerosalinfinito.com';
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname.startsWith(`${AUTH_PREFIX}/`)) {
      // sveltia-cms-auth espera las rutas sin prefijo: /auth, /callback, /oauth/...
      url.pathname = url.pathname.slice(AUTH_PREFIX.length);
      return cmsAuth.fetch(new Request(url, request), env);
    }
    return env.ASSETS.fetch(request);
  },

  // Cron (ver [triggers] en wrangler.toml). programados.json sale del último build: cuando el artículo se publica, su horario
  // desaparece de ahí y esto deja de dispararse.
  async scheduled(event, env) {
    const res = await env.ASSETS.fetch(new Request('https://dosviajerosalinfinito.com/blog/programados.json'));
    if (!res.ok) throw new Error(`programados.json respondió ${res.status}`);
    const now = event.scheduledTime;
    const due = (await res.json()).some((t) => { const late = now - Date.parse(t); return late >= 0 && late <= RETRY_WINDOW_MS; });
    if (!due) return;
    if (!env.DEPLOY_HOOK_URL) throw new Error('Falta el secreto DEPLOY_HOOK_URL: no se puede publicar el artículo programado');
    const hook = await fetch(env.DEPLOY_HOOK_URL, { method: 'POST' });
    if (!hook.ok) throw new Error(`El deploy hook respondió ${hook.status}`);
  },
};
