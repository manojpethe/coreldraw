const canvasSetup = { width: 1000, height: 600, selectedColor:"green" }

function setup() {
  const canvas = createCanvas(canvasSetup.width, canvasSetup.height);
  // const canvas = createCanvas(window.innerWidth -4, window.innerHeight-4);
  canvas.parent("canvas-holder");
}

function draw() {
  background('white');
  noStroke();
  frameRate(10);
  objMgr.draw();
}

function keyPressed() {
  if (key === 's' || key === 'S') {
    // saveCanvas('my-sketch', 'png');
    saveToFile()
    return false; // prevents browser default if needed
  }
    if (key === 'v' || key === 'V') {
    exportToSVG()
    return false; // prevents browser default if needed
  }
}

function saveToFile(){
  saveJSON(objMgr, 'my-sketch-data.json');
}

function exportToSVG(){
  const svgData = objMgr.getSVG();
  saveStrings(svgData.split('\n'), 'my-sketch-data.svg');
}


function mouseClicked() {
  console.log("selected Mode:",objMgr.Store[objMgr.getSelectedObjectIndex()]?.mode || 0)
  switch (objMgr.Store[objMgr.getSelectedObjectIndex()]?.mode || 0) {
  case 0:
    console.log("Idle mode");
    console.info(objMgr.Store)
    break;
  case 1:
    console.log("Add Node");
    objMgr.Store[objMgr.getSelectedObjectIndex()].addNode([mouseX, mouseY])
    break;
  case 2:
    console.log("Select Node");
    objMgr.Store[objMgr.getSelectedObjectIndex()].selectNode()
    break;
  default:
    // Optional: Code executed if no cases match
}
}

function mousePressed(){
  mouseTracker.setXY(mouseX,mouseY);
}

function mouseReleased(event) {
  if (isMouseOnCanvas(event) ){
    mouseTracker.resetXY()
  }
}

function mouseDragged(event) {
  if(!isMouseOnCanvas(event)){
    return
  }
  mouseTracker.startDrag(mouseX, mouseY);
}

function isMouseOnCanvas() {
  if (canvasSetup.width >= mouseX && canvasSetup.height >= mouseY && mouseX >= 0 && mouseY >= 0 ) {
    return true;
  }
  return false;
}

const mouseTracker = new MouseTracker(moveSelectedNodesCallback);

const objMgr = new ObjectManager();

function moveSelectedNodesCallback(data){
  if(objMgr.getSelectedObjectIndex() == null){
    return
  }
  objMgr.Store[objMgr.getSelectedObjectIndex()].moveSelectedNodes(data)
}

// generic functions

function drawNode(x, y, ifSelected){
  if (objMgr.nodeDisplay == false){
    return
  }
  const nodewidth = 10;
  const midPoint = nodewidth / 2;
  strokeWeight(1);
  if(ifSelected){
    fill("red");
  } else {
    fill("gray");
  }
  square(x-midPoint, y - midPoint, nodewidth)
  noStroke();
  noFill();
  strokeWeight(0);
}

function selectColor(color){
  canvasSetup.selectedColor = color;
  objMgr.Store[objMgr.getSelectedObjectIndex()].fillColor = color;
}

function setWidth(width){
  objMgr.Store[objMgr.getSelectedObjectIndex()].resize(width);
}

function setStroke(size){
  objMgr.Store[objMgr.getSelectedObjectIndex()].setStroke(size);
}

function setHeight(height) {
  const obj = objMgr.Store[objMgr.getSelectedObjectIndex()];
  if (obj && typeof obj.setHeight === "function") {
    obj.setHeight(Number(height));
  }
}