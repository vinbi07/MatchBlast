import { act, fireEvent, render, screen } from "@testing-library/react";
import { MatchBlastScreen } from "./MatchBlastScreen";
import { TUTORIAL_STORAGE_KEY } from "../integration/constants";

describe("MatchBlastScreen", () => {
  beforeEach(() => {
    window.localStorage.setItem(TUTORIAL_STORAGE_KEY, "true");
  });

  afterEach(() => {
    vi.useRealTimers();
    window.localStorage.clear();
  });

  it("renders HUD and controls", () => {
    act(() => {
      render(<MatchBlastScreen />);
    });

    expect(
      screen.getByRole("heading", { name: "MatchBlast" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Difficulty")).toBeInTheDocument();
    expect(screen.getByLabelText("Restart mission")).toBeInTheDocument();
    expect(screen.getByLabelText("MatchBlast game HUD")).toBeInTheDocument();
  });

  it("transitions to win state when all pairs are matched", () => {
    vi.useFakeTimers();

    const { container } = render(<MatchBlastScreen />);

    const pairMap = new Map<string, HTMLButtonElement[]>();
    const cardButtons = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".game-card"),
    );

    cardButtons.forEach((button) => {
      const pairKey = button.dataset.pairKey;
      if (!pairKey) {
        return;
      }

      const group = pairMap.get(pairKey) ?? [];
      group.push(button);
      pairMap.set(pairKey, group);
    });

    pairMap.forEach((pairButtons) => {
      fireEvent.click(pairButtons[0]);
      fireEvent.click(pairButtons[1]);
      act(() => {
        vi.advanceTimersByTime(320);
      });
    });

    act(() => {
      vi.runOnlyPendingTimers();
    });

    expect(screen.getByText(/Sector Cleared/)).toBeInTheDocument();
    expect(screen.getByText(/Rocks earned:/)).toBeInTheDocument();
  });
});
