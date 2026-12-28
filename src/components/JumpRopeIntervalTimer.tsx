"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import AmazonButton from "@/components/AmazonButton";

interface TimerPreset {
  id: string;
  name: string;
  badge: string;
  workSec: number;
  restSec: number;
  rounds: number;
  prepSec: number;
  paceRpm: number;
  description: string;
}

const PRESETS: TimerPreset[] = [
  {
    id: "boxeo-pro",
    name: "Asaltos Boxeo Pro",
    badge: "3:00 / 1:00",
    workSec: 180,
    restSec: 60,
    rounds: 6,
    prepSec: 10,
    paceRpm: 125,
    description: "Estructura clásica de gimnasio de boxeo con aviso de últimos 10 segundos.",
  },
  {
    id: "boxeo-2min",
    name: "Boxeo Acondicionamiento",
    badge: "2:00 / 0:30",
    workSec: 120,
    restSec: 30,
    rounds: 6,
    prepSec: 10,
    paceRpm: 130,
    description: "Ideal para calentamiento de sparring, paso del boxeador y footwork.",
  },
  {
    id: "tabata",
    name: "Tabata Explosivo",
    badge: "0:20 / 0:10 × 8",
    workSec: 20,
    restSec: 10,
    rounds: 8,
    prepSec: 10,
    paceRpm: 155,
    description: "4 minutos de máxima intensidad metabólica (sprints o double unders).",
  },
  {
    id: "hiit-cardio",
    name: "HIIT Quema Grasa",
    badge: "0:45 / 0:15 × 10",
    workSec: 45,
    restSec: 15,
    rounds: 10,
    prepSec: 10,
    paceRpm: 135,
    description: "10 minutos efectivos de alta densidad cardiovascular y efecto EPOC.",
  },
  {
    id: "emom",
    name: "EMOM CrossFit",
    badge: "1:00 × 10",
    workSec: 50,
    restSec: 10,
    rounds: 10,
    prepSec: 10,
    paceRpm: 145,
    description: "Cada minuto ejecuta tu serie objetivo de double unders y descansa lo sobrante.",
  },
  {
    id: "principiante",
    name: "Iniciación Anti-Fatiga",
    badge: "0:30 / 0:30 × 8",
    workSec: 30,
    restSec: 30,
    rounds: 8,
    prepSec: 10,
    paceRpm: 105,
    description: "Progresión segura para adaptar gemelos, sóleo y tibia sin sobrecarga.",
  },
];

type TimerPhase = "idle" | "prep" | "work" | "rest" | "done";

