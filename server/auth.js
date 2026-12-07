import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { Buffer } from 'node:buffer'
import { isIP } from 'node:net'

const attemptLimit = 3
const cooldownSeconds = 5 * 60
const sessionSeconds = 7 * 24 * 60 * 60
const maxBodyBytes = 1024
const localSecret = randomBytes(32)
const digest = (value) => createHash('sha256').update(value).digest()

function localLimiter() {
  const attempts = new Map()
  return (client, valid) => {
    const now = Date.now()
    for (const [key, value] of attempts) {
      if (value.expires <= now) attempts.delete(key)
    }
    const entry = attempts.get(client) ?? { failures: 0, expires: now + cooldownSeconds * 1000 }
    if (entry.failures >= attemptLimit) {
      return { allowed: false, remaining: 0, retry_after: Math.ceil((entry.expires - now) / 1000) }
    }
    if (valid) {
      attempts.delete(client)
      return { allowed: true, remaining: attemptLimit, retry_after: 0 }
    }
    entry.failures++
    if (entry.failures === attemptLimit) entry.expires = now + cooldownSeconds * 1000
    attempts.set(client, entry)
    return { allowed: false, remaining: attemptLimit - entry.failures, retry_after: entry.failures === attemptLimit ? cooldownSeconds : 0 }
  }
}

function databaseLimiter(url, key) {
  const endpoint = new URL('/rest/v1/rpc/spin_check_login_attempt', url)
  return async (client, valid) => {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        apikey: key,
        ...(key.startsWith('eyJ') ? { Authorization: 'Bearer ' + key } : {}),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ p_client_key: client, p_password_ok: valid }),
      signal: AbortSignal.timeout(4000),
    })
    if (!response.ok) throw new Error('Sign-in limiter unavailable')
    const [result] = await response.json()
    if (typeof result?.allowed !== 'boolean' || !Number.isInteger(result.remaining) || !Number.isInteger(result.retry_after)) {
      throw new Error('Invalid sign-in limiter response')
    }
    return result
  }
}

async function readPassword(req) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') return
  if (Number(req.headers['content-length']) > maxBodyBytes) return
  let body = req.body
  if (body === undefined) {
    let size = 0
    const chunks = []
    for await (const chunk of req.iterator({ destroyOnReturn: false })) {
      size += chunk.length
      if (size > maxBodyBytes) { req.resume(); return }
      chunks.push(chunk)
    }
    body = Buffer.concat(chunks).toString('utf8')
  }
  if (typeof body === 'string') {
    if (Buffer.byteLength(body) > maxBodyBytes) return
    try { body = JSON.parse(body) } catch { return }
  }
  if (typeof body?.password === 'string' && body.password.length && Buffer.byteLength(body.password) <= 512) {
    return body.password
  }
}

export function createAuthHandler(env, { local = false } = {}) {
  const password = env.DASHBOARD_PASSWORD || (local ? 'spin-demo' : '')
  const secret = env.DASHBOARD_SESSION_SECRET?.trim() || (local ? localSecret : null)
  const secure = local ? '' : '; Secure'
  const cookieName = local ? 'spin_session' : '__Host-spin_session'
  const url = env.SUPABASE_URL?.trim() || env.VITE_SUPABASE_URL?.trim()
  const key = env.SUPABASE_SERVICE_ROLE_KEY?.trim() || env.SUPABASE_SECRET_KEY?.trim()
  const setupIssues = []
  if (!password.trim() || (!local && password.trim() === 'spin-demo')) setupIssues.push('DASHBOARD_PASSWORD needs a private value other than spin-demo.')
  if (!secret || (!local && secret.length < 32)) setupIssues.push('DASHBOARD_SESSION_SECRET needs at least 32 characters.')
  if (!local || (url && key)) {
    if (!url || !URL.canParse(url) || (!local && new URL(url).protocol !== 'https:')) {
      setupIssues.push('SUPABASE_URL needs the Supabase HTTPS project URL.')
    }
    if (!key || key.startsWith('sb_publishable_')) {
      setupIssues.push('SUPABASE_SERVICE_ROLE_KEY or SUPABASE_SECRET_KEY needs a server-side Supabase key.')
    }
  }
  const limit = setupIssues.length ? null : url && key ? databaseLimiter(url, key) : localLimiter()
  const sign = (payload) => createHmac('sha256', secret).update(payload).digest('base64url')

  function hasSession(req) {
    const cookie = req.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith(cookieName + '='))
    const token = cookie?.slice(cookieName.length + 1)
    if (!token || !/^\d+\.[\w-]{22}\.[\w-]{43}$/.test(token)) return false
    const [expires, nonce, signature] = token.split('.')
    return Number(expires) > Math.floor(Date.now() / 1000) && timingSafeEqual(digest(signature), digest(sign(expires + '.' + nonce)))
  }

  return async (req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    function send(status, payload) {
      res.statusCode = status
      res.end(JSON.stringify(payload))
    }
    function setCookie(value, age) {
      res.setHeader('Set-Cookie', cookieName + '=' + value + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' + age + secure)
    }

    if (setupIssues.length) {
      return send(503, { error: 'Dashboard sign-in is not configured on this server.', setupIssues })
    }
    if (req.method === 'GET') return send(200, { signedIn: hasSession(req) })
    if (req.method !== 'POST' && req.method !== 'DELETE') {
      res.setHeader('Allow', 'GET, POST, DELETE')
      return send(405, { error: 'Method not allowed.' })
    }
    if (req.headers['sec-fetch-site'] === 'cross-site') return send(403, { error: 'Cross-site requests are not allowed.' })
    if (req.method === 'DELETE') {
      setCookie('', 0)
      return send(200, { signedIn: false })
    }

    try {
      const input = await readPassword(req)
      if (!input) return send(400, { error: 'Enter a valid password.' })
      const forwarded = req.headers['x-vercel-forwarded-for']
      const ip = local ? req.socket.remoteAddress : typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : ''
      const client = createHmac('sha256', secret).update(isIP(ip || '') ? ip : 'unknown').digest('hex')
      const result = await limit(client, timingSafeEqual(digest(input), digest(password)))
      if (result.retry_after > 0) {
        res.setHeader('Retry-After', String(result.retry_after))
        return send(429, { error: 'Too many attempts.', retryAfter: result.retry_after })
      }
      if (!result.allowed) return send(401, { error: 'Incorrect password.', remaining: result.remaining })
      const payload = (Math.floor(Date.now() / 1000) + sessionSeconds) + '.' + randomBytes(16).toString('base64url')
      setCookie(payload + '.' + sign(payload), sessionSeconds)
      return send(200, { signedIn: true })
    } catch {
      return send(503, { error: 'Sign-in is temporarily unavailable. Please try again.' })
    }
  }
}
