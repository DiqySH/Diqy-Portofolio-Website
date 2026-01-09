import { useEffect, useRef } from "react";
import { Game } from "../classes/Game";
import spriteAnimations from "../utils/spriteAnimations";

const CANVAS_WIDTH = 1280;
const CANVAS_HEIGHT = 720;
const DEADZONE_WIDTH = 700;
const DEADZONE_HEIGHT = 700;

const Home = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D>(null);
  const gameRef = useRef<Game>(null);
  const socketRef = useRef<WebSocket>(null);
  const playerIdRef = useRef<string>(null);

  console.log(spriteAnimations);

  useEffect(() => {
    let camX = 0;
    let camY = 0;
    const socket = new WebSocket(import.meta.env.VITE_VPS_URL);
    socketRef.current = socket;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctxRef.current = ctx;

    const dpr = window.devicePixelRatio || 1;

    canvas.width = CANVAS_WIDTH * dpr;
    canvas.height = CANVAS_HEIGHT * dpr;

    canvas.style.width = `${CANVAS_WIDTH}px`;
    canvas.style.height = `${CANVAS_HEIGHT}px`;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);

    gameRef.current = new Game(CANVAS_WIDTH, CANVAS_HEIGHT);

    let animationId: number;

    const animate = () => {
      const ctx = ctxRef.current;
      const game = gameRef.current;
      const canvas = canvasRef.current;

      if (!ctx || !game || !canvas) return;

      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      game.update(socketRef.current!);
      game.draw(ctx);

      const parent = canvas.parentElement!;
      const rect = parent.getBoundingClientRect();

      const player = game.player;

      if (camX === 0 && camY === 0) {
        camX = -(player.x - rect.width / 2) - player.width / 2;
        camY = -(player.y - rect.height / 2) - player.height / 2;
      }

      const viewLeft = -camX;
      const viewTop = -camY;

      const viewRight = viewLeft + rect.width;
      const viewBottom = viewTop + rect.height;

      const dzLeft = viewLeft + (rect.width - DEADZONE_WIDTH) / 2;
      const dzRight =
        viewRight - (rect.width - DEADZONE_WIDTH) / 2 - game.player.width;

      const dzTop = viewTop + (rect.height - DEADZONE_HEIGHT) / 2;
      const dzBottom =
        viewBottom - (rect.height - DEADZONE_HEIGHT) / 2 - game.player.height;

      if (player.x < dzLeft) camX += dzLeft - player.x;
      if (player.x > dzRight) camX -= player.x - dzRight;

      if (player.y < dzTop) camY += dzTop - player.y;
      if (player.y > dzBottom) camY -= player.y - dzBottom;

      camX = Math.min(0, Math.max(rect.width - game.width, camX));
      camY = Math.min(0, Math.max(rect.height - game.height, camY));

      canvas.style.transform = `translate(${camX}px, ${camY}px)`;

      animationId = requestAnimationFrame(animate);
    };

    socket.onopen = () => {
      console.log("connected");
      animate();
    };

    socket.onmessage = (event) => {
      const msg = JSON.parse(event.data);

      if (msg.type === "welcome") {
        playerIdRef.current = msg.id;
        console.log("my id:", msg.id);
      }

      if (msg.type === "state") {
        const game = gameRef.current;
        if (!game) return;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        Object.entries(msg.players).forEach(([id, data]: any) => {
          if (id === playerIdRef.current) return;
          game.syncRemotePlayer(id, data);
        });
      }

      if (msg.type === "remove") {
        const game = gameRef.current;
        if (!game) return;
        game.removeRemotePlayer(msg.id);
      }
    };

    socket.onclose = () => {
      console.log("socket close");
    };

    return () => {
      socket.close();
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <>
      <div className="w-full min-h-screen flex items-center justify-center">
        <div className="max-w-[700px] w-full max-h-[700px] min-h-[700px] h-full border overflow-hidden relative md:mx-0 mx-2">
          <canvas
            ref={canvasRef}
            style={{
              backgroundRepeat: "no-repeat",
              backgroundSize: "cover",
              backgroundPosition: "center",
              position: "absolute",
            }}
          />
        </div>
      </div>
      <img src="/blue_monster.png" alt="" id="player" className="hidden" />
    </>
  );
};

export default Home;