function formatClock(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export default function JumpRopeIntervalTimer() {
  const [activePreset, setActivePreset] = useState<string>("boxeo-pro");
  const [workSec, setWorkSec] = useState<number>(180);
  const [restSec, setRestSec] = useState<number>(60);
  const [rounds, setRounds] = useState<number>(6);
  const [prepSec, setPrepSec] = useState<number>(10);
  const [paceRpm, setPaceRpm] = useState<number>(125);
  const [muted, setMuted] = useState<boolean>(false);

  const [phase, setPhase] = useState<TimerPhase>("idle");
  const [currentRound, setCurrentRound] = useState<number>(1);
  const [remaining, setRemaining] = useState<number>(180);
  const [running, setRunning] = useState<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const warnedTenRef = useRef<boolean>(false);

  const playTone = useCallback(
    (type: "bell" | "double-bell" | "clack" | "finish") => {
      if (muted || typeof window === "undefined") return;
      try {
        const AudioCtx =
          window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") ctx.resume().catch(() => {});

        const now = ctx.currentTime;
        const strike = (start: number, freq: number, dur: number, gainPeak: number) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = type === "clack" ? "triangle" : "sine";
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + dur + 0.02);
        };

        if (type === "bell") {
          strike(now, 880, 0.55, 0.25);
          strike(now, 1320, 0.45, 0.14);
        } else if (type === "double-bell") {
          strike(now, 740, 0.3, 0.22);
          strike(now + 0.22, 740, 0.45, 0.22);
        } else if (type === "clack") {
          strike(now, 1180, 0.08, 0.22);
          strike(now + 0.12, 1180, 0.08, 0.22);
          strike(now + 0.24, 1180, 0.08, 0.22);
        } else {
          strike(now, 660, 0.25, 0.2);
          strike(now + 0.2, 880, 0.25, 0.22);
          strike(now + 0.42, 1175, 0.65, 0.26);
        }
      } catch {
        // ignore audio errors
      }
    },
    [muted]
  );

  const selectPreset = (p: TimerPreset) => {
    setActivePreset(p.id);
    setWorkSec(p.workSec);
    setRestSec(p.restSec);
    setRounds(p.rounds);
    setPrepSec(p.prepSec);
    setPaceRpm(p.paceRpm);
    setRunning(false);
    setPhase("idle");
    setCurrentRound(1);
    setRemaining(p.workSec);
    warnedTenRef.current = false;
  };

  const handleStartPause = () => {
    if (running) {
      setRunning(false);
      return;
    }
    if (phase === "idle" || phase === "done") {
      setCurrentRound(1);
      warnedTenRef.current = false;
      if (prepSec > 0) {
        setPhase("prep");
        setRemaining(prepSec);
      } else {
        setPhase("work");
        setRemaining(workSec);
        playTone("bell");
      }
    }
    setRunning(true);
  };

  const handleReset = () => {
    setRunning(false);
    setPhase("idle");
    setCurrentRound(1);
    setRemaining(workSec);
    warnedTenRef.current = false;
  };

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        const next = prev - 1;
        if (phase === "work" && workSec >= 30 && next === 10 && !warnedTenRef.current) {
          warnedTenRef.current = true;
          playTone("clack");
        }
        if (next > 0) return next;

        // Phase transition
        if (phase === "prep") {
          setPhase("work");
          warnedTenRef.current = false;
          playTone("bell");
          return workSec;
        }
        if (phase === "work") {
          if (currentRound >= rounds) {
            setPhase("done");
            setRunning(false);
            playTone("finish");
            return 0;
          }
          if (restSec > 0) {
            setPhase("rest");
            playTone("double-bell");
            return restSec;
          }
          setCurrentRound((r) => r + 1);
          warnedTenRef.current = false;
          playTone("bell");
          return workSec;
        }
        if (phase === "rest") {
          setCurrentRound((r) => r + 1);
          setPhase("work");
          warnedTenRef.current = false;
          playTone("bell");
          return workSec;
        }
        return 0;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, phase, currentRound, rounds, workSec, restSec, playTone]);

  const totalActiveSec = workSec * rounds;
  const totalSessionSec = totalActiveSec + restSec * Math.max(0, rounds - 1);
  const estJumps = Math.round((totalActiveSec / 60) * paceRpm);
  const estKcal = Math.round((totalActiveSec / 60) * 12.2);

  const phaseTotal =
    phase === "prep" ? Math.max(1, prepSec) : phase === "rest" ? Math.max(1, restSec) : Math.max(1, workSec);
  const progressPct =
    phase === "idle" ? 0 : phase === "done" ? 100 : Math.min(100, Math.max(0, ((phaseTotal - remaining) / phaseTotal) * 100));

  const phaseTheme =
    phase === "work" && remaining <= 10 && workSec >= 30
      ? { label: "ÚLTIMOS 10 SEGUNDOS · SPRINT", bg: "bg-[#c8101a]", text: "text-white" }
      : phase === "work"
        ? { label: "SALTO ACTIVO", bg: "bg-[#100d0c]", text: "text-white" }
        : phase === "rest"
          ? { label: "DESCANSO ACTIVO", bg: "bg-[#0a2a9c]", text: "text-white" }
          : phase === "prep"
            ? { label: "PREPÁRATE · AGARRA TU CUERDA", bg: "bg-[#7a4a00]", text: "text-white" }
            : phase === "done"
              ? { label: "SESIÓN COMPLETADA", bg: "bg-emerald-900", text: "text-white" }
              : { label: "LISTO PARA ENTRENAR", bg: "bg-[#100d0c]", text: "text-white" };

  return (
    <section
      id="temporizador"
      className="relative z-10 scroll-mt-24 border-t border-[#100d0c]/12 bg-[#ece0d8] py-16 sm:py-24"
    >
      <div className="wrap">
        <div className="max-w-3xl">
          <span className="inline-flex rounded-full bg-[#0a2a9c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Temporizador Interactivo con Campana · Boxeo · Tabata · EMOM
          </span>
          <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
            Organiza tus asaltos al segundo.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
            Elige un protocolo probado o personaliza tiempos de salto, descanso y rondas. Incluye
            avisos acústicos de campana de gimnasio y alerta de últimos 10 segundos.
          </p>
        </div>

        {/* Presets */}
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => selectPreset(p)}
              className={`rounded-2xl border p-4 text-left transition-all ${
                activePreset === p.id
                  ? "border-[#c8101a] bg-white shadow-md ring-2 ring-[#c8101a]/25"
                  : "border-[#100d0c]/12 bg-white/75 hover:border-[#100d0c]/40"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-black text-[#100d0c]">{p.name}</span>
                <span className="rounded-full bg-[#ece0d8] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#100d0c]">
                  {p.badge}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#100d0c]/70">{p.description}</p>
            </button>
          ))}
        </div>

        {/* Timer Console */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div
            className={`flex flex-col justify-between rounded-[2rem] p-7 shadow-xl transition-colors duration-300 sm:p-10 lg:col-span-7 ${phaseTheme.bg} ${phaseTheme.text}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex rounded-full bg-white/15 px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-wider">
                {phaseTheme.label}
              </span>
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className="rounded-full border border-white/25 px-3.5 py-1 font-mono text-xs font-bold hover:bg-white/15"
              >
                {muted ? "🔇 Audio silenciado" : "🔔 Campana activa"}
              </button>
            </div>

            <div className="my-8 text-center">
              <p className="font-mono text-xs uppercase tracking-widest opacity-75">
                Ronda {Math.min(currentRound, rounds)} de {rounds}
              </p>
              <p
                className="mt-2 font-mono font-black leading-none tracking-tight"
                style={{ fontSize: "clamp(64px, 11vw, 124px)" }}
              >
                {formatClock(remaining)}
              </p>
              <div className="mx-auto mt-6 h-3 w-full max-w-md overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-[#c8101a] transition-all duration-300"
                  style={{ width: `${progressPct.toFixed(1)}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleStartPause}
                className="btn min-w-[180px] text-lg"
              >
                {running ? "Pausar" : phase === "idle" || phase === "done" ? "Iniciar sesión" : "Reanudar"}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[56px] items-center justify-center rounded-full border border-white/25 px-7 text-base font-black text-white transition-colors hover:bg-white/15"
              >
                Reiniciar
              </button>
            </div>
          </div>

          {/* Custom Config & Session Stats */}
          <div className="flex flex-col justify-between rounded-[2rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm sm:p-8 lg:col-span-5">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                Ajuste Manual del Circuito
              </p>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-bold text-[#100d0c]/70">Trabajo (seg)</span>
                  <input
                    type="number"
                    min={10}
                    max={600}
                    step={5}
                    value={workSec}
                    disabled={running}
                    onChange={(e) => {
                      const val = Math.max(10, Math.min(600, Number(e.target.value) || 30));
                      setWorkSec(val);
                      if (phase === "idle") setRemaining(val);
                    }}
                    className="mt-1 w-full rounded-xl border border-[#100d0c]/20 bg-[#faf5f2] px-3 py-2 font-mono text-base font-black text-[#100d0c]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-bold text-[#100d0c]/70">Descanso (seg)</span>
                  <input
                    type="number"
                    min={0}
                    max={300}
                    step={5}
                    value={restSec}
                    disabled={running}
                    onChange={(e) => setRestSec(Math.max(0, Math.min(300, Number(e.target.value) || 0)))}
                    className="mt-1 w-full rounded-xl border border-[#100d0c]/20 bg-[#faf5f2] px-3 py-2 font-mono text-base font-black text-[#100d0c]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-bold text-[#100d0c]/70">Rondas / Asaltos</span>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={rounds}
                    disabled={running}
                    onChange={(e) => setRounds(Math.max(1, Math.min(30, Number(e.target.value) || 1)))}
                    className="mt-1 w-full rounded-xl border border-[#100d0c]/20 bg-[#faf5f2] px-3 py-2 font-mono text-base font-black text-[#100d0c]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-bold text-[#100d0c]/70">Preparación (seg)</span>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    value={prepSec}
                    disabled={running}
                    onChange={(e) => setPrepSec(Math.max(0, Math.min(30, Number(e.target.value) || 0)))}
                    className="mt-1 w-full rounded-xl border border-[#100d0c]/20 bg-[#faf5f2] px-3 py-2 font-mono text-base font-black text-[#100d0c]"
                  />
                </label>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-2 rounded-2xl bg-[#faf5f2] p-4 text-center">
                <div>
                  <p className="font-mono text-[10px] uppercase text-[#100d0c]/55">Duración</p>
                  <p className="mt-1 font-mono text-lg font-black text-[#100d0c]">
                    {formatClock(totalSessionSec)}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase text-[#100d0c]/55">Saltos est.</p>
                  <p className="mt-1 font-mono text-lg font-black text-[#0a2a9c]">
                    ~{estJumps.toLocaleString("es-ES")}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase text-[#100d0c]/55">Gasto est.</p>
                  <p className="mt-1 font-mono text-lg font-black text-[#c8101a]">~{estKcal} kcal</p>
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-[#100d0c]/10 pt-5">
              <p className="text-xs leading-relaxed text-[#100d0c]/70">
                ¿Prefieres un temporizador físico con vibración o pantalla LED mural para tu zona de
                salto y boxeo sin depender del móvil?
              </p>
              <div className="mt-3">
                <AmazonButton
                  queryES="Gymboss temporizador intervalos boxeo"
                  queryUS="Gymboss interval timer boxing"
                  label="Ver temporizadores físicos"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
