import {
  Activity,
  AlertTriangle,
  Bell,
  Camera,
  CheckCircle2,
  Eye,
  Film,
  Pause,
  Play,
  ShieldCheck,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { DRIVERGUARD_HUD_IMAGE } from '../../data/portfolioData';

type SidebarView = 'dashboard' | 'webcam' | 'upload' | 'alerts';

interface AlertLog {
  id: number;
  time: string;
  event: string;
  level: 'warning' | 'critical';
}

export function DriverGuardDemo() {
  const [view, setView] = useState<SidebarView>('dashboard');
  const [monitoring, setMonitoring] = useState(true);
  const [eyeOpenness, setEyeOpenness] = useState(0.82);
  const [yawnScore, setYawnScore] = useState(0.14);
  const [frameStreak, setFrameStreak] = useState(2);
  const [autoStream, setAutoStream] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const [framesCount, setFramesCount] = useState(3850);
  const [secondsElapsed, setSecondsElapsed] = useState(252);
  const [history, setHistory] = useState<Array<{ open: number; closed: number; yawn: number }>>(() =>
    Array.from({ length: 16 }, () => ({ open: 96, closed: 2, yawn: 2 })),
  );
  const [alertLogs, setAlertLogs] = useState<AlertLog[]>([
    { id: 1, time: '07:36:12 PM', event: 'Transient blink filtered (< 12 frames)', level: 'warning' },
  ]);

  const [webcamActive, setWebcamActive] = useState(false);
  const [webcamError, setWebcamError] = useState('');
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const eyeClosed = eyeOpenness < 0.34;
  const yawning = yawnScore > 0.62;
  const severe = (eyeClosed && yawning && frameStreak >= 20) || (eyeClosed && frameStreak >= 28);
  const alertActive = (eyeClosed || yawning) && frameStreak >= 12;

  const attentionPct = Math.max(
    18,
    Math.min(99, Math.round(eyeOpenness * 78 + (1 - yawnScore) * 24 - (frameStreak / 36) * 28)),
  );

  // Clean up webcam stream or object URL on unmount
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (uploadedVideoUrl) URL.revokeObjectURL(uploadedVideoUrl);
    };
  }, [uploadedVideoUrl]);

  // Attach webcam stream to video element when active
  useEffect(() => {
    if (webcamActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [webcamActive, view]);

  // Live 12 FPS simulation & analytics ticker
  useEffect(() => {
    if (!monitoring) return;
    const id = window.setInterval(() => {
      setFramesCount((f) => f + 3);
      if (autoStream) {
        setFrameStreak((prev) => {
          if (eyeOpenness < 0.34 || yawnScore > 0.62) return Math.min(36, prev + 2);
          return Math.max(0, prev - 2);
        });
      }
      setHistory((prev) => [
        ...prev.slice(1),
        {
          open: Math.max(4, Math.min(100, Math.round(eyeOpenness * 100))),
          closed: Math.max(0, Math.min(100, Math.round((1 - eyeOpenness) * 95))),
          yawn: Math.max(0, Math.min(100, Math.round(yawnScore * 92))),
        },
      ]);
    }, 350);

    const secId = window.setInterval(() => {
      setSecondsElapsed((s) => s + 1);
    }, 1000);

    return () => {
      window.clearInterval(id);
      window.clearInterval(secId);
    };
  }, [monitoring, autoStream, eyeOpenness, yawnScore]);

  // Log escalation events + optional audible chime when severe drowsiness hits
  useEffect(() => {
    if (!monitoring || (!alertActive && !severe)) return;
    const msg = severe
      ? 'Sustained fatigue -> Parking-Trigger Safety Escalation'
      : 'Consecutive drowsiness frames exceeded threshold -> Audio Warning';
    setAlertLogs((prev) => {
      if (prev[0]?.event === msg) return prev;
      return [
        {
          id: Date.now(),
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          event: msg,
          level: severe ? 'critical' : 'warning',
        },
        ...prev.slice(0, 7),
      ];
    });

    if (soundEnabled) {
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
        const ctx = audioCtxRef.current;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = severe ? 880 : 620;
        gain.gain.value = 0.05;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.14);
      } catch {
        // Ignore audio policy errors
      }
    }
  }, [alertActive, severe, monitoring, soundEnabled]);

  const startWebcam = async () => {
    setWebcamError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      streamRef.current = stream;
      setWebcamActive(true);
      setView('webcam');
    } catch {
      setWebcamError('Camera permission denied or unavailable in this browser. Simulated driver telemetry remains active.');
    }
  };

  const stopWebcam = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setWebcamActive(false);
  };

  const handleVideoFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (uploadedVideoUrl) URL.revokeObjectURL(uploadedVideoUrl);
    setUploadedVideoUrl(URL.createObjectURL(file));
    setUploadedFileName(file.name);
    setView('upload');
  };

  const formatTimer = (secs: number) => {
    const h = String(Math.floor(secs / 3600)).padStart(2, '0');
    const m = String(Math.floor((secs % 3600) / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const arcCircumference = 2 * Math.PI * 34;
  const arcOffset = arcCircumference * (1 - attentionPct / 100);

  const buildPolyline = (key: 'open' | 'closed' | 'yawn') =>
    history
      .map((pt, i) => {
        const x = (i / Math.max(history.length - 1, 1)) * 220;
        const y = 64 - (pt[key] / 100) * 56;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  return (
    <div className="rounded-2xl border border-cyan-400/35 bg-[#04091a] p-4 text-slate-100 shadow-2xl sm:p-5">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-500/25 bg-gradient-to-r from-violet-950/80 via-[#071433] to-[#040c24] px-4 py-3">
        <div>
          <div className="flex items-center gap-2 font-display text-lg font-bold text-white">
            <Eye className="h-5 w-5 text-[#22D3EE]" />
            DriverGuard AI
          </div>
          <p className="text-xs text-cyan-200/75">
            AI-Powered Driver Drowsiness &amp; Distraction Monitoring · 98.07% CNN Accuracy
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className={`font-mono font-semibold ${monitoring ? 'text-emerald-400' : 'text-amber-300'}`}>
            {monitoring ? 'System Online · 12 FPS' : 'Monitoring Paused'}
          </span>
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/35 bg-black/40 px-2.5 py-1.5 text-[11px] font-medium text-cyan-200 hover:border-cyan-300"
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            {soundEnabled ? 'Audio Alert On' : 'Audio Muted'}
          </button>
        </div>
      </div>

      {/* Main Layout: Sidebar + Telemetry Workspace */}
      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        {/* Left Navigation Sidebar */}
        <aside className="flex flex-row gap-1.5 overflow-x-auto rounded-xl border border-cyan-500/20 bg-[#060f28] p-2 lg:col-span-2 lg:flex-col">
          {([
            { id: 'dashboard', label: 'Dashboard', icon: Activity },
            { id: 'webcam', label: 'Live Webcam', icon: Camera },
            { id: 'upload', label: 'Video Upload', icon: Upload },
            { id: 'alerts', label: 'Alert History', icon: Bell },
          ] as const).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold whitespace-nowrap transition-colors ${
                  view === item.id
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/25'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </aside>

        {/* Main Workspace */}
        <div className="space-y-4 lg:col-span-10">
          {/* 4 Top KPI Status Cards */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-3">
              <div className="text-[11px] text-emerald-200/80">Live Monitoring</div>
              <div className="mt-0.5 font-display text-sm font-bold text-emerald-300">
                {monitoring ? 'Active' : 'Standby'}
              </div>
            </div>
            <div className="rounded-xl border border-violet-400/40 bg-violet-500/10 p-3">
              <div className="text-[11px] text-violet-200/80">AI Detection</div>
              <div className="mt-0.5 font-display text-sm font-bold text-violet-200">
                {monitoring ? 'Keras CNN Running' : 'Paused'}
              </div>
            </div>
            <div
              className={`rounded-xl border p-3 ${
                severe
                  ? 'border-rose-500/60 bg-rose-500/15'
                  : alertActive
                  ? 'border-amber-400/60 bg-amber-500/15'
                  : 'border-cyan-400/40 bg-cyan-500/10'
              }`}
            >
              <div className="text-[11px] text-slate-200/80">Driver State</div>
              <div
                className={`mt-0.5 font-display text-sm font-bold ${
                  severe ? 'text-rose-300' : alertActive ? 'text-amber-300' : 'text-[#22D3EE]'
                }`}
              >
                {severe ? 'Park Trigger Alert!' : alertActive ? 'Drowsiness Warning' : 'Safe Driving'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMonitoring((m) => !m)}
              className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-xs font-bold transition-transform hover:scale-[1.01] ${
                monitoring
                  ? 'border-rose-400/60 bg-gradient-to-r from-rose-600 to-red-600 text-white'
                  : 'border-emerald-400/60 bg-gradient-to-r from-emerald-600 to-teal-600 text-white'
              }`}
            >
              {monitoring ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {monitoring ? 'Stop Monitoring' : 'Start Monitoring'}
            </button>
          </div>

          {view === 'alerts' ? (
            <div className="rounded-xl border border-cyan-500/25 bg-[#060f28] p-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h4 className="font-display text-sm font-bold text-white">Consecutive-Frame Alert History</h4>
                <span className="font-mono text-xs text-cyan-300">{alertLogs.length} events</span>
              </div>
              <div className="mt-3 space-y-2">
                {alertLogs.map((log) => (
                  <div
                    key={log.id}
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                      log.level === 'critical'
                        ? 'border-rose-500/50 bg-rose-500/10 text-rose-200'
                        : 'border-amber-400/40 bg-amber-500/10 text-amber-100'
                    }`}
                  >
                    <span className="font-medium">{log.event}</span>
                    <span className="font-mono text-[11px] opacity-80">{log.time}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Center Video Feed + Sliders & Gauges */}
              <div className="grid gap-4 lg:grid-cols-12">
                {/* Video / Face Tracking Feed */}
                <div className="rounded-xl border border-cyan-500/25 bg-[#060f28] p-3.5 lg:col-span-6">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-cyan-200">
                      <Film className="h-3.5 w-3.5 text-[#22D3EE]" />
                      {view === 'webcam' && webcamActive
                        ? 'Live Webcam Feed'
                        : view === 'upload' && uploadedVideoUrl
                        ? `Video: ${uploadedFileName}`
                        : 'Driver Monitoring Feed'}
                    </span>
                    <span className="font-mono text-[11px] text-rose-400">● REC · 12 FPS</span>
                  </div>

                  <div className="relative mt-2.5 overflow-hidden rounded-xl border border-white/10 bg-[#020612]">
                    {view === 'webcam' && webcamActive ? (
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="aspect-[16/10] w-full object-cover"
                      />
                    ) : view === 'upload' && uploadedVideoUrl ? (
                      <video
                        src={uploadedVideoUrl}
                        controls
                        className="aspect-[16/10] w-full object-cover"
                      />
                    ) : (
                      <div className="relative aspect-[16/10] w-full">
                        <img
                          src={DRIVERGUARD_HUD_IMAGE}
                          alt="DriverGuard AI monitoring interface feed"
                          className="h-full w-full object-cover opacity-55"
                        />
                        {/* Interactive bounding box & biometric eye/mouth overlay */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#03091c]/60 p-3">
                          <div
                            className={`flex flex-col items-center rounded-xl border-2 px-5 py-3 transition-colors ${
                              severe
                                ? 'border-rose-500 bg-rose-950/55'
                                : alertActive
                                ? 'border-amber-400 bg-amber-950/50'
                                : 'border-emerald-400 bg-emerald-950/45'
                            }`}
                          >
                            <svg viewBox="0 0 180 86" className="w-40" aria-label="Eye and mouth EAR overlay">
                              <ellipse
                                cx="54"
                                cy="32"
                                rx="18"
                                ry={Math.max(2, eyeOpenness * 11)}
                                fill="none"
                                stroke={eyeClosed ? '#fb7185' : '#34d399'}
                                strokeWidth="2.5"
                              />
                              <ellipse
                                cx="126"
                                cy="32"
                                rx="18"
                                ry={Math.max(2, eyeOpenness * 11)}
                                fill="none"
                                stroke={eyeClosed ? '#fb7185' : '#34d399'}
                                strokeWidth="2.5"
                              />
                              <ellipse
                                cx="90"
                                cy="64"
                                rx={14 + yawnScore * 8}
                                ry={Math.max(2, yawnScore * 11)}
                                fill="none"
                                stroke={yawning ? '#f59e0b' : '#22d3ee'}
                                strokeWidth="2.5"
                              />
                            </svg>
                            <span className="mt-1 font-mono text-[11px] font-semibold text-white">
                              {eyeClosed ? 'Eyes Closed Detected' : 'Eyes Open ✓'} · Streak {frameStreak}/36
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Webcam + Upload buttons */}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => (webcamActive ? stopWebcam() : void startWebcam())}
                      className="btn-neon-cyan inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[#22D3EE]"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      {webcamActive ? 'Stop Webcam' : 'Start Live Webcam'}
                    </button>

                    <label className="btn-neon-primary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white">
                      <Upload className="h-3.5 w-3.5" />
                      Upload Video
                      <input type="file" accept="video/*" onChange={handleVideoFile} className="sr-only" />
                    </label>
                  </div>
                  {webcamError && <p className="mt-2 text-[11px] text-amber-300">{webcamError}</p>}
                </div>

                {/* Right Telemetry Gauges & Sliders */}
                <div className="flex flex-col justify-between gap-3 lg:col-span-6">
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="rounded-xl border border-cyan-500/25 bg-[#060f28] p-3">
                      <div className="text-[11px] text-slate-400">Eye Status</div>
                      <div className={`mt-1 font-display text-base font-bold ${eyeClosed ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {eyeClosed ? 'Closed' : 'Open'}
                      </div>
                    </div>
                    <div className="rounded-xl border border-cyan-500/25 bg-[#060f28] p-3">
                      <div className="text-[11px] text-slate-400">Yawn Detection</div>
                      <div className={`mt-1 font-display text-base font-bold ${yawning ? 'text-amber-300' : 'text-emerald-400'}`}>
                        {yawning ? 'Yawning' : 'No Yawn'}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 rounded-xl border border-cyan-500/25 bg-[#060f28] p-2.5">
                      <svg viewBox="0 0 80 80" className="h-12 w-12 shrink-0">
                        <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="6" />
                        <circle
                          cx="40"
                          cy="40"
                          r="34"
                          fill="none"
                          stroke={attentionPct >= 75 ? '#34d399' : attentionPct >= 45 ? '#f59e0b' : '#fb7185'}
                          strokeWidth="6"
                          strokeDasharray={arcCircumference}
                          strokeDashoffset={arcOffset}
                          strokeLinecap="round"
                          transform="rotate(-90 40 40)"
                        />
                        <text x="40" y="44" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="700">
                          {attentionPct}%
                        </text>
                      </svg>
                      <div>
                        <div className="text-[10px] text-slate-400">Attention</div>
                        <div className="text-xs font-bold text-emerald-300">
                          {attentionPct >= 75 ? 'Excellent' : attentionPct >= 45 ? 'Caution' : 'Critical'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Controls */}
                  <div className="space-y-3 rounded-xl border border-cyan-500/25 bg-[#060f28] p-3.5">
                    <div>
                      <div className="flex justify-between text-xs text-slate-300">
                        <label htmlFor="dg-ear">Eye openness (CNN EAR proxy)</label>
                        <span className="font-mono tabular-nums text-[#22D3EE]">{eyeOpenness.toFixed(2)}</span>
                      </div>
                      <input
                        id="dg-ear"
                        type="range"
                        min="0.06"
                        max="1"
                        step="0.02"
                        value={eyeOpenness}
                        onChange={(e) => setEyeOpenness(Number(e.target.value))}
                        className="mt-1 w-full accent-[#22D3EE]"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs text-slate-300">
                        <label htmlFor="dg-yawn">Yawn probability</label>
                        <span className="font-mono tabular-nums text-fuchsia-300">{yawnScore.toFixed(2)}</span>
                      </div>
                      <input
                        id="dg-yawn"
                        type="range"
                        min="0.02"
                        max="1"
                        step="0.02"
                        value={yawnScore}
                        onChange={(e) => setYawnScore(Number(e.target.value))}
                        className="mt-1 w-full accent-fuchsia-500"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs text-slate-300">
                        <label htmlFor="dg-streak">Consecutive fatigue frames</label>
                        <span className="font-mono tabular-nums text-violet-300">{frameStreak} / 36</span>
                      </div>
                      <input
                        id="dg-streak"
                        type="range"
                        min="0"
                        max="36"
                        value={frameStreak}
                        onChange={(e) => setFrameStreak(Number(e.target.value))}
                        className="mt-1 w-full accent-violet-500"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEyeOpenness(0.16);
                          setYawnScore(0.76);
                          setFrameStreak(24);
                        }}
                        className="rounded-lg border border-rose-400/55 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
                      >
                        Simulate Fatigue
                      </button>
                      <button
                        type="button"
                        onClick={() => setAutoStream((s) => !s)}
                        className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
                      >
                        {autoStream ? 'Pause Risk Buffer' : 'Resume Risk Buffer'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEyeOpenness(0.84);
                          setYawnScore(0.12);
                          setFrameStreak(0);
                        }}
                        className="rounded-lg border border-emerald-400/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-500/20"
                      >
                        Alert Driver Reset
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom 3 Panels: Detection Analytics Chart, CNN Pipeline, Session Info */}
              <div className="grid gap-3 md:grid-cols-3">
                <div className="rounded-xl border border-cyan-500/20 bg-[#060f28] p-3.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-white">Detection Analytics</span>
                    <span className="font-mono text-[10px] text-emerald-300">Open · Closed · Yawn</span>
                  </div>
                  <svg viewBox="0 0 220 68" className="mt-2 h-16 w-full overflow-visible">
                    <line x1="0" y1="64" x2="220" y2="64" stroke="rgba(255,255,255,0.1)" />
                    <polyline fill="none" stroke="#34d399" strokeWidth="2" points={buildPolyline('open')} />
                    <polyline fill="none" stroke="#fb7185" strokeWidth="1.5" points={buildPolyline('closed')} />
                    <polyline fill="none" stroke="#c084fc" strokeWidth="1.5" points={buildPolyline('yawn')} />
                  </svg>
                </div>

                <div className="rounded-xl border border-cyan-500/20 bg-[#060f28] p-3.5">
                  <div className="text-[11px] font-semibold text-white">CNN Prediction Pipeline</div>
                  <div className="mt-2.5 grid grid-cols-4 gap-1 text-center font-mono text-[9px]">
                    <div className="rounded border border-white/10 bg-black/40 p-1.5 text-cyan-200">
                      Input<br />224×224
                    </div>
                    <div className="rounded border border-white/10 bg-black/40 p-1.5 text-violet-200">
                      OpenCV<br />Norm
                    </div>
                    <div className="rounded border border-cyan-400/50 bg-cyan-500/15 p-1.5 text-white">
                      Keras<br />CNN
                    </div>
                    <div className="rounded border border-emerald-400/50 bg-emerald-500/15 p-1.5 text-emerald-200">
                      Predict<br />98.07%
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-cyan-500/20 bg-[#060f28] p-3.5">
                  <div className="text-[11px] font-semibold text-white">Session Information</div>
                  <div className="mt-2 space-y-1 font-mono text-[11px] tabular-nums text-slate-300">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Session Duration</span>
                      <span>{formatTimer(secondsElapsed)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Frames Processed</span>
                      <span>{framesCount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Alerts Issued</span>
                      <span className={alertLogs.length > 1 ? 'text-amber-300' : 'text-emerald-300'}>
                        {alertLogs.length - 1}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Bottom Status Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/25 bg-[#060f28] px-4 py-2.5 text-xs">
        <span className="inline-flex items-center gap-2 font-medium text-emerald-300">
          {severe || alertActive ? (
            <>
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              Fatigue alert active — consecutive drowsiness frames monitored
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              No Alerts — Driver is alert and focused.
            </>
          )}
        </span>
        <button
          type="button"
          onClick={() => setView(view === 'alerts' ? 'dashboard' : 'alerts')}
          className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#22D3EE] hover:underline"
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          {view === 'alerts' ? 'Back to Live Dashboard' : 'View Alert History →'}
        </button>
      </div>
    </div>
  );
}
