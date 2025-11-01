import { NextResponse } from 'next/server';
import { joinSession, serializeSession } from '@/lib/sessions';

export async function POST(
  request: Request,
  { params }: { params: { sessionId: string } }
) {
  const { sessionId } = params;
  const body = await request.json();
  const name = (body.name as string | undefined)?.trim();

  if (!name) {
    return NextResponse.json({ error: 'Missing participant name' }, { status: 400 });
  }

  try {
    const { session, participant } = joinSession(sessionId, name);
    const payload = serializeSession(session);

    return NextResponse.json({
      participant,
      session: {
        id: payload.id,
        joinCode: payload.joinCode,
        title: payload.title
      },
      participants: payload.participants,
      messages: payload.messages
    });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 404 });
  }
}
