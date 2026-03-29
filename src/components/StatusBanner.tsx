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
  const isWon = status === "won";
  const rocksEarned = Math.floor(Math.max(0, score) * 0.1);

  return (
    <section
      className={`status-banner ${isWon ? "status-banner-win" : "status-banner-loss"}`}
    >
      <h2>{isWon ? "Sector Cleared" : "System Breach"}</h2>
      <p>
        {isWon ? "All pairs synced." : "Mistake limit reached."} Final score:{" "}
        {score}
      </p>
      {isWon && (
        <p className="status-banner-reward">Rocks earned: {rocksEarned}</p>
      )}
      <div className="status-banner-actions">
        {isWon && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={onNextLevel}
          >
            Next Level
          </button>
        )}
        <button type="button" className="btn" onClick={onRestart}>
          Restart
        </button>
      </div>
    </section>
  );
};
