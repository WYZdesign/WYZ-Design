import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Page from "./page";

vi.mock("@/components/splash/LoadingScreens", () => ({
  RandomLoader: ({ onDone }: { onDone: () => void }) => (
    <button type="button" onClick={onDone}>Finish loader</button>
  ),
}));

vi.mock("@/hooks/useSplashScrollLock", () => ({
  useSplashScrollLock: vi.fn(),
}));

vi.mock("./home/page", () => ({
  default: () => <main>Home content</main>,
}));

describe("root loading screen", () => {
  afterEach(() => {
    sessionStorage.clear();
    vi.restoreAllMocks();
  });

  it("plays the auto-timed loader once, then reveals home and remembers the session", async () => {
    vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
    render(<Page />);

    expect(screen.getByRole("button", { name: "Skip intro" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Finish loader" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Finish loader" }));

    await waitFor(() => expect(sessionStorage.getItem("wyz-splash-seen")).toBe("1"), { timeout: 2000 });
    await waitFor(() => expect(screen.queryByRole("button", { name: "Skip intro" })).not.toBeInTheDocument(), { timeout: 2000 });
  });

  it("tapping the overlay skips straight through", async () => {
    vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
    render(<Page />);

    fireEvent.click(screen.getByRole("button", { name: "Skip intro" }));

    await waitFor(() => expect(sessionStorage.getItem("wyz-splash-seen")).toBe("1"), { timeout: 2000 });
  });

  it("skips the loader on return visits in the same session", () => {
    sessionStorage.setItem("wyz-splash-seen", "1");
    render(<Page />);

    expect(screen.queryByRole("button", { name: "Skip intro" })).not.toBeInTheDocument();
  });
});
