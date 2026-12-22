import { NextResponse } from 'next/server'
import { clientKeyFrom, tokenBucket } from '../../../lib/auth'
import {
  PROGRESS_COOKIE,
  ROLE_COOKIE,
  WHISPER_FLAG,
  WHISPER_HEADER,
  checkFlag,
  decodeProgress,
  encodeProgress,
  hintFor,
  publicState,
} from '../../../lib/ctf'

export const dynamic = 'force-dynamic'

const COOKIE_OPTIONS = {
  httpOnly: false, // the point of the game is that players can poke at it
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: 60 * 60 * 24 * 30,
}

// Flag guessing is cheap for us but should not be free: one submission per
// second per address, bursting to 10. Keyed like the admin login, so a forged
// X-Forwarded-For can neither dodge the limit nor grow the map without bound.
const allow = tokenBucket({ burst: 10, refillMs: 1000 })

function withWhisper(response) {
  response.headers.set(WHISPER_HEADER, WHISPER_FLAG)
  return response
}

// Plant the role cookie the 'cookie' stage asks players to tamper with, but
// only when it is missing: overwriting it every GET would silently undo the
// promotion they just made in dev tools.
function withRole(request, response) {
  if (!request.cookies.get(ROLE_COOKIE)) {
    response.cookies.set(ROLE_COOKIE, 'guest', COOKIE_OPTIONS)
  }
  return response
}

function solvedFrom(request) {
  return decodeProgress(request.cookies.get(PROGRESS_COOKIE)?.value)
}

export async function GET(request) {
  const solved = solvedFrom(request)
  return withRole(
    request,
    withWhisper(
      NextResponse.json({ ...publicState(solved), hint: hintFor(solved) }),
    ),
  )
}

export async function POST(request) {
  if (!allow(clientKeyFrom(request.headers))) {
    return withWhisper(
      NextResponse.json({ error: 'Slow down: too many attempts.' }, { status: 429 }),
    )
  }

  let body
  try {
    body = await request.json()
  } catch {
    return withWhisper(NextResponse.json({ error: 'Expected JSON.' }, { status: 400 }))
  }

  const solved = solvedFrom(request)
  const id = checkFlag(body?.flag)

  if (!id) {
    return withWhisper(
      NextResponse.json({ correct: false, ...publicState(solved) }),
    )
  }

  const already = solved.includes(id)
  const next = already ? solved : [...solved, id]

  const response = withWhisper(
    NextResponse.json({
      correct: true,
      already,
      id,
      ...publicState(next),
      hint: hintFor(next),
    }),
  )
  response.cookies.set(PROGRESS_COOKIE, encodeProgress(next), COOKIE_OPTIONS)
  return response
}
