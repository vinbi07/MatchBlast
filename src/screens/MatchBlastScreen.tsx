import { useEffect, useMemo, useRef, useState } from "react";
import { GameCard } from "../components/GameCard";
import { Hud } from "../components/Hud";
import { StatusBanner } from "../components/StatusBanner";
import { TutorialOverlay } from "../components/TutorialOverlay";
import {
  DEFAULT_DIFFICULTY,
  DIFFICULTIES,
  TUTORIAL_STORAGE_KEY,
} from "../integration/constants";
import {
  createShuffledCards,
  DIFFICULTY_CONFIGS,
  type Difficulty,
  type GameCardModel,
} from "../integration/gameEngine";
import {
  applyScoreDelta,
  calculateMatchPoints,
  calculateMistakePenalty,
} from "../integration/score";
import { triggerSoundCue } from "../integration/soundHooks";
import { TaskBlastBridge } from "../integration/taskBlastBridge";
import { useLocalization } from "../localization/languageStore";

type MatchBlastStatus = "playing" | "won" | "lost";

const getElapsedMs = (runStartedAt: number): number =>
  Math.max(0, Date.now() - runStartedAt);

export const MatchBlastScreen = () => {
  const { t } = useLocalization();
  const bridgeRef = useRef(new TaskBlastBridge());
  const [difficulty, setDifficulty] = useState<Difficulty>(DEFAULT_DIFFICULTY);
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [elapsedTimeMs, setElapsedTimeMs] = useState(0);
  const [status, setStatus] = useState<MatchBlastStatus>("playing");
  const [cards, setCards] = useState<GameCardModel[]>(() =>
    createShuffledCards(DEFAULT_DIFFICULTY, 1),
  );
  const [selectedCardIds, setSelectedCardIds] = useState<number[]>([]);
  const [boardLocked, setBoardLocked] = useState(false);
  const [streak, setStreak] = useState(1);
  const [decisionStartedAt, setDecisionStartedAt] = useState(() => Date.now());
  const [showTutorial, setShowTutorial] = useState(
    () => !window.localStorage.getItem(TUTORIAL_STORAGE_KEY),
  );

  const runStartedAtRef = useRef(0);
  const config = DIFFICULTY_CONFIGS[difficulty];

  const getDifficultyLabel = (difficultyKey: Difficulty): string => {
    if (difficultyKey === "easy") {
      return t("difficultyEasy");
    }

    if (difficultyKey === "medium") {
      return t("difficultyMedium");
    }

    return t("difficultyHard");
  };

  useEffect(() => {
    runStartedAtRef.current = Date.now();
    bridgeRef.current.emitScoreUpdate({
      score: 0,
      level: 1,
      elapsedTimeMs: 0,
      mistakes: 0,
      status: "playing",
    });
  }, []);

  const startRun = (nextDifficulty: Difficulty, nextLevel: number) => {
    bridgeRef.current.resetSession();

    runStartedAtRef.current = Date.now();
    setElapsedTimeMs(0);
    setDifficulty(nextDifficulty);
    setLevel(nextLevel);
    setScore(0);
    setMoves(0);
    setMistakes(0);
    setStreak(1);
    setDecisionStartedAt(Date.now());
    setStatus("playing");
    setBoardLocked(false);
    setSelectedCardIds([]);
    setCards(createShuffledCards(nextDifficulty, nextLevel));

    bridgeRef.current.emitScoreUpdate({
      score: 0,
      level: nextLevel,
      elapsedTimeMs: 0,
      mistakes: 0,
      status: "playing",
    });
  };

  const finishRun = (
    finalStatus: "won" | "lost",
    finalScore: number,
    finalMistakes: number,
  ) => {
    const elapsed = getElapsedMs(runStartedAtRef.current);

    setStatus(finalStatus);
    setElapsedTimeMs(elapsed);

    triggerSoundCue(finalStatus === "won" ? "win" : "loss");
    bridgeRef.current.emitSessionEnd({
      score: finalScore,
      level,
      elapsedTimeMs: elapsed,
      mistakes: finalMistakes,
      status: finalStatus,
    });
  };

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (status === "playing") {
        setElapsedTimeMs(getElapsedMs(runStartedAtRef.current));
      }
    }, 200);

    return () => window.clearInterval(interval);
  }, [status]);

  const totalMatched = useMemo(
    () =>
      cards.reduce((count, card) => (card.isMatched ? count + 1 : count), 0),
    [cards],
  );

  const handleDismissTutorial = () => {
    window.localStorage.setItem(TUTORIAL_STORAGE_KEY, "true");
    setShowTutorial(false);
  };

  const handleRestart = () => {
    startRun(difficulty, 1);
  };

  const handleNextLevel = () => {
    startRun(difficulty, level + 1);
  };

  const handleDifficultyChange = (nextDifficulty: Difficulty) => {
    startRun(nextDifficulty, 1);
  };

  const handleCardPress = (id: number) => {
    if (status !== "playing" || boardLocked) {
      return;
    }

    const currentCard = cards.find((card) => card.id === id);

    if (!currentCard || currentCard.isMatched || currentCard.isRevealed) {
      return;
    }

    triggerSoundCue("flip");

    if (selectedCardIds.length === 0) {
      setCards((prevCards) =>
        prevCards.map((card) =>
          card.id === id ? { ...card, isRevealed: true } : card,
        ),
      );
      setSelectedCardIds([id]);
      setDecisionStartedAt(Date.now());
      return;
    }

    const [firstId] = selectedCardIds;
    if (firstId === id) {
      return;
    }

    const revealedCards = cards.map((card) =>
      card.id === id ? { ...card, isRevealed: true } : card,
    );
    const firstCard = revealedCards.find((card) => card.id === firstId);
    const secondCard = revealedCards.find((card) => card.id === id);

    if (!firstCard || !secondCard) {
      return;
    }

    setCards(revealedCards);
    setSelectedCardIds([firstId, id]);
    setBoardLocked(true);
    setMoves((prevMoves) => prevMoves + 1);

    const elapsed = getElapsedMs(runStartedAtRef.current);
    const decisionTimeMs = Math.max(0, Date.now() - decisionStartedAt);
    const isMatch = firstCard.pairKey === secondCard.pairKey;

    if (isMatch) {
      const nextStreak = streak + 1;
      const scoreDelta = calculateMatchPoints(nextStreak, decisionTimeMs);
      const nextScore = applyScoreDelta(score, scoreDelta);

      window.setTimeout(() => {
        const matchedCards = revealedCards.map((card) =>
          card.id === firstId || card.id === id
            ? { ...card, isMatched: true }
            : card,
        );

        const isBoardComplete = matchedCards.every((card) => card.isMatched);

        triggerSoundCue("match");
        setCards(matchedCards);
        setSelectedCardIds([]);
        setBoardLocked(false);
        setStreak(nextStreak);
        setScore(nextScore);

        if (isBoardComplete) {
          finishRun("won", nextScore, mistakes);
          return;
        }

        bridgeRef.current.emitScoreUpdate({
          score: nextScore,
          level,
          elapsedTimeMs: elapsed,
          mistakes,
          status: "playing",
        });
      }, 280);

      return;
    }

    const nextMistakes = mistakes + 1;
    const scoreDelta = -calculateMistakePenalty();
    const nextScore = applyScoreDelta(score, scoreDelta);

    window.setTimeout(() => {
      const hiddenCards = revealedCards.map((card) =>
        card.id === firstId || card.id === id
          ? { ...card, isRevealed: false }
          : card,
      );

      triggerSoundCue("mismatch");
      setCards(hiddenCards);
      setSelectedCardIds([]);
      setBoardLocked(false);
      setStreak(1);
      setMistakes(nextMistakes);
      setScore(nextScore);

      if (nextMistakes >= config.maxMistakes) {
        finishRun("lost", nextScore, nextMistakes);
        return;
      }

      bridgeRef.current.emitScoreUpdate({
        score: nextScore,
        level,
        elapsedTimeMs: elapsed,
        mistakes: nextMistakes,
        status: "playing",
      });
    }, 520);
  };

  return (
    <main className="matchblast-app">
      <header className="masthead">
        <div>
          <p className="eyebrow">{t("mastheadEyebrow")}</p>
          <h1>MatchBlast</h1>
          <p className="subtitle">{t("mastheadSubtitle")}</p>
        </div>
        <div className="controls">
          <label htmlFor="difficulty" className="control-label">
            {t("difficulty")}
          </label>
          <select
            id="difficulty"
            aria-label={t("difficulty")}
            value={difficulty}
            onChange={(event) =>
              handleDifficultyChange(event.target.value as Difficulty)
            }
          >
            {DIFFICULTIES.map((item) => (
              <option key={item.key} value={item.key}>
                {getDifficultyLabel(item.key)}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn"
            onClick={handleRestart}
            aria-label={t("restartMissionAria")}
          >
            {t("restart")}
          </button>
        </div>
      </header>

      <Hud
        level={level}
        score={score}
        moves={moves}
        mistakes={mistakes}
        elapsedTimeMs={elapsedTimeMs}
        maxMistakes={config.maxMistakes}
      />

      <section className="gameboard-wrapper" aria-label={t("boardAriaLabel")}>
        <div
          className="gameboard"
          style={{
            gridTemplateColumns: `repeat(${config.cols}, minmax(0, 1fr))`,
          }}
        >
          {cards.map((card) => (
            <GameCard
              key={card.id}
              card={card}
              disabled={boardLocked || status !== "playing"}
              onPress={handleCardPress}
            />
          ))}
        </div>
      </section>

      <footer className="status-row">
        <span>
          {t("statusMatched")}: {Math.floor(totalMatched / 2)}/
          {config.pairCount}
        </span>
        <span>
          {t("statusLabel")}:{" "}
          {status === "playing"
            ? t("statusInProgress")
            : status === "won"
              ? t("statusWon")
              : t("statusLost")}
        </span>
      </footer>

      {(status === "won" || status === "lost") && (
        <StatusBanner
          status={status}
          score={score}
          onRestart={handleRestart}
          onNextLevel={handleNextLevel}
        />
      )}

      <TutorialOverlay open={showTutorial} onDismiss={handleDismissTutorial} />
    </main>
  );
};
