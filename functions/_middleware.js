// Runs in front of every request on Cloudflare Pages.
//
// Google was indexing the same page under several URLs (triroyal.net vs
// www.triroyal.net, /gallery vs /gallery/) and every unknown path returned
// the home page with a 200. This keeps one URL per page:
//   - triroyal.net/*        -> 301 to www.triroyal.net/*
//   - /about/ (trailing /)  -> 301 to /about
//   - unknown page paths    -> 404 status (the React 404 page still renders)
//   - known pages get a Link: rel="canonical" header, so crawlers see the
//     canonical URL before running any JavaScript.
//
// Keep ROUTES in sync with the <Route> list in src/App.jsx and with
// public/sitemap.xml.

const CANONICAL_ORIGIN = "https://www.triroyal.net"
const APEX_HOST = "triroyal.net"
const ROUTES = new Set([
  "/",
  "/about",
  "/services",
  "/projects",
  "/gallery",
  "/contact",
])

export async function onRequest(context) {
  const { request, next } = context
  const url = new URL(request.url)

  if (url.pathname.startsWith("/api/")) return next()

  const isApex = url.hostname === APEX_HOST
  const path =
    url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") || "/" : "/"

  if (isApex || path !== url.pathname) {
    const target = isApex
      ? new URL(path + url.search, CANONICAL_ORIGIN)
      : new URL(path + url.search, url.origin)
    return Response.redirect(target.toString(), 301)
  }

  const response = await next()

  // Static files (js, css, images, sitemap.xml, robots.txt) pass through.
  // A missing file comes back as index.html (the SPA fallback), which tools
  // fetching /llms.txt or /.well-known/*.json read as a broken file. Send a
  // plain 404 for those instead.
  if (/\.[a-z0-9]+$/i.test(path)) {
    const type = response.headers.get("Content-Type") || ""
    if (type.includes("text/html") && !/\.html?$/i.test(path)) {
      return new Response("Not found\n", {
        status: 404,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      })
    }
    return response
  }

  if (!ROUTES.has(path)) {
    return new Response(response.body, {
      status: 404,
      headers: response.headers,
    })
  }

  // Only advertise a canonical on the real site, not on *.pages.dev previews.
  if (url.origin !== CANONICAL_ORIGIN) return response
  const withHeader = new Response(response.body, response)
  withHeader.headers.set(
    "Link",
    `<${CANONICAL_ORIGIN}${path}>; rel="canonical"`
  )
  return withHeader
}
