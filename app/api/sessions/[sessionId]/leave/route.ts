import { NextResponse } from 'next/server';
import { leaveSession } from '@/lib/sessions';

export async function POST(
  request: Request,
  { params }: { params: { sessionId: string } }
) {
  const { sessionId } = params;
  try {
    const body = await request.json();
    const participantId = body.participantId as string | undefined;
    if (!participantId) {
      return NextResponse.json({ error: 'Missing participant id' }, { status: 400 });
    }
    leaveSession(sessionId, participantId);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
