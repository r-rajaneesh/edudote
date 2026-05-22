import { serve } from "bun";
import { readdirSync, statSync } from "fs";
import { join, relative } from "path";

const API_DIR = join(process.cwd(), "api");
const PORT = 3001;

console.log(`🚀 Starting local API server on http://localhost:${PORT}`);

const routes = new Map<string, any>();

// Recursively load all API routes
function loadRoutes(dir: string) {
  const files = readdirSync(dir);
  for (const file of files) {
    const fullPath = join(dir, file);
    if (statSync(fullPath).isDirectory()) {
      loadRoutes(fullPath);
    } else if (file.endsWith(".ts")) {
      const routePath = "/api/" + relative(API_DIR, fullPath).replace(/\.ts$/, "").replace(/\\/g, "/");
      routes.set(routePath, fullPath);
      console.log(`[MAP] ${routePath} -> ${fullPath}`);
    }
  }
}

loadRoutes(API_DIR);

serve({
  port: PORT,
  async fetch(req) {
    // Reload routes on every request in dev
    routes.clear();
    loadRoutes(API_DIR);

    const url = new URL(req.url);
    const pathname = url.pathname.endsWith("/") ? url.pathname.slice(0, -1) : url.pathname;
    console.log(`[API] ${req.method} ${pathname}`);
    
    // Exact match first
    let handlerPath = routes.get(pathname);
    if (handlerPath) console.log(`[API] Exact match: ${handlerPath}`);
    let params: Record<string, string> = {};

    // Dynamic match if no exact match
    if (!handlerPath) {
      for (const [route, path] of routes.entries()) {
        const routeParts = route.split('/');
        const urlParts = url.pathname.split('/');
        
        if (routeParts.length === urlParts.length) {
          let match = true;
          const tempParams: Record<string, string> = {};
          
          for (let i = 0; i < routeParts.length; i++) {
            if (routeParts[i].startsWith('[') && routeParts[i].endsWith(']')) {
              const paramName = routeParts[i].slice(1, -1);
              tempParams[paramName] = urlParts[i];
            } else if (routeParts[i] !== urlParts[i]) {
              match = false;
              break;
            }
          }
          
          if (match) {
            handlerPath = path;
            params = tempParams;
            break;
          }
        }
      }
    }

    if (handlerPath) {
      try {
        const module = await import(handlerPath);
        const handler = module.default;
        
        if (typeof handler === "function") {
          // Inject params into request for convenience if needed, 
          // but for standard handlers we'll just pass params as second arg if they support it
          // Or just let them parse URL themselves. 
          // Most standard handlers only take req.
          return await handler(req, params);
        } else {
          return new Response("Handler not found or not a default export", { status: 500 });
        }
      } catch (error) {
        console.error(`Error in ${url.pathname}:`, error);
        return new Response(JSON.stringify({ error: String(error) }), { 
          status: 500,
          headers: { "Content-Type": "application/json" }
        });
      }
    }

    return new Response("Not Found", { status: 404 });
  },
});
