'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from './session-context';

export function AudioCapturePanel() {
  const { sendMessage, isReady } = useSession();
  const [isRecording, setIsRecording] = useState(false);
  const [level, setLevel] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationRef = useRef<number | null>(null);

  const stopVisualiser = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    if (analyserRef.current) {
      analyserRef.current.disconnect();
      analyserRef.current = null;
    }
  }, []);

  const cleanUpStream = useCallback(() => {
    mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
    mediaStreamRef.current = null;
    stopVisualiser();
  }, [stopVisualiser]);

  useEffect(() => {
    return () => {
      cleanUpStream();
    };
  }, [cleanUpStream]);

  const startVisualiser = useCallback((stream: MediaStream) => {
    const audioContext = new AudioContext();
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;
    analyserRef.current = analyser;

    const source = audioContext.createMediaStreamSource(stream);
    source.connect(analyser);

    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    const updateLevel = () => {
      analyser.getByteFrequencyData(dataArray);
      const avg = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
      setLevel(Math.min(100, Math.round((avg / 255) * 100)));
      animationRef.current = requestAnimationFrame(updateLevel);
    };

    updateLevel();
  }, []);

  const handleStartRecording = useCallback(async () => {
    if (!isReady || isRecording) return;
    setError(null);

    try {
      if (!navigator.mediaDevices) {
        setError('Media devices are not supported in this browser');
        return;
      }
      if (typeof MediaRecorder === 'undefined') {
        setError('MediaRecorder API unavailable');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = recorder;
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      const toBase64 = async (blob: Blob) => {
        const arrayBuffer = await blob.arrayBuffer();
        const bytes = new Uint8Array(arrayBuffer);
        let binary = '';
        for (let i = 0; i < bytes.length; i += 1) {
          binary += String.fromCharCode(bytes[i]);
        }
        return btoa(binary);
      };

      recorder.onstop = async () => {
        try {
          const blob = new Blob(chunks, { type: 'audio/webm' });
          const base64 = await toBase64(blob);
          await sendMessage('audio', { audioBase64: base64 });
        } catch (err) {
          setError((err as Error).message);
        } finally {
          cleanUpStream();
          setIsRecording(false);
          setLevel(0);
        }
      };

      recorder.start();
      startVisualiser(stream);
      setIsRecording(true);
    } catch (err) {
      setError('Microphone access denied');
    }
  }, [cleanUpStream, isReady, isRecording, sendMessage, startVisualiser]);

  const handleStopRecording = useCallback(() => {
    if (!isRecording) return;
    mediaRecorderRef.current?.stop();
  }, [isRecording]);

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-slate-950/40 p-6">
      <header>
        <h3 className="text-lg font-semibold text-white">Speech capture</h3>
        <p className="text-sm text-slate-500">Stream live speech to generate shared transcripts instantly.</p>
      </header>

      <div className="rounded-2xl border border-white/5 bg-slate-900/60 p-6 text-center">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-primary-500/40 bg-primary-500/10">
          <span className="text-2xl font-semibold text-primary-200">{level}%</span>
        </div>
        <p className="mt-3 text-xs uppercase tracking-wide text-slate-500">Input energy</p>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={handleStartRecording}
          disabled={isRecording || !isReady}
          className="flex-1 rounded-full bg-primary-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isRecording ? 'Recording…' : 'Start recording'}
        </button>
        <button
          onClick={handleStopRecording}
          disabled={!isRecording}
          className="rounded-full bg-slate-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Stop
        </button>
      </div>

      {error && <p className="text-sm text-red-300">{error}</p>}
    </section>
  );
}
