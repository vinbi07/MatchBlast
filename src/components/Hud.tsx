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
}: HudProps) => (
  <section className="hud" aria-label="MatchBlast game HUD">
    <div className="hud-cell">
      <span className="hud-label">LEVEL</span>
      <strong className="hud-value">{level}</strong>
    </div>
    <div className="hud-cell">
      <span className="hud-label">SCORE</span>
      <strong className="hud-value">{score}</strong>
    </div>
    <div className="hud-cell">
      <span className="hud-label">MOVES</span>
      <strong className="hud-value">{moves}</strong>
    </div>
    <div className="hud-cell">
      <span className="hud-label">MISTAKES</span>
      <strong className="hud-value">
        {mistakes}/{maxMistakes}
      </strong>
    </div>
    <div className="hud-cell">
      <span className="hud-label">TIME</span>
      <strong className="hud-value">{formatElapsed(elapsedTimeMs)}</strong>
    </div>
  </section>
);
