import {
  AlertTriangle,
  Bell,
  Code2,
  Cpu,
  FolderOpen,
  Globe,
  MessageSquare,
  Mic,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Wifi,
  Youtube,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { HONEY_HUD_IMAGE } from '../../data/portfolioData';

const HONEY_STAGES = ['Wake Word', 'STT', 'Intent Router', 'Permission Gate', 'LLM API', 'TTS'];
const HONEY_SAMPLES = [
  'Open VS Code workspace and start focus timer',
  'Summarize today’s ML notes in three bullet points',
  'Delete temporary downloads folder',
  'Explain precision vs recall for imbalanced datasets',
];

const QUICK_APPS = [
  { label: 'Browser', command: 'Open default web browser workspace', icon: Globe, accent: 'text-emerald-400 border-emerald-500/40' },
  { label: 'VS Code', command: 'Open VS Code editor and load Python project', icon: Code2, accent: 'text-cyan-400 border-cyan-500/40' },
  { label: 'ChatGPT', command: 'Query LLM reasoning agent for code review', icon: MessageSquare, accent: 'text-violet-300 border-violet-500/40' },
  { label: 'YouTube', command: 'Open YouTube AI engineering lectures', icon: Youtube, accent: 'text-rose-400 border-rose-500/40' },
  { label: 'Files', command: 'Open project workspace directory safely', icon: FolderOpen, accent: 'text-amber-300 border-amber-500/40' },
  { label: 'Settings', command: 'Inspect H.O.N.E.Y. voice permissions', icon: Settings, accent: 'text-slate-200 border-slate-400/40' },
];

function classifyHoney(input: string) {
  const lower = input.toLowerCase();
  if (/delete|remove|wipe|format|shutdown/.test(lower)) {
    return {
      intent: 'DESTRUCTIVE_LOCAL_ACTION',
      permission: 'Blocked at Permission Gate',
      safe: false,
      activeStop: 3,
      bubble: 'Hold on — destructive file or system operations require your explicit confirmation before execution.',
    };
  }
  if (/open|launch|start|play|timer|app|code|browser|youtube|files|settings|inspect/.test(lower)) {
    return {
      intent: 'DESKTOP_AUTOMATION',
      permission: 'Allowlisted action executed',
      safe: true,
      activeStop: 5,
      bubble: `Executing allowlisted command: "${input}". Desktop module triggered and audio confirmation ready.`,
    };
  }
  return {
    intent: 'LLM_KNOWLEDGE_QUERY',
    permission: 'Read-only reasoning',
    safe: true,
    activeStop: 5,
    bubble: `Analyzed "${input}" via LLM reasoning layer — extensible to RAG memory and contextual tool calling.`,
  };
}

export function HoneyHudDemo() {
  const [command, setCommand] = useState(HONEY_SAMPLES[0]);
  const [stageIdx, setStageIdx] = useState(5);
  const [running, setRunning] = useState(false);
  const [listening, setListening] = useState(false);
  const [result, setResult] = useState(() => classifyHoney(HONEY_SAMPLES[0]));
  const [notifications, setNotifications] = useState<Array<{ id: number; text: string; warn?: boolean }>>([
    { id: 1, text: 'Wake word engine armed ("Hey Honey")' },
    { id: 2, text: 'Permission guardrail layer active' },
    { id: 3, text: 'Desktop automation bridge ready' },
  ]);
  const [clockText, setClockText] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  );
  const [tickPhase, setTickPhase] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTickPhase((p) => (p + 1) % 360);
      setClockText(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 180);
    return () => window.clearInterval(id);
  }, []);

  const runPipeline = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setCommand(clean);
    const classified = classifyHoney(clean);
    setResult(classified);
    setRunning(true);
    setStageIdx(0);

    setNotifications((prev) => [
      {
        id: Date.now(),
        text: `${classified.safe ? 'OK' : 'GATE'}: ${clean}`,
        warn: !classified.safe,
      },
      ...prev.slice(0, 3),
    ]);

    let step = 0;
    const timer = window.setInterval(() => {
      step += 1;
      if (step >= classified.activeStop) {
        setStageIdx(classified.activeStop);
        setRunning(false);
        window.clearInterval(timer);
      } else {
        setStageIdx(step);
      }
    }, 210);
  };

  const triggerWakeWord = () => {
    setListening(true);
    window.setTimeout(() => {
      setListening(false);
      runPipeline('Open VS Code workspace and summarize architecture');
    }, 850);
  };

  const cpuVal = running ? 34 : 12 + (tickPhase % 5);
  const ramVal = running ? 54 : 48;

  return (
    <div className="rounded-2xl border border-emerald-400/35 bg-[#030b08] p-4 text-emerald-50 shadow-2xl sm:p-5">
      {/* Top HUD Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-500/20 pb-3">
        <div>
          <div className="flex items-center gap-2 font-display text-lg font-bold tracking-wide text-emerald-300">
            <Sparkles className="h-4 w-4 text-amber-300" />
            H.O.N.E.Y.
          </div>
          <p className="font-mono text-[11px] text-emerald-200/70">
            Modular Intelligent Voice Assistant · 80% faster desktop automation
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={triggerWakeWord}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-3 py-1.5 font-mono text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25"
          >
            <Mic className="h-3.5 w-3.5" />
            {listening ? 'Wake Word Heard...' : 'Say "Hey Honey"'}
          </button>
          <span className="rounded-lg border border-emerald-500/30 bg-black/50 px-2.5 py-1.5 font-mono text-xs tabular-nums text-emerald-300">
            {clockText}
          </span>
        </div>
      </div>

      {/* Main 3-Column Cyberpunk Dashboard */}
      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        {/* Left HUD Column: Voice Status + Notifications */}
        <div className="space-y-4 lg:col-span-3">
          <div className="rounded-xl border border-emerald-500/30 bg-[#05140f]/90 p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-emerald-300">Voice Status</span>
              <span className="font-mono text-[11px] text-emerald-400">
                {running ? 'Processing' : listening ? 'Listening...' : 'Ready'}
              </span>
            </div>

            {/* Live animated waveform bars */}
            <div className="mt-3 flex h-11 items-center justify-between gap-1 rounded-lg border border-emerald-500/20 bg-black/50 px-2.5">
              {Array.from({ length: 18 }).map((_, i) => {
                const amp = running || listening
                  ? 25 + Math.abs(Math.sin(tickPhase * 0.65 + i * 0.7)) * 70
                  : 18 + Math.abs(Math.sin(tickPhase * 0.25 + i * 0.5)) * 35;
                return (
                  <span
                    key={i}
                    style={{ height: `${Math.round(amp)}%` }}
                    className="w-1 rounded-full bg-gradient-to-t from-emerald-600 to-cyan-300 transition-all duration-150"
                  />
                );
              })}
            </div>

            <div className="mt-3 flex items-center justify-between text-[11px] text-emerald-200/80">
              <span>Wake Word:</span>
              <span className="font-mono text-emerald-300">&ldquo;Hey Honey&rdquo;</span>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-500/30 bg-[#05140f]/90 p-3.5">
            <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-emerald-300">
              <Bell className="h-3.5 w-3.5" />
              Notifications
            </div>
            <ul className="mt-2.5 space-y-2 text-xs">
              {notifications.map((n) => (
                <li
                  key={n.id}
                  className={`flex items-start gap-2 rounded-lg border px-2.5 py-1.5 ${
                    n.warn
                      ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                      : 'border-emerald-500/20 bg-black/35 text-emerald-100/90'
                  }`}
                >
                  {n.warn ? (
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                  ) : (
                    <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  )}
                  <span className="line-clamp-2 leading-snug">{n.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Center Hologram Visual + Live Speech Bubble + Pipeline */}
        <div className="flex flex-col justify-between gap-3 lg:col-span-6">
          <div className="relative overflow-hidden rounded-xl border border-emerald-400/35 bg-black">
            <img
              src={HONEY_HUD_IMAGE}
              alt="H.O.N.E.Y. cyberpunk hologram assistant HUD"
              className="aspect-[16/9] w-full object-cover opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#030b08] via-black/25 to-transparent" />

            {/* Live response overlay */}
            <div className="absolute right-3 bottom-3 left-3 rounded-xl border border-emerald-400/40 bg-[#03100b]/92 p-3 backdrop-blur-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                <span className="text-cyan-300">{result.intent}</span>
                <span className={result.safe ? 'text-emerald-300' : 'text-amber-300'}>
                  {result.permission}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-emerald-50">{result.bubble}</p>
            </div>
          </div>

          {/* 6-Stage Interactive Pipeline Telemetry */}
          <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
            {HONEY_STAGES.map((stage, i) => {
              const active = i === stageIdx;
              const done = i < stageIdx;
              const halted = !result.safe && i === 3 && stageIdx === 3;
              return (
                <div
                  key={stage}
                  className={`rounded-lg border px-2 py-1.5 text-center font-mono text-[10px] transition-all ${
                    halted
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : active
                      ? 'border-cyan-400 bg-emerald-500/25 text-white'
                      : done
                      ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300'
                      : 'border-emerald-500/20 bg-black/40 text-emerald-200/50'
                  }`}
                >
                  {stage}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right HUD Column: System Info + Quick Access App Launcher */}
        <div className="space-y-4 lg:col-span-3">
          <div className="rounded-xl border border-emerald-500/30 bg-[#05140f]/90 p-3.5">
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-emerald-300">
              <span className="inline-flex items-center gap-1.5">
                <Cpu className="h-3.5 w-3.5" />
                System Info
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400">
                <Wifi className="h-3 w-3" />
                Online
              </span>
            </div>

            <div className="mt-2.5 space-y-1.5 font-mono text-xs tabular-nums text-emerald-100/90">
              <div className="flex justify-between">
                <span className="text-emerald-200/65">CPU Usage</span>
                <span>{cpuVal}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-200/65">RAM Usage</span>
                <span>{ramVal}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-200/65">Disk Usage</span>
                <span>32%</span>
              </div>
            </div>

            <div className="mt-3 flex h-7 items-end gap-1">
              {[42, 65, 38, 72, 54, 88, 60, 94, 48, 75].map((h, idx) => (
                <div
                  key={idx}
                  style={{ height: `${Math.min(100, (h + (tickPhase % 14)) % 100 || 35)}%` }}
                  className="flex-1 rounded-t-sm bg-emerald-400/75 transition-all duration-200"
                />
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-emerald-500/30 bg-[#05140f]/90 p-3.5">
            <div className="font-mono text-[11px] uppercase tracking-wider text-emerald-300">
              Quick Access Modules
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {QUICK_APPS.map((app) => {
                const Icon = app.icon;
                return (
                  <button
                    key={app.label}
                    type="button"
                    onClick={() => runPipeline(app.command)}
                    className={`flex flex-col items-center justify-center gap-1 rounded-lg border bg-black/50 p-2 text-[10px] font-medium transition-transform hover:scale-105 hover:bg-emerald-500/15 ${app.accent}`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{app.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Command Input Dock */}
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') runPipeline(command);
          }}
          placeholder="Type a message or speak to H.O.N.E.Y..."
          className="flex-1 rounded-xl border border-emerald-500/35 bg-[#05140f] px-4 py-2.5 text-sm text-white placeholder-emerald-200/40 focus:border-emerald-400 focus:outline-none"
        />
        <button
          type="button"
          onClick={() => runPipeline(command)}
          disabled={running}
          className="btn-neon-primary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          {running ? 'Routing...' : 'Execute'}
        </button>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-emerald-200/75">
        <span>Try voice commands:</span>
        {HONEY_SAMPLES.map((sample) => (
          <button
            key={sample}
            type="button"
            onClick={() => runPipeline(sample)}
            className="underline decoration-emerald-400/50 underline-offset-4 hover:text-emerald-200"
          >
            {sample}
          </button>
        ))}
      </div>
    </div>
  );
}
