import { createContext, useContext } from "react";

/** Ações globais do app que qualquer página pode chamar. */
export interface Ui {
  toast: (msg: string) => void;
  openInstall: () => void;
  openFeedback: () => void;
  openTheme: () => void;
  canInstall: boolean;
}

export const UiContext = createContext<Ui>({ toast: () => {}, openInstall: () => {}, openFeedback: () => {}, openTheme: () => {}, canInstall: false });
export const useUi = () => useContext(UiContext);

/*
 * Calendário das temporadas (datas da imprensa e da Epic; o horário exato sai perto do fim). A contagem usa o
 * período que ainda não terminou, então ela vira sozinha da T4 para a minitemporada no dia 1º de novembro,
 * mesmo antes de o fortnite.gg cadastrar os elementais novos (o álbum só troca quando eles chegarem).
 */
export interface SeasonRef {
  chapter: number;
  season: number;
  mini?: boolean;
  infinite?: boolean; // Fortnite Infinite (a fase que veio no lugar do Capítulo 8)
}
// end/next null: a Epic ainda não anunciou o fim; o site esconde a contagem em vez de inventar uma data.
const PERIODS: { season: SeasonRef; end: string | null; next: string | null }[] = [
  { season: { chapter: 7, season: 4 }, end: "2026-11-01T09:00:00Z", next: "2026-11-01T14:00:00Z" },
  // Treasure Hunters: depois da manutenção (11h em Brasília) até a chegada do Capítulo 8.
  { season: { chapter: 7, season: 5, mini: true }, end: "2026-12-05T09:00:00Z", next: "2026-12-05T09:00:00Z" },
  // Fortnite Infinite · Temporada 1 (desde 05/12/2026): fim ainda não anunciado (pôr a data aqui quando sair).
  { season: { chapter: 8, season: 1, infinite: true }, end: null, next: null },
];
const PERIOD = PERIODS.find((p) => !p.end || Date.parse(p.end) > Date.now()) ?? PERIODS[PERIODS.length - 1];
/** A temporada que está rolando no jogo agora (pelo calendário, não pelos dados do álbum). */
export const SEASON_NOW: SeasonRef = PERIOD.season;
export const SEASON_END = PERIOD.end;
export const NEXT_SEASON_START = PERIOD.next;
export const sameSeason = (a: SeasonRef, b: SeasonRef) => a.chapter === b.chapter && a.season === b.season;

/** "em 5 horas", "há 3 dias": Intl já resolve plural e ordem em cada idioma. */
export function relTime(lang: string, targetMs: number, now = Date.now()) {
  const s = relTimeRaw(lang, targetMs, now);
  // O vietnamita devolve "Ngày mai" com maiúscula; aqui o texto entra no meio da frase.
  return lang === "vi" ? s.charAt(0).toLocaleLowerCase("vi") + s.slice(1) : s;
}

function relTimeRaw(lang: string, targetMs: number, now: number) {
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: "auto" });
  const diff = (targetMs - now) / 1000;
  const abs = Math.abs(diff);
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (abs < 3600 * 20) return rtf.format(Math.round(diff / 3600), "hour");
  if (abs < 86400 * 60) {
    // Por dia do calendário de quem vê: "amanhã", "em 3 dias" (e não "em 25 horas").
    const day = (ms: number) => {
      const d = new Date(ms);
      return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    };
    return rtf.format(Math.round((day(targetMs) - day(now)) / 86400000), "day");
  }
  if (abs < 86400 * 365 * 2) return rtf.format(Math.round(diff / (86400 * 30.4)), "month");
  return rtf.format(Math.round(diff / (86400 * 365)), "year");
}

export const fmtDate = (lang: string, iso: string, style: "long" | "medium" = "long") =>
  new Intl.DateTimeFormat(lang, { dateStyle: style, timeZone: "UTC" }).format(new Date(iso.length === 10 ? iso + "T00:00:00Z" : iso));
