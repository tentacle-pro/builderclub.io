import { adminPath, apiPath, eventPath } from '../shared/paths';
import { listRegistrations } from './admin';
import { register } from './register';
import { readTicket } from './ticket';

export interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  ADMIN_KEY?: string;
}

const apiRoutes = {
  [apiPath + '/register']: { method: 'POST', handle: register },
  [apiPath + '/ticket']: { method: 'GET', handle: readTicket },
  [apiPath + '/admin']: { method: 'GET', handle: listRegistrations },
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    if (request.method === 'GET' || request.method === 'HEAD') {
      if (pathname === '/' || pathname === '/index.html' || pathname === eventPath + '/' || pathname === adminPath + '/') {
        url.pathname = pathname === adminPath + '/' ? adminPath : eventPath;
        return Response.redirect(url, 308);
      }
      if (pathname === eventPath || pathname === adminPath) {
        url.pathname = '/';
        url.search = '';
        return env.ASSETS.fetch(new Request(url, request));
      }
    }

    if (Object.hasOwn(apiRoutes, pathname)) {
      const route = apiRoutes[pathname];
      if (request.method !== route.method) {
        return new Response(null, { status: 405, headers: { Allow: route.method } });
      }
      return route.handle(request, env);
    }

    if (/^\/(?:assets\/|scenes\/|favicon\.svg$|[a-z-]+\.(?:png|webp)$)/.test(pathname)) {
      return env.ASSETS.fetch(request);
    }
    return new Response('未找到页面', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  },
} satisfies ExportedHandler<Env>;
