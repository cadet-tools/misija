const lifetime = 48 * 3600;
const maxBytes = 3000028;
const client = "https://cadet-tools.github.io";

export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    const headers = {
      "Access-Control-Allow-Origin": client,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Authorization, Content-Type",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Type": "application/octet-stream",
      "Content-Disposition": "attachment"
    };
    const respond = (status, data=null) => new Response(data,{status,headers});
    if (path === "/" && req.method === "GET") {
      const ready = env.MAPS && env.UPLOAD_CODE?.length >= 16;
      return new Response(ready ? "MISIJA · Krātuve pieslēgta. Iekopē šo adresi vadītāja panelī." :
        "MISIJA · Pārbaudi MAPS un UPLOAD_CODE (vismaz 16 rakstzīmes).",
        {status:ready?200:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});
    }
    if (req.method === "OPTIONS") return respond(204);
    try {
      if (path === "/games" && req.method === "POST") {
        if (req.headers.get("Origin") !== client || !(env.UPLOAD_CODE?.length >= 16) ||
            req.headers.get("Authorization") !== "Bearer "+env.UPLOAD_CODE) return respond(403);
        const size = Number(req.headers.get("Content-Length"));
        if (!Number.isInteger(size) || size < 29 || size > maxBytes) return respond(413);
        const bytes = await req.arrayBuffer();
        if (bytes.byteLength !== size) return respond(400);
        const id = crypto.randomUUID();
        const expiration = Math.floor(Date.now()/1000) + lifetime;
        await env.MAPS.put(id,bytes,{expiration,metadata:{expiration}});
        return respond(201,JSON.stringify({id,expiration}));
      }
      if (req.method === "GET" && /^\/games\/[a-f0-9-]{36}$/.test(path)) {
        const {value,metadata} = await env.MAPS.getWithMetadata(path.slice(7),"arrayBuffer");
        if (!value || !(metadata?.expiration > Date.now()/1000)) return respond(404);
        return respond(200,value);
      }
      return respond(404);
    } catch { return respond(503); }
  }
};
