'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import type { Modality, Participant, SessionEvent, SessionMessage } from '@/lib/types';

interface SessionContextValue {
  sessionId: string;
  joinCode: string | null;
  title: string | null;
  participant: Participant | null;
  participants: Participant[];
  messages: SessionMessage[];
  isReady: boolean;
  error: string | null;
  sendMessage: (
    modality: Modality,
    payload: Record<string, unknown>
  ) => Promise<SessionMessage | undefined>;
}

const SessionContext = createContext<SessionContextValue | undefined>(undefined);

interface ProviderProps {
  sessionId: string;
  participantName: string;
  children: React.ReactNode;
}

export function SessionProvider({ sessionId, participantName, children }: ProviderProps) {
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [messages, setMessages] = useState<SessionMessage[]>([]);
  const [joinCode, setJoinCode] = useState<string | null>(null);
  const [title, setTitle] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sourceRef = useRef<EventSource | null>(null);
  const participantIdRef = useRef<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const openEventSource = (id: string) => {
      sourceRef.current?.close();
      const source = new EventSource(`/api/sessions/${sessionId}/events?participantId=${id}`);
      source.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data) as SessionEvent;
          if (payload.type === 'message') {
            setMessages((prev) => {
              if (prev.some((entry) => entry.id === payload.payload.id)) {
                return prev;
              }
              return [...prev, payload.payload];
            });
          }
          if (payload.type === 'participants') {
            setParticipants(payload.payload);
          }
        } catch (err) {
          console.error('Failed to parse event payload', err);
        }
      };
      source.onerror = () => {
        source.close();
        setTimeout(() => {
          if (participantIdRef.current) {
            openEventSource(participantIdRef.current);
          }
        }, 2000);
      };
      sourceRef.current = source;
    };

    const join = async () => {
      try {
        const res = await fetch(`/api/sessions/${sessionId}/join`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: participantName })
        });

        if (!res.ok) {
          throw new Error('Unable to join session');
        }

        const data = await res.json();
        if (isCancelled) return;

        setParticipant(data.participant);
        setParticipants(data.participants);
        setMessages(data.messages);
        setJoinCode(data.session.joinCode);
        setTitle(data.session.title);
        participantIdRef.current = data.participant.id;
        setIsReady(true);
        setError(null);
        openEventSource(data.participant.id);
      } catch (error) {
        console.error(error);
        if (!isCancelled) {
          setError((error as Error).message ?? 'Failed to join session');
        }
      }
    };

    join();

    return () => {
      isCancelled = true;
      sourceRef.current?.close();
      if (participantIdRef.current && typeof navigator !== 'undefined' && navigator.sendBeacon) {
        const payload = JSON.stringify({ participantId: participantIdRef.current });
        const blob = new Blob([payload], { type: 'application/json' });
        navigator.sendBeacon(`/api/sessions/${sessionId}/leave`, blob);
      }
    };
  }, [participantName, sessionId]);

  const sendMessage = useCallback<SessionContextValue['sendMessage']>(
    async (modality, payload) => {
      if (!participantIdRef.current) return undefined;
      const res = await fetch(`/api/sessions/${sessionId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          participantId: participantIdRef.current,
          modality,
          payload
        })
      });

      if (!res.ok) {
        throw new Error('Unable to send message');
      }

      const data = (await res.json()) as SessionMessage;
      setMessages((prev) => {
        if (prev.some((entry) => entry.id === data.id)) {
          return prev;
        }
        return [...prev, data];
      });
      return data;
    },
    [sessionId]
  );

  const value = useMemo<SessionContextValue>(
    () => ({
      sessionId,
      participant,
      participants,
      messages,
      isReady,
      error,
      sendMessage,
      joinCode,
      title
    }),
    [error, joinCode, messages, participant, participants, sendMessage, sessionId, isReady, title]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
}
