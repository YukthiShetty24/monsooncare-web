const contentTypes = {
  html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8', jpg: 'image/jpeg', txt: 'text/plain; charset=utf-8',
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (pathname === '/api/draft' && request.method === 'POST') {
      return draft(request, env.GEMINI_API_KEY, env.GEMINI_MODEL || undefined)
    }
    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405 })
    const normalized = pathname.replace(/\/$/, '')
    const match = [pathname, `${normalized}/index.html`].find(path => Object.hasOwn(files, path))
    const filename = match ?? '/404.html'
    const compressed = Uint8Array.from(atob(files[filename]), char => char.charCodeAt(0))
    const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))
    const headers = {
      'Content-Type': contentTypes[filename.split('.').pop()] ?? 'application/octet-stream',
      'Cache-Control': filename.startsWith('/_next/static/') ? 'public, max-age=31536000, immutable' : 'no-cache',
    }
    return new Response(request.method === 'HEAD' ? null : stream, { status: match ? 200 : 404, headers })
  },
}
