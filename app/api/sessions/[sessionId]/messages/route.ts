import { NextResponse } from 'next/server';
import { appendMessage, getSession } from '@/lib/sessions';
import type { Modality } from '@/lib/types';
import { runTranslation } from '@/lib/ai';

export async function POST(
  request: Request,
  { params }: { params: { sessionId: string } }
) {
  const { sessionId } = params;
  const body = await request.json();
  const participantId = body.participantId as string | undefined;
  const modality = body.modality as Modality | undefined;
  const payload = body.payload as Record<string, unknown> | undefined;

  if (!participantId || !modality || !payload) {
    return NextResponse.json({ error: 'Missing payload' }, { status: 400 });
  }

  const session = getSession(sessionId);
  if (!session) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  }

  const participant = session.participants.get(participantId);
  if (!participant) {
    return NextResponse.json({ error: 'Participant not found' }, { status: 404 });
  }

  try {
    const translation = await runTranslation(modality, payload as never);
    const message = appendMessage(sessionId, {
      participantId,
      participantName: participant.name,
      modality,
      transcript: translation.transcript,
      translation: translation.translation,
      confidence: translation.confidence,
      metadata: translation.metadata
    });

    return NextResponse.json(message);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
