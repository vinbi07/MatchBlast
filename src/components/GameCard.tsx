import type { GameCardModel } from "../integration/gameEngine";
import { useLocalization } from "../localization/languageStore";

interface GameCardProps {
  card: GameCardModel;
  disabled: boolean;
  onPress: (id: number) => void;
}

export const GameCard = ({ card, disabled, onPress }: GameCardProps) => {
  const { t } = useLocalization();
  const flipped = card.isMatched || card.isRevealed;

  return (
    <button
      type="button"
      className={`game-card ${flipped ? "is-flipped" : ""} ${card.isMatched ? "is-matched" : ""}`}
      onClick={() => onPress(card.id)}
      disabled={disabled || card.isMatched}
      aria-label={
        flipped
          ? t("cardAriaVisible", { icon: card.icon })
          : t("cardAriaHidden")
      }
      data-pair-key={card.pairKey}
    >
      <span
        className="game-card-face game-card-face-back"
        aria-hidden={flipped}
      >
        ?
      </span>
      <span
        className="game-card-face game-card-face-front"
        aria-hidden={!flipped}
      >
        {card.icon}
      </span>
    </button>
  );
};
