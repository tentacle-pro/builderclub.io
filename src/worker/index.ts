import { adminPath, apiPath, archeryAdminPath, archeryApiPath, archeryPath, eventPath } from '../shared/paths';
import { archery } from '../shared/archery';
import { listRegistrations } from './admin';
import { register } from './register';
import { readTicket } from './ticket';

export interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  ADMIN_KEY?: string;
}

const pagePaths = new Set([eventPath, adminPath, archeryPath, archeryAdminPath]);
const apiRoutes = {
  [apiPath + '/register']: { method: 'POST', handle: register },
  [apiPath + '/ticket']: { method: 'GET', handle: readTicket },
  [apiPath + '/admin']: { method: 'GET', handle: listRegistrations },
  [archeryApiPath + '/register']: { method: 'POST', handle: (request: Request, env: Env) => register(request, env, archery) },
  [archeryApiPath + '/admin']: { method: 'GET', handle: (request: Request, env: Env) => listRegistrations(request, env, archery.id) },
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    if (request.method === 'GET' || request.method === 'HEAD') {
      const isRoot = pathname === '/' || pathname === '/index.html';
      const withoutTrailingSlash = pathname.slice(0, -1);
      if (isRoot || (pathname.endsWith('/') && pagePaths.has(withoutTrailingSlash))) {
        url.pathname = isRoot ? eventPath : withoutTrailingSlash;
        return Response.redirect(url, 308);
      }
      if (pagePaths.has(pathname)) {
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

    if (pathname === '/intro_short.mp4' || /^\/(?:assets\/|scenes\/|favicon\.svg$|[a-z0-9_-]+\.(?:png|webp|jpg)$)/.test(pathname)) {
      return env.ASSETS.fetch(request);
    }
    return new Response('未找到页面', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  },
} satisfies ExportedHandler<Env>;
