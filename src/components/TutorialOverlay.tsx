interface TutorialOverlayProps {
  open: boolean;
  onDismiss: () => void;
}

export const TutorialOverlay = ({ open, onDismiss }: TutorialOverlayProps) => {
  if (!open) {
    return null;
  }

  return (
    <aside
      className="tutorial-overlay"
      role="dialog"
      aria-label="How to play MatchBlast"
    >
      <div className="tutorial-card">
        <h2>Mission Brief</h2>
        <p>
          Flip two cards at a time. Matching symbols lock in and score bonus
          points.
        </p>
        <p>
          Fast decisions boost score. Too many mistakes trigger mission failure.
        </p>
        <button type="button" className="btn btn-primary" onClick={onDismiss}>
          Engage
        </button>
      </div>
    </aside>
  );
};
