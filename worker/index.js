// Worker del blog. Casi todo son archivos estáticos (dist/), que Cloudflare sirve sin ejecutar este código.
// Solo /blog/cms-auth/* pasa por acá: es el login con GitHub del panel de carga (Sveltia CMS).
import cmsAuth from './sveltia-cms-auth.js';

const AUTH_PREFIX = '/blog/cms-auth';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith(`${AUTH_PREFIX}/`)) {
      // sveltia-cms-auth espera las rutas sin prefijo: /auth, /callback, /oauth/...
      url.pathname = url.pathname.slice(AUTH_PREFIX.length);
      return cmsAuth.fetch(new Request(url, request), env);
    }
    return env.ASSETS.fetch(request);
  },
};
