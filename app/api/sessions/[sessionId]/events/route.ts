import { NextResponse } from 'next/server';
import { getSession, serializeSession, subscribeToSession } from '@/lib/sessions';
import type { SessionEvent } from '@/lib/types';

export const runtime = 'nodejs';

export async function GET(
  request: Request,
  { params }: { params: { sessionId: string } }
) {
  const { sessionId } = params;
  const session = getSession(sessionId);
  if (!session) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (event: SessionEvent) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      const payload = serializeSession(session);
      send({ type: 'participants', payload: payload.participants });
      payload.messages.forEach((message) => send({ type: 'message', payload: message }));

      const unsubscribe = subscribeToSession(sessionId, send);
      const keepAlive = setInterval(() => {
        controller.enqueue(encoder.encode(': keep-alive\n\n'));
      }, 15000);

      const abortHandler = () => {
        clearInterval(keepAlive);
        unsubscribe();
        controller.close();
      };

      request.signal.addEventListener('abort', abortHandler);
    },
    cancel() {
      // noop: handled in abort handler
    }
  });

  return new Response(stream, {
    headers: {
      'Cache-Control': 'no-store',
      'Content-Type': 'text/event-stream',
      Connection: 'keep-alive'
    }
  });
}
