export const CHAT_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/misoga-chat";

export const OPEN_CHAT_EVENT = "misoga-open-chat";
export const PREFILL_CALC_EVENT = "misoga-prefill-calc";

export function openChat(initialPrompt?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(OPEN_CHAT_EVENT, {
      detail: { prompt: initialPrompt || "" },
    })
  );
}

export function scrollToCalculator(preset?: {
  heightCm?: number;
  level?: string;
  modality?: string;
}) {
  if (typeof window === "undefined") return;
  if (preset) {
    window.dispatchEvent(new CustomEvent(PREFILL_CALC_EVENT, { detail: preset }));
  }
  const el = document.getElementById("herramientas");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    window.location.href = "/calculadora-longitud/";
  }
}

export function scrollToTimer() {
  if (typeof window === "undefined") return;
  const el = document.getElementById("temporizador");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    window.location.href = "/temporizador/";
  }
}
