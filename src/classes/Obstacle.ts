export class Obstacle {
  public x: number;
  public y: number;
  public w: number;
  public h: number;
  public type: "image" | "rect";
  public color?: string;

  constructor(
    x: number,
    y: number,
    w: number,
    h: number,
    type: typeof this.type,
    color?: string
  ) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.type = type;
    if (color) {
      this.color = color;
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (this.type === "rect") {
      ctx.fillRect(this.x, this.y, this.w, this.h);
      ctx.fillStyle = "rgba(255,0,0,0.3)";
    } else {
      ctx.fillRect(this.x, this.y, this.w, this.h);
    }
  }
}
