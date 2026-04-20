import { useLocalization } from "../localization/languageStore";

interface HudProps {
  level: number;
  score: number;
  moves: number;
  mistakes: number;
  elapsedTimeMs: number;
  maxMistakes: number;
}

const formatElapsed = (elapsedTimeMs: number): string => {
  const seconds = Math.floor(elapsedTimeMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;

  return `${minutes}:${String(remainder).padStart(2, "0")}`;
};

export const Hud = ({
  level,
  score,
  moves,
  mistakes,
  elapsedTimeMs,
  maxMistakes,
}: HudProps) => {
  const { t } = useLocalization();

  return (
    <section className="hud" aria-label={t("hudAriaLabel")}>
      <div className="hud-cell">
        <span className="hud-label">{t("hudLevel")}</span>
        <strong className="hud-value">{level}</strong>
      </div>
      <div className="hud-cell">
        <span className="hud-label">{t("hudScore")}</span>
        <strong className="hud-value">{score}</strong>
      </div>
      <div className="hud-cell">
        <span className="hud-label">{t("hudMoves")}</span>
        <strong className="hud-value">{moves}</strong>
      </div>
      <div className="hud-cell">
        <span className="hud-label">{t("hudMistakes")}</span>
        <strong className="hud-value">
          {mistakes}/{maxMistakes}
        </strong>
      </div>
      <div className="hud-cell">
        <span className="hud-label">{t("hudTime")}</span>
        <strong className="hud-value">{formatElapsed(elapsedTimeMs)}</strong>
      </div>
    </section>
  );
};
