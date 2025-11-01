import { NextResponse } from 'next/server';
import { createSession, serializeSession } from '@/lib/sessions';

export async function POST(request: Request) {
  const body = await request.json();
  const hostName = (body.hostName as string | undefined)?.trim();
  const title = (body.title as string | undefined)?.trim();

  if (!hostName || !title) {
    return NextResponse.json({ error: 'Missing host name or title' }, { status: 400 });
  }

  const session = createSession(title, hostName);

  return NextResponse.json({
    sessionId: session.id,
    joinCode: session.joinCode,
    session: serializeSession(session)
  });
}
