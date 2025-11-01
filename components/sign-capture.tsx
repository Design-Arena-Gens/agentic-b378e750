'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from './session-context';

interface CameraBundle {
  camera: { stop: () => void };
  hands: { close: () => void };
}

export function SignCapturePanel() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bundleRef = useRef<CameraBundle | null>(null);
  const activeStreamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState('Initializing camera…');
  const [gestureHint, setGestureHint] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const { sendMessage, isReady } = useSession();

  useEffect(() => {
    let isMounted = true;

    const bootstrap = async () => {
      if (!videoRef.current) return;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: 640, height: 480 }
        });
        activeStreamRef.current = stream;
        videoRef.current.srcObject = stream;
        await videoRef.current.play();

        const [{ Hands }, { Camera }] = await Promise.all([
          import('@mediapipe/hands'),
          import('@mediapipe/camera_utils')
        ]);
        const hands = new Hands({
          locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
        });
        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 1,
          minDetectionConfidence: 0.6,
          minTrackingConfidence: 0.5
        });

        hands.onResults((results) => {
          if (!isMounted) return;
          const canvas = canvasRef.current;
          const video = videoRef.current;
          if (!canvas || !video) return;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

          if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            setStatus('Tracking hand');
            const landmarks = results.multiHandLandmarks[0];
            ctx.fillStyle = '#6366f1';
            landmarks.forEach((landmark) => {
              ctx.beginPath();
              ctx.arc(landmark.x * canvas.width, landmark.y * canvas.height, 4, 0, Math.PI * 2);
              ctx.fill();
            });

            const wrist = landmarks[0];
            const indexTip = landmarks[8];
            const thumbTip = landmarks[4];
            const distance = Math.sqrt(
              (indexTip.x - wrist.x) ** 2 +
                (indexTip.y - wrist.y) ** 2 +
                (indexTip.z - wrist.z) ** 2
            );
            const pinchDistance = Math.sqrt(
              (indexTip.x - thumbTip.x) ** 2 +
                (indexTip.y - thumbTip.y) ** 2 +
                (indexTip.z - thumbTip.z) ** 2
            );

            if (distance > 0.35 && pinchDistance > 0.18) {
              setGestureHint('Open palm (hello)');
            } else if (pinchDistance < 0.1) {
              setGestureHint('Pinch gesture (selection)');
            } else {
              setGestureHint('General sign captured');
            }
          } else {
            setGestureHint(null);
            setStatus('Camera active');
          }
        });

        const camera = new Camera(videoRef.current, {
          onFrame: async () => {
            if (!videoRef.current) return;
            await hands.send({ image: videoRef.current });
          },
          width: 640,
          height: 480
        });
        camera.start();
        bundleRef.current = { camera, hands };
        setStatus('Camera active');
      } catch (error) {
        console.error(error);
        setStatus('Unable to access camera');
      }
    };

    bootstrap();

    return () => {
      isMounted = false;
      bundleRef.current?.camera.stop();
      bundleRef.current?.hands.close();
      activeStreamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const handleSend = useCallback(async () => {
    if (!gestureHint) return;
    setIsSending(true);
    try {
      await sendMessage('sign', { gestureHint });
    } catch (error) {
      console.error(error);
    } finally {
      setIsSending(false);
    }
  }, [gestureHint, sendMessage]);

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-slate-950/40 p-6">
      <header>
        <h3 className="text-lg font-semibold text-white">Sign capture</h3>
        <p className="text-sm text-slate-500">
          MediaPipe-powered hand tracking surfaces gesture hints for AI translation pipelines.
        </p>
      </header>
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-slate-900/60">
        <video ref={videoRef} className="h-full w-full object-cover" playsInline muted />
        <canvas ref={canvasRef} width={640} height={480} className="absolute inset-0 h-full w-full" />
        <div className="absolute bottom-3 left-3 rounded-full bg-slate-900/80 px-3 py-1 text-xs font-medium text-slate-200">
          {status}
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">Detected gesture</p>
          <p className="text-sm font-medium text-white">{gestureHint ?? 'Waiting for signal…'}</p>
        </div>
        <button
          onClick={handleSend}
          disabled={!gestureHint || !isReady || isSending}
          className="rounded-full bg-violet-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSending ? 'Translating…' : 'Send sign'}
        </button>
      </div>
    </section>
  );
}
