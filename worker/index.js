// Worker del blog. Sirve los archivos estáticos (dist/) y hace dos cosas más:
// - redirige www al dominio principal, para que Google no vea el blog duplicado;
// - atiende /blog/cms-auth/*, el login con GitHub del panel de carga (Sveltia CMS).
// Las fotos, estilos y scripts no pasan por acá (ver run_worker_first en wrangler.toml).
import cmsAuth from './sveltia-cms-auth.js';

const AUTH_PREFIX = '/blog/cms-auth';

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
};
