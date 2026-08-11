/**
 * Photobooth.jsx — Maximum The Ultimate Booth
 * SolidJS + TailwindCSS photobooth flow (Home → Countdown → Review)
 *
 * Swap the CAMERA PLACEHOLDER block in <CaptureView> for a real <video>
 * element once you wire up getUserMedia.
 */

import { createSignal, onCleanup, Show, Switch, Match, For } from "solid-js";

const COUNTDOWN_START = 5;
const FLASH_DURATION_MS = 900;
const TOAST_DURATION_MS = 2200;
const HOME_REDIRECT_DELAY_MS = 1500;

const fontDisplay = { "font-family": "'Syne', sans-serif" };
const fontLogo = { "font-family": "'DM Sans', sans-serif" };
const fontBody = { "font-family": "'Inter', sans-serif" };
const fontSnap = { "font-family": "'DM Sans', sans-serif" };

export default function Photobooth() {
  // ---- App state machine -----------------------------------------------
  const [view, setView] = createSignal("home"); // 'home' | 'frame-selection' | 'counting' | 'reviewing'
  const [frame, setFrame] = createSignal("classic-white");
  const [count, setCount] = createSignal(COUNTDOWN_START);
  const [flash, setFlash] = createSignal(false);
  const [toast, setToast] = createSignal(false);

  let countdownInterval;
  let flashTimeout;
  let toastTimeout;
  let redirectTimeout;

  const clearAllTimers = () => {
    clearInterval(countdownInterval);
    clearTimeout(flashTimeout);
    clearTimeout(toastTimeout);
    clearTimeout(redirectTimeout);
  };

  const goToFrameSelection = () => {
    setView("frame-selection");
  };

  const startSession = () => {
    clearAllTimers();
    setToast(false);
    setFlash(false);
    setCount(COUNTDOWN_START);
    setView("counting");

    countdownInterval = setInterval(() => {
      setCount((prev) => {
        if (prev <= 1) {
          clearInterval(countdownInterval);
          captureShot();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const captureShot = () => {
    setFlash(true);
    flashTimeout = setTimeout(() => {
      setFlash(false);
      setView("reviewing");
    }, FLASH_DURATION_MS);
  };

  const handleRetake = () => {
    goToFrameSelection();
  };

  const handleConfirmPrint = () => {
    setToast(true);
    toastTimeout = setTimeout(() => setToast(false), TOAST_DURATION_MS);
    redirectTimeout = setTimeout(() => setView("home"), HOME_REDIRECT_DELAY_MS);
  };

  const handleBackToHome = () => {
    clearAllTimers();
    setToast(false);
    setFlash(false);
    setView("home");
  };

  onCleanup(clearAllTimers);

  return (
    <div
      class="relative flex h-screen w-full flex-col overflow-hidden bg-[#131313] text-[#e5e2e1] antialiased"
      style={fontBody}
    >
      {/* Global keyframes for the capture flash */}
      <style>{`
        @keyframes maximum-the-ultimate-flash {
          0%   { opacity: 0; }
          15%  { opacity: 1; }
          100% { opacity: 0; }
        }
        
        .maximum-the-ultimate-flash-overlay {
          animation: maximum-the-ultimate-flash 0.7s ease-out forwards;
        }

        @keyframes snap-text-pop {
          0% { transform: scale(1.5); opacity: 0; letter-spacing: 0.1em; }
          15% { transform: scale(1); opacity: 1; letter-spacing: -0.05em; }
          80% { transform: scale(1); opacity: 1; letter-spacing: -0.05em; }
          100% { transform: scale(0.9); opacity: 0; }
        }
        .animate-snap-text {
          animation: snap-text-pop 0.7s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }

        @keyframes slide-up-fade {
          0% { opacity: 0; transform: translateY(60px) scale(0.95); filter: blur(10px); }
          100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
        }
        .animate-slide-up-fade {
          animation: slide-up-fade 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        
        @keyframes photo-reveal {
          0% { opacity: 0; transform: scale(1.1); filter: brightness(2) contrast(1.5); }
          100% { opacity: 1; transform: scale(1); filter: brightness(1) contrast(1); }
        }
        .animate-photo-reveal {
          animation: photo-reveal 0.9s cubic-bezier(0.25, 1, 0.5, 1) forwards;
        }

        /* Frame Styles */
        .frame-preview {
            transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            overflow: hidden;
        }
        
        .frame-classic-white {
            padding: 12px 0;
            padding-bottom: 36px;
            background: #ffffff;
            box-shadow: inset 0 0 0 1px rgba(0,0,0,0.1);
        }
        
        .frame-modern-black {
            padding: 16px 0;
            padding-bottom: 48px;
            background: #000000;
            border-radius: 8px;
        }
        
        .frame-film-strip {
            padding: 24px 8px;
            background: #1a1a1a;
            position: relative;
        }
        .frame-film-strip::before, .frame-film-strip::after {
            content: '';
            position: absolute;
            top: 0;
            bottom: 0;
            width: 8px;
            background-image: radial-gradient(circle at center, transparent 2px, #1a1a1a 2.5px);
            background-size: 100% 16px;
            background-position: 0 8px;
            background-color: white; /* Perforation color */
        }
        .frame-film-strip::before { left: 0; }
        .frame-film-strip::after { right: 0; }

        .frame-neon-glow {
            padding: 16px 0;
            padding-bottom: 40px;
            background: #000;
            border: 4px solid #a078ff;
            box-shadow: 0 0 20px rgba(160, 120, 255, 0.6), inset 0 0 20px rgba(160, 120, 255, 0.4);
            border-radius: 16px;
        }

        .active-frame-thumb {
            border-color: #d0bcff !important;
            box-shadow: 0 0 0 2px #d0bcff, 0 0 20px rgba(208, 188, 255, 0.3) !important;
        }
      `}</style>

      {/* Ambient background glow */}
      <div class="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div class="absolute -right-24 -top-24 h-[600px] w-[600px] rounded-full bg-[#a078ff]/50 blur-[80px]" />
        <div class="absolute -bottom-48 -left-24 h-[500px] w-[500px] rounded-full bg-[#a90219]/50 blur-[80px]" />
      </div>

      <TopBar />

      <main class="relative z-10 flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-4 pb-20 pt-20 sm:px-6 sm:pb-24 sm:pt-24 hide-scrollbar" style="scrollbar-width: none; -ms-overflow-style: none;">
        <div class="my-auto flex w-full flex-col items-center justify-center min-h-full py-4">
          <Switch>
            <Match when={view() === "home"}>
              <HomeView onStart={goToFrameSelection} />
            </Match>
            <Match when={view() === "frame-selection"}>
              <FrameSelectionView
                selectedFrame={frame()}
                onSelectFrame={setFrame}
                onConfirm={startSession}
                onBack={handleBackToHome}
              />
            </Match>
            <Match when={view() === "counting"}>
              <CaptureView count={count()} flash={flash()} frame={frame()} />
            </Match>
            <Match when={view() === "reviewing"}>
              <ReviewView
                onRetake={goToFrameSelection}
                onConfirm={handleConfirmPrint}
                onHome={handleBackToHome}
                frame={frame()}
              />
            </Match>
          </Switch>
        </div>
      </main>

      <ConfirmToast show={toast()} />
      <BottomBar />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Nav / Footer shells                                                        */
/* -------------------------------------------------------------------------- */

function TopBar() {
  return (
    <header class="fixed top-0 z-50 flex w-full items-center justify-center border-b border-white/10 bg-[#131313]/60 px-6 py-3 shadow-2xl shadow-black/40 backdrop-blur-xl sm:px-10">
      <span class="text-xl font-semibold tracking-tight" style={fontLogo}>
        Maximum The Ultimate Booth
      </span>
    </header>
  );
}

function BottomBar() {
  return (
    <footer class="fixed bottom-0 z-40 flex w-full items-center justify-between px-6 py-3 text-[#cbc3d7] opacity-50 sm:px-10">
      <span class="text-[11px] font-semibold uppercase tracking-[0.1em]">
        © 2026 Maximum The Ultimate Digital. All rights reserved.
      </span>
      <div class="hidden gap-6 sm:flex">
        <a href="#" class="text-[11px] font-semibold uppercase tracking-[0.1em] hover:text-[#d0bcff]">
          Support
        </a>
        <a href="#" class="text-[11px] font-semibold uppercase tracking-[0.1em] hover:text-[#d0bcff]">
          Privacy
        </a>
        <a href="#" class="text-[11px] font-semibold uppercase tracking-[0.1em] hover:text-[#d0bcff]">
          Terms
        </a>
      </div>
    </footer>
  );
}

/* -------------------------------------------------------------------------- */
/* Home view                                                                   */
/* -------------------------------------------------------------------------- */

function HomeView(props) {
  return (
    <div class="w-full max-w-2xl rounded-[3rem] border border-white/10 bg-[#1a1a1a]/60 px-8 py-16 text-center shadow-[0_20px_40px_rgba(0,0,0,0.4)] backdrop-blur-2xl transition-transform duration-500 hover:scale-[1.01] sm:px-16">
      <div class="mb-6 flex justify-center">
        <span class="material-symbols-outlined text-[64px] text-[#d0bcff]/80">
          camera_enhance
        </span>
      </div>

      <h1
        class="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl"
        style={fontDisplay}
      >
        MAXIMUM THE ULTIMATE BOOTH
      </h1>

      <p class="mx-auto mb-10 mt-4 max-w-md text-lg font-light text-[#cbc3d7]">
        Capture your moment in style. Step in, strike a pose, and let the magic happen.
      </p>

      <button
        type="button"
        onClick={props.onStart}
        class="group relative inline-flex items-center gap-3 overflow-hidden rounded-full border border-white/20 bg-[#a078ff] px-10 py-5 text-lg font-bold uppercase tracking-widest text-[#340080] transition-all duration-300 active:scale-95 hover:scale-105 hover:shadow-[0_0_40px_rgba(160,120,255,0.6)]"
        style={fontDisplay}
      >
        <span class="relative z-10 transition-transform duration-300 group-hover:-translate-x-1">Start Photo</span>
        <span class="material-symbols-outlined relative z-10 transition-transform duration-300 group-hover:translate-x-2">arrow_forward</span>
        <div class="absolute inset-0 z-0 bg-gradient-to-r from-[#d0bcff] to-[#6d3bd7] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Capture / countdown view                                                    */
/* -------------------------------------------------------------------------- */

/* -------------------------------------------------------------------------- */
/* Frame Selection view                                                        */
/* -------------------------------------------------------------------------- */

function FrameSelectionView(props) {
  const frames = [
    { id: 'classic-white', name: 'Classic' },
    { id: 'modern-black', name: 'Modern' },
    { id: 'film-strip', name: 'Film' },
    { id: 'neon-glow', name: 'Neon' },
  ];

  return (
    <div class="animate-slide-up-fade flex flex-1 max-h-full min-h-0 w-full max-w-5xl flex-col pt-2 sm:pt-4">
      {/* Top Action Bar */}
      <div class="mb-2 sm:mb-4 flex w-full shrink-0 items-center justify-between z-20">
        <button
          type="button"
          onClick={props.onBack}
          class="flex items-center gap-2 rounded-full border border-white/10 bg-[#1a1a1a]/60 px-6 py-3 text-[#cbc3d7] transition-all hover:text-white hover:bg-white/10 active:scale-95"
        >
          <span class="material-symbols-outlined text-[18px]">arrow_back</span>
          <span class="text-xs font-semibold uppercase tracking-[0.1em]">Back</span>
        </button>
        <h1 class="text-[32px] font-bold text-white drop-shadow-[0_0_10px_rgba(0,0,0,0.5)]" style={fontDisplay}>
          Select Frame
        </h1>
        <button
          type="button"
          onClick={props.onConfirm}
          class="flex items-center gap-2 rounded-full bg-gradient-to-r from-[#d0bcff] to-[#6d3bd7] px-8 py-3 text-xs font-bold uppercase tracking-[0.1em] text-[#340080] shadow-[0_0_20px_rgba(208,188,255,0.4)] transition-all hover:opacity-90 active:scale-95"
        >
          <span>Confirm</span>
          <span class="material-symbols-outlined text-[18px]">check</span>
        </button>
      </div>

      {/* Central Preview Area */}
      <div class="z-10 flex min-h-0 flex-1 items-center justify-center overflow-hidden p-4 sm:p-6">
        <div class={`frame-preview frame-${props.selectedFrame} flex flex-col gap-2 h-full max-h-[40vh] sm:max-h-[50vh] shrink-0 transform shadow-[0_20px_60px_rgba(0,0,0,0.8)] transition-all duration-500 hover:scale-[1.02]`} style="aspect-ratio: 2/7">
          <div class="flex-1 w-full min-w-0 min-h-0 overflow-hidden bg-[#2a2a2a] shadow-inner border-y border-white/10">
            <img src="https://placehold.co/400x600/2a2a2a/d0bcff?text=1" alt="Preview 1" class="h-full w-full object-cover" />
          </div>
          <div class="flex-1 w-full min-w-0 min-h-0 overflow-hidden bg-[#2a2a2a] shadow-inner border-y border-white/10">
            <img src="https://placehold.co/400x600/2a2a2a/d0bcff?text=2" alt="Preview 2" class="h-full w-full object-cover" />
          </div>
          <div class="flex-1 w-full min-w-0 min-h-0 overflow-hidden bg-[#2a2a2a] shadow-inner border-y border-white/10">
            <img src="https://placehold.co/400x600/2a2a2a/d0bcff?text=3" alt="Preview 3" class="h-full w-full object-cover" />
          </div>
        </div>
      </div>

      {/* Frame Selection Gallery (Bottom Panel) */}
      <div class="z-20 mt-auto w-full shrink-0 rounded-t-[2rem] border-t border-white/10 bg-[#1a1a1a]/60 px-6 py-4 sm:py-6 shadow-[0_-20px_40px_rgba(0,0,0,0.4)] backdrop-blur-2xl sm:px-10">
        <div class="mb-4 px-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#cbc3d7]">
          Available Styles
        </div>
        <div class="flex gap-6 overflow-x-auto pb-4 pt-4 px-2 snap-x hide-scrollbar" style="scrollbar-width: none; -ms-overflow-style: none;">
          <For each={frames}>
            {(frame) => (
              <button
                type="button"
                onClick={() => props.onSelectFrame(frame.id)}
                class="group flex w-32 shrink-0 snap-center flex-col items-center gap-3"
              >
                <div
                  class={`h-32 w-24 rounded-xl border border-white/10 bg-[#1a1a1a]/60 p-2 transition-all group-hover:scale-105 ${
                    props.selectedFrame === frame.id ? 'active-frame-thumb' : ''
                  }`}
                >
                  <div class="flex h-full w-full items-center justify-center rounded-md overflow-hidden">
                    <div class={`h-full w-full relative flex items-center justify-center ${
                        frame.id === 'classic-white' ? 'bg-white shadow-inner py-2' :
                        frame.id === 'modern-black' ? 'bg-black border border-white/10 py-2' :
                        frame.id === 'neon-glow' ? 'bg-black border-2 border-[#d0bcff] py-2' :
                        'bg-[#1a1a1a] py-2 px-1 border border-white/10'
                    }`}>
                        <div class="h-full w-full bg-[#353535] rounded-sm"></div>
                    </div>
                  </div>
                </div>
                <span
                  class={`text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
                    props.selectedFrame === frame.id
                      ? 'text-[#d0bcff]'
                      : 'text-[#cbc3d7] group-hover:text-white'
                  }`}
                >
                  {frame.name}
                </span>
              </button>
            )}
          </For>
        </div>
      </div>
    </div>
  );
}

function CaptureView(props) {
  return (
    <div class="flex flex-1 min-h-0 w-full max-w-4xl flex-col items-center justify-center p-4">
      <div class={`frame-preview frame-${props.frame} relative h-full max-w-full max-h-[70vh] shrink-0 overflow-hidden rounded-[24px] border border-white/5 bg-gradient-to-br from-[#20201f] to-[#0e0e0e] shadow-[0_20px_40px_rgba(0,0,0,0.6)]`} style="aspect-ratio: 4/5">
        {/* CAMERA PLACEHOLDER — swap for a <video> feed when wiring up getUserMedia */}
        <div class="absolute inset-0 flex items-center justify-center">
          <span class="material-symbols-outlined text-[96px] text-white/10">videocam</span>
        </div>
        <div class="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

        {/* LIVE badge */}
        <div class="absolute right-4 top-4 flex items-center gap-2 rounded-full border border-white/10 bg-[#1a1a1a]/60 px-3 py-1.5 backdrop-blur-xl">
          <div class="h-2 w-2 rounded-full bg-[#ffb4ab] animate-pulse" />
          <span class="text-[11px] font-semibold uppercase tracking-[0.1em]">Live</span>
        </div>

        {/* Countdown / flash overlay */}
        <div class="absolute inset-0 flex items-center justify-center">
          <Show
            when={!props.flash}
            fallback={
              <div class="maximum-the-ultimate-flash-overlay absolute inset-0 z-50 flex items-center justify-center bg-white">
                <span class="animate-snap-text text-[72px] font-extrabold text-[#131313] sm:text-[96px] tracking-tighter" style={fontSnap}>
                  Snap!
                </span>
              </div>
            }
          >
            <div class="group relative flex h-40 w-40 items-center justify-center overflow-hidden rounded-full border border-[#d0bcff]/30 bg-[#1a1a1a]/80 shadow-[0_0_50px_rgba(208,188,255,0.4)] backdrop-blur-[8px] transition-transform duration-300 hover:scale-105 sm:h-48 sm:w-48">
              <div class="absolute inset-0 rounded-full border-[4px] border-[#d0bcff] border-t-transparent animate-spin opacity-80"></div>
              <div class="absolute inset-0 rounded-full border-[2px] border-[#6d3bd7] border-b-transparent animate-[spin_2s_linear_infinite_reverse] opacity-80"></div>
              <span
                class="relative z-10 animate-pulse text-[72px] font-extrabold text-[#d0bcff] drop-shadow-[0_0_15px_rgba(208,188,255,0.8)] sm:text-[88px]"
                style={fontLogo}
              >
                {props.count}
              </span>
            </div>
          </Show>
        </div>
      </div>

      <div class="mt-6 text-center">
        <h1 class="text-[28px] font-bold tracking-wide sm:text-[32px]" style={fontDisplay}>
          {props.flash ? "Captured!" : "Get ready..."}
        </h1>
        <p class="mt-2 text-lg text-[#cbc3d7]">
          {props.flash ? "Processing your shot" : "Look at the lens"}
        </p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Review view                                                                 */
/* -------------------------------------------------------------------------- */

function ReviewView(props) {
  return (
    <div class="flex-1 animate-slide-up-fade flex w-full max-w-4xl flex-col items-center justify-center gap-6 p-4">
      <div class={`frame-preview frame-${props.frame} flex flex-col gap-2 h-full max-h-[50vh] sm:max-h-[60vh] shrink-0 transform shadow-[0_20px_60px_rgba(0,0,0,0.6)] backdrop-blur-2xl`} style="aspect-ratio: 2/7">
          <div class="flex-1 w-full min-w-0 min-h-0 overflow-hidden bg-[#2a2a2a] shadow-inner border-y border-white/10">
            <img src="https://placehold.co/400x600/2a2a2a/d0bcff?text=Photo+1" alt="Captured shot 1" class="animate-photo-reveal h-full w-full object-cover" style="animation-delay: 0s" />
          </div>
          <div class="flex-1 w-full min-w-0 min-h-0 overflow-hidden bg-[#2a2a2a] shadow-inner border-y border-white/10">
            <img src="https://placehold.co/400x600/2a2a2a/d0bcff?text=Photo+2" alt="Captured shot 2" class="animate-photo-reveal h-full w-full object-cover" style="animation-delay: 0.2s" />
          </div>
          <div class="flex-1 w-full min-w-0 min-h-0 overflow-hidden bg-[#2a2a2a] shadow-inner border-y border-white/10">
            <img src="https://placehold.co/400x600/2a2a2a/d0bcff?text=Photo+3" alt="Captured shot 3" class="animate-photo-reveal h-full w-full object-cover" style="animation-delay: 0.4s" />
          </div>
      </div>

      <div class="flex w-full flex-col items-center gap-6 rounded-2xl border border-white/10 bg-[#1a1a1a]/60 px-8 py-8 shadow-[0_20px_40px_rgba(0,0,0,0.4)] backdrop-blur-2xl">
        <h1 class="text-[28px] font-bold sm:text-[32px]" style={fontDisplay}>
          Review Capture
        </h1>

        <div class="flex w-full flex-col items-center justify-center gap-3 sm:flex-row">
          {/* Secondary — Retake */}
          <button
            type="button"
            onClick={props.onRetake}
            class="group flex w-full items-center justify-center gap-2 rounded-full border border-[#958ea0] bg-white/[0.03] px-8 py-3 text-sm font-semibold uppercase tracking-[0.1em] text-[#e5e2e1] transition-all duration-300 hover:border-[#d0bcff] hover:bg-[#d0bcff]/10 hover:text-[#d0bcff] hover:shadow-[0_0_20px_rgba(208,188,255,0.3)] active:scale-95 sm:w-auto"
          >
            <span class="material-symbols-outlined text-[18px] transition-transform duration-500 group-hover:-rotate-180">replay</span>
            Retake
          </button>

          {/* Primary — Confirm Print */}
          <button
            type="button"
            onClick={props.onConfirm}
            class="group flex w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-gradient-to-r from-[#8a2be2] to-[#b983ff] px-10 py-3 text-sm font-bold uppercase tracking-[0.1em] text-white shadow-[0_0_20px_rgba(138,43,226,0.4)] transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_rgba(138,43,226,0.7)] hover:brightness-110 active:scale-95 sm:w-auto"
          >
            <span class="material-symbols-outlined text-[18px] transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-110">print</span>
            Confirm Print
          </button>
        </div>

        {/* Ghost — Back to Home */}
        <button
          type="button"
          onClick={props.onHome}
          class="group mt-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#cbc3d7] opacity-70 transition-all duration-300 hover:text-[#d0bcff] hover:opacity-100"
        >
          <span class="material-symbols-outlined text-[16px] transition-transform duration-300 group-hover:-translate-x-1">home</span>
          <span class="relative overflow-hidden">
            Back to Home
            <span class="absolute bottom-0 left-0 h-[1px] w-full -translate-x-[101%] bg-[#d0bcff] transition-transform duration-300 group-hover:translate-x-0"></span>
          </span>
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Toast                                                                       */
/* -------------------------------------------------------------------------- */

function ConfirmToast(props) {
  return (
    <div
      class="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 transition-all duration-300"
      classList={{
        "opacity-100 translate-y-0": props.show,
        "pointer-events-none translate-y-4 opacity-0": !props.show,
      }}
    >
      <div class="flex items-center gap-3 rounded-full border border-white/10 bg-[#1a1a1a]/80 px-6 py-3 shadow-[0_20px_40px_rgba(0,0,0,0.5)] backdrop-blur-2xl">
        <span class="material-symbols-outlined text-[20px] text-[#d0bcff]">check_circle</span>
        <span class="text-sm font-semibold">Photo sent to printer!</span>
      </div>
    </div>
  );
}
