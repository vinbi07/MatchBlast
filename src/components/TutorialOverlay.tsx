import { useLocalization } from "../localization/languageStore";

interface TutorialOverlayProps {
  open: boolean;
  onDismiss: () => void;
}

export const TutorialOverlay = ({ open, onDismiss }: TutorialOverlayProps) => {
  const { t } = useLocalization();

  if (!open) {
    return null;
  }

  return (
    <aside
      className="tutorial-overlay"
      role="dialog"
      aria-label={t("tutorialAriaLabel")}
    >
      <div className="tutorial-card">
        <h2>{t("tutorialTitle")}</h2>
        <p>{t("tutorialBodyLine1")}</p>
        <p>{t("tutorialBodyLine2")}</p>
        <button type="button" className="btn btn-primary" onClick={onDismiss}>
          {t("tutorialEngage")}
        </button>
      </div>
    </aside>
  );
};
