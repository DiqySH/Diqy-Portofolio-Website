import spriteAnimations from "../utils/spriteAnimations";
import type { Game } from "./Game";
import type { InputHandler } from "./Input";

export class Player {
  public game: Game;
  public width: number;
  public height: number;
  public x: number;
  public y: number;
  public speed: number = 0;
  public maxSpeed: number = 3;
  public image: HTMLImageElement = document.getElementById(
    "player"
  ) as HTMLImageElement;
  public spriteWidth: number = 128;
  public spriteHeight: number = 144;
  public gameFrame: number = 0;
  public staggerFrames: number = 10;
  public playerState: string = "idle";
  public facing: "left" | "right" = "right";
  constructor(game: Game) {
    this.game = game;
    this.width = 128;
    this.height = 144;
    this.x = 0;
    this.y = 0;
  }

  draw(context: CanvasRenderingContext2D) {
    const position =
      Math.floor(this.gameFrame / this.staggerFrames) %
      spriteAnimations[this.playerState].loc.length;

    const frameX = spriteAnimations[this.playerState].loc[position].x;
    const frameY = spriteAnimations[this.playerState].loc[position].y;

    context.save();

    if (this.facing === "left") {
      context.scale(-1, 1);

      context.fillStyle = "red";

      context.drawImage(
        this.image,
        frameX,
        frameY,
        this.spriteWidth,
        this.spriteHeight,
        -(this.x + this.width),
        this.y,
        this.width,
        this.height
      );
    } else {
      context.drawImage(
        this.image,
        frameX,
        frameY,
        this.spriteWidth,
        this.spriteHeight,
        this.x,
        this.y,
        this.width,
        this.height
      );
    }

    context.restore();

    this.gameFrame++;
  }
}

export class LocalPlayer extends Player {
  update(input: InputHandler, socket?: WebSocket) {
    const prevX = this.x;
    const prevY = this.y;
    const prevState = this.playerState;
    const prevFacing = this.facing;

    let dx = 0;
    let dy = 0;

    const speed = input.keys.has("ShiftLeft")
      ? this.maxSpeed * 1.25
      : this.maxSpeed;

    let intentX = 0;
    let intentY = 0;

    if (input.keys.has("KeyD") || input.keys.has("ArrowRight")) intentX++;
    if (input.keys.has("KeyA") || input.keys.has("ArrowLeft")) intentX--;
    if (input.keys.has("KeyW") || input.keys.has("ArrowUp")) intentY--;
    if (input.keys.has("KeyS") || input.keys.has("ArrowDown")) intentY++;

    if (intentX !== 0 || intentY !== 0) {
      this.playerState = input.keys.has("ShiftLeft") ? "run" : "walk";
    } else {
      this.playerState = "idle";
    }

    if (intentX > 0) this.facing = "right";
    else if (intentX < 0) this.facing = "left";

    dx = intentX * speed;
    dy = intentY * speed;

    this.x += dx;
    for (const o of this.game.obstacles) {
      if (
        this.x < o.x + o.w &&
        this.x + this.width > o.x &&
        this.y < o.y + o.h &&
        this.y + this.height > o.y
      ) {
        this.x = prevX;
        break;
      }
    }

    this.y += dy;
    for (const o of this.game.obstacles) {
      if (
        this.x < o.x + o.w &&
        this.x + this.width > o.x &&
        this.y < o.y + o.h &&
        this.y + this.height > o.y
      ) {
        this.y = prevY;
        break;
      }
    }

    this.x = Math.max(0, Math.min(this.x, this.game.width - this.width));
    this.y = Math.max(0, Math.min(this.y, this.game.height - this.height));

    const changed =
      prevX !== this.x ||
      prevY !== this.y ||
      prevState !== this.playerState ||
      prevFacing !== this.facing;

    if (changed && socket && socket.readyState === WebSocket.OPEN) {
      socket.send(
        JSON.stringify({
          type: "move",
          x: this.x,
          y: this.y,
          state: this.playerState,
          facing: this.facing,
        })
      );
    }
  }
}

export class RemotePlayer extends Player {
  public id: string;

  constructor(game: Game, id: string) {
    super(game);
    this.id = id;
  }

  sync(data: {
    x: number;
    y: number;
    state: string;
    facing: "left" | "right";
  }) {
    this.x = data.x;
    this.y = data.y;
    this.playerState = data.state;
    this.facing = data.facing;
  }
}
