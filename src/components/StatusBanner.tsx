import { useLocalization } from "../localization/languageStore";

type StatusKind = "won" | "lost";

interface StatusBannerProps {
  status: StatusKind;
  score: number;
  onRestart: () => void;
  onNextLevel: () => void;
}

export const StatusBanner = ({
  status,
  score,
  onRestart,
  onNextLevel,
}: StatusBannerProps) => {
  const { t } = useLocalization();
  const isWon = status === "won";
  const rocksEarned = Math.floor(Math.max(0, score) * 0.1);

  return (
    <section
      className={`status-banner ${isWon ? "status-banner-win" : "status-banner-loss"}`}
    >
      <h2>{isWon ? t("statusWonTitle") : t("statusLostTitle")}</h2>
      <p>
        {isWon ? t("statusWonMessage") : t("statusLostMessage")}{" "}
        {t("statusFinalScore")}: {score}
      </p>
      {isWon && (
        <p className="status-banner-reward">
          {t("statusRocksEarned")}: {rocksEarned}
        </p>
      )}
      <div className="status-banner-actions">
        {isWon && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={onNextLevel}
          >
            {t("nextLevel")}
          </button>
        )}
        <button type="button" className="btn" onClick={onRestart}>
          {t("restart")}
        </button>
      </div>
    </section>
  );
};
