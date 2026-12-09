let Engine = Matter.Engine,
  Bodies = Matter.Bodies,
  Composite = Matter.Composite,
  Composites = Matter.Composites,
  Mouse = Matter.Mouse,
  MouseConstraint = Matter.MouseConstraint;

let video;
let handPose;
let hands = [];
let isPinching = false;
let pinchDist = 15;

let engine;
let chains = [];
let img;

let beadR = 10;
let beadNumX;
let beadNumY;

let mouse, mouseConstraint;

async function setup() {
  let canvas = createCanvas(600, 400);

  video = createCapture(VIDEO, { flipped: true });
  video.size(600, 400);
  video.hide();

  handPose = await ml5.handPose();
  handPose.detectStart(video, gotHands);

  img = await loadImage("landscape.jpeg");
  img.resize(400, 400);

  img.loadPixels();

  engine = Engine.create();

  mouse = Mouse.create(canvas.elt);

  mouseConstraint = MouseConstraint.create(engine, {
    mouse: mouse,
    constraint: {
      stiffness: 1,
      damping: 0.1,
    },
  });

  let spacing = beadR * 2;

  beadNumX = floor(width / spacing);
  beadNumY = floor(height / spacing);

  for (let j = 0; j < beadNumX; j++) {
    let beads = [];

    for (let i = 0; i < beadNumY; i++) {
      let x = beadR + spacing * j;
      let y = beadR + spacing * i;

      let index = (x + y * img.width) * 4;

      let r = img.pixels[index];
      let g = img.pixels[index + 1];
      let b = img.pixels[index + 2];

      let fixed;

      if (i == 0) {
        fixed = true;
      } else {
        fixed = false;
      }

      let bead = Bodies.circle(x, y, beadR, {
        isStatic: fixed,
      });

      bead.beadColor = color(r, g, b);

      beads.push(bead);
    }

    let chain = Composite.create();

    Composite.add(chain, beads);

    Composites.chain(chain, 0, 0, 0, 0, {
      length: spacing,
      stiffness: 1,
      damping: 0.1,
    });

    chains.push(chain);

    Composite.add(engine.world, chain);
  }

  Composite.add(engine.world, mouseConstraint);
}

function draw() {
  background(220);

  image(video, 0, 0, width, height);

  handUpdate();

  Engine.update(engine, 1000 / 60);

  noStroke();

  for (let j = 0; j < chains.length; j++) {
    let chain = chains[j];

    for (let i = 0; i < chain.bodies.length; i++) {
      let bead = chain.bodies[i];

      let posX = bead.position.x;
      let posY = bead.position.y;

      fill(bead.beadColor);

      circle(posX, posY, beadR * 2);
    }
  }
}

function gotHands(results) {
  hands = results;
}

function handUpdate() {
  if (hands.length > 0) {
    let hand = hands[0];

    let thumb = createVector(hand.keypoints[4].x, hand.keypoints[4].y);
    let indexFinger = createVector(hand.keypoints[8].x, hand.keypoints[8].y);

    let d = thumb.dist(indexFinger);
    let pinchX = lerp(thumb.x, indexFinger.x, 0.5);
    let pinchY = lerp(thumb.y, indexFinger.y, 0.5);

    mouse.position.x = width - pinchX;
    mouse.position.y = pinchY;

    if (d < pinchDist) {
      isPinching = true;
      mouse.button = 0;
    } else {
      isPinching = false;
      mouse.button = -1;
    }
  } else {
    isPinching = false;
    mouse.button = -1;
  }
}