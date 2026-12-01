import { useEffect, useState } from "react";
import { useI18n } from "../lib/i18n";
import { fmtDate, NEXT_SEASON_START, SEASON_END, SEASON_NOW } from "../lib/ui";
import { seasonName } from "../lib/content";

/** Contagem até o fim da temporada. Na página Temporada o título é o h1; na página inicial, um h2 de seção. */
export function SeasonCountdown({ heading: H = "h1" }: { heading?: "h1" | "h2" }) {
  const { t, lang } = useI18n();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const left = SEASON_END ? Math.max(0, Date.parse(SEASON_END) - now) : 0;
  const parts: [number, Intl.NumberFormatOptions["unit"]][] = [
    [Math.floor(left / 86400000), "day"],
    [Math.floor(left / 3600000) % 24, "hour"],
    [Math.floor(left / 60000) % 60, "minute"],
    [Math.floor(left / 1000) % 60, "second"],
  ];

  return (
    <>
      <header className="page-h">
        <H>{seasonName(t, SEASON_NOW)}</H>
        <p>{SEASON_END ? t("season.ends", { date: fmtDate(lang, SEASON_END) }) : t("season.unknownEnd")}</p>
      </header>
      {/* sem data de fim anunciada: nada de relógio zerado */}
      {SEASON_END && (
        <div className="countdown" role="timer" aria-live="off">
          {parts.map(([n, unit]) => {
            const label = new Intl.NumberFormat(lang, { style: "unit", unit, unitDisplay: "long" }).formatToParts(n).filter((p) => p.type === "unit").map((p) => p.value).join("");
            return (
              <div key={unit}>
                <b>{String(n).padStart(2, "0")}</b>
                <span>{label}</span>
              </div>
            );
          })}
        </div>
      )}
      {NEXT_SEASON_START && <p>{t("season.next", { date: fmtDate(lang, NEXT_SEASON_START) })}</p>}
      {SEASON_END && <p className="note">{t("season.expected")}</p>}
    </>
  );
}
