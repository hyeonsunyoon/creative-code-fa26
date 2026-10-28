let video

let handPose

// store the detected poses
let hands = []

let options = {
  flipped: true
}

let idle
let original
let glasses
let bow
let bread
let sleep

let withGlasses
let withRibbon
let withBread
let sleeping

let idleWidth
let idleHeight

let originWidth = 50
let originHeight = 62
  
async function setup() {
  createCanvas(640, 480);

  video = createCapture(VIDEO, {flipped: true})
  video.hide()

  // body stores the model "weights" of the model
  handPose = await ml5.handPose(options);

  // detectStart takes in video and a callback function
  handPose.detectStart(video, gotHands);


  idle = await loadImage('idle.png')
  original = await loadImage('idle.png')
  glasses = await loadImage('glasses.jpg')
  bow = await loadImage('bow.jpg')
  bread = await loadImage('bread.jpg')
  sleep = await loadImage('sleep.jpg')

  withGlasses = await loadImage('withGlasses.png')
  withRibbon = await loadImage('withRibbon.png')
  withBread = await loadImage('withBread.png')
  sleeping = await loadImage('sleeping.png')

  idleWidth = originWidth
  idleHeight = originHeight

  
}

function draw() {
  background(220);

  image(video, 0, 0)

  if(hands.length > 0) {

    let hand = hands[0]

    let thumb = createVector(hand.keypoints[4].x, hand.keypoints[4].y)
    let indexFinger = createVector(hand.keypoints[8].x, hand.keypoints[8].y)
    let middleFinger = createVector(hand.keypoints[12].x, hand.keypoints[12].y)
    let ringFinger = createVector(hand.keypoints[16].x, hand.keypoints[16].y)
    let pinky = createVector(hand.keypoints[20].x, hand.keypoints[20].y)



    image(glasses, indexFinger.x, indexFinger.y, 40, 40)
    image(bow, middleFinger.x, middleFinger.y, 40, 40)
    image(bread, ringFinger.x, ringFinger.y, 40, 40)
    image(sleep, pinky.x, pinky.y, 40, 30)
    image(idle, thumb.x, thumb.y, idleWidth, idleHeight)

    
    let indexDist = thumb.dist(indexFinger)
    let middleDist = thumb.dist(middleFinger)
    let ringDist = thumb.dist(ringFinger)
    let pinkyDist = thumb.dist(pinky)
  
    if (indexDist < 40) {
      idle = withGlasses
      idleWidth = 50
      idleHeight = 59
    } else if (middleDist < 40) {
      idle = withRibbon
      idleWidth = 53
      idleHeight = 59
    } else if (ringDist < 40) {
      idle = withBread
      idleWidth = 50
      idleHeight = 62
    } else if (pinkyDist < 40) {
      idle = sleeping
      idleWidth = 60
      idleHeight = 50
    } else {
      idle = original
      idleWidth = originWidth
      idleHeight = originHeight
    }

    
  }

}

function gotHands(results) {
  hands = results;

  // console.log(poses)
}

