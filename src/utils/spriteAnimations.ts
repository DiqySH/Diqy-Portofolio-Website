type Frames = {
  loc: { x: number; y: number }[];
};

type SpriteAnimations = {
  [name: string]: Frames;
};

const spriteAnimations: SpriteAnimations = {};

const animationStates = [
  {
    name: "idle",
    frames: 4,
  },
  {
    name: "walk",
    frames: 6,
  },
  {
    name: "run",
    frames: 6,
  },
];

animationStates.forEach((state, index) => {
  const frames: Frames = {
    loc: [],
  };

  for (let j = 0; j < state.frames; j++) {
    const positionX = j * 128;
    const positionY = index * 144;
    frames.loc.push({ x: positionX, y: positionY });
  }

  spriteAnimations[state.name] = frames;
});

export default spriteAnimations;
