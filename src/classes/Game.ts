import { InputHandler } from "./Input";
import { Obstacle } from "./Obstacle";
import { LocalPlayer, RemotePlayer } from "./Player";

export class Game {
  public width: number;
  public height: number;
  public player: LocalPlayer;
  public input: InputHandler;
  public remotePlayers: Map<string, RemotePlayer> = new Map();
  public obstacles: Obstacle[] = [];

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.player = new LocalPlayer(this);
    this.input = new InputHandler();
    this.obstacles.push(new Obstacle(300, 300, 200, 50, "rect"));
  }

  syncRemotePlayer(
    id: string,
    data: { x: number; y: number; state: string; facing: "left" | "right" }
  ) {
    if (!this.remotePlayers.has(id)) {
      this.remotePlayers.set(id, new RemotePlayer(this, id));
    }

    const player = this.remotePlayers.get(id);
    if (!player) return;

    player.sync(data);
  }

  removeRemotePlayer(id: string) {
    this.remotePlayers.delete(id);
  }

  resize(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  update(socket?: WebSocket) {
    this.player.update(this.input, socket);
  }

  draw(context: CanvasRenderingContext2D) {
    this.player.draw(context);

    this.remotePlayers.forEach((player) => {
      player.draw(context);
    });

    this.obstacles.forEach((obstacle) => {
      obstacle.draw(context);
    });
  }
}
