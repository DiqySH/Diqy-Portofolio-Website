type GameKey =
  | "KeyW"
  | "KeyA"
  | "KeyS"
  | "KeyD"
  | "ArrowUp"
  | "ArrowDown"
  | "ArrowLeft"
  | "ArrowRight"
  | "ShiftLeft"
  | "ShiftRight";

export class InputHandler {
  public keys = new Set<GameKey>();
  public lastKey: GameKey | null = null;

  constructor() {
    window.addEventListener("keydown", (e) => {
      if (this.isGameKey(e.code)) {
        this.keys.add(e.code as GameKey);
      }
    });

    window.addEventListener("keyup", (e) => {
      if (this.isGameKey(e.code)) {
        this.keys.delete(e.code as GameKey);
      }
    });

    window.addEventListener("blur", () => {
      this.keys.clear();
      this.lastKey = null;
    });
  }

  private isGameKey(code: string): code is GameKey {
    return (
      code === "KeyW" ||
      code === "KeyA" ||
      code === "KeyS" ||
      code === "KeyD" ||
      code === "ArrowUp" ||
      code === "ArrowDown" ||
      code === "ArrowLeft" ||
      code === "ArrowRight" ||
      code === "ShiftLeft" ||
      code === "ShiftRight"
    );
  }
}
