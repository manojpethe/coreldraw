const canvasSetup = { width: 1000, height: 600 }

function setup() {
  const canvas = createCanvas(canvasSetup.width, canvasSetup.height);
  // const canvas = createCanvas(window.innerWidth -4, window.innerHeight-4);
  canvas.parent("canvas-holder");
}

function draw() {
  background(30);
  fill(100, 200, 255);
  noStroke();
  frameRate(10);
  polyMgr.draw();
}

function mouseClicked() {
  console.log("selected Mode:",polyMgr.mode)
  switch (polyMgr.mode) {
  case 0:
    console.log("Idle mode");
    console.info(polyMgr.Nodes)
    break;
  case 1:
    console.log("Add Node");
    polyMgr.addNode([mouseX, mouseY])
    break;
  case 2:
    console.log("Select Node");
    polyMgr.selectNode()
    break;
  default:
    // Optional: Code executed if no cases match
}
}

function mousePressed(){
  mouseTracker.setXY(mouseX,mouseY);
}

function mouseReleased() {
  if (isMouseOnCanvas() ){
    mouseTracker.resetXY()
  }
}

function mouseDragged() {
  mouseTracker.startDrag(mouseX, mouseY);
}

class ObjectManager{
  Store = []
  add(typeOfObject){
    switch (key) {
      case value:
        
        break;
    
      default:
        break;
    }

  }

  select(){

  }

  remove(){

  }

  draw(){

  }

}

class PolylineManager {
  mode = 0; // 0 for disable capture, 1 for capture node, 2 for node selection
  Nodes = [];
  filledShape = false;

  toggelCapture() {
    this.mode = this.mode ? 0 : 1;
  }

  toggleSelectNode(){
    this.mode = this.mode == 2 ? 0 : 2;
  }

  toggleFilledShape(){
    this.filledShape = !this.filledShape;
  }

  clearPoints() {
    this.Nodes =[];
  }

  addNode() {
    if (this.mode != 1) {
      return;
    }
    if (!isMouseOnCanvas()) {
      return;
    }
    const newNode = { x: mouseX, y: mouseY, selected: false }
    this.Nodes.push(newNode);
  }

  selectNode() {
    const diff = 20;
    if (!isMouseOnCanvas()) {
      return;
    }
    let selectedNodeIndex = null;
    const nodeIndex = this.Nodes.filter((item, index) => { 
      if( item.x + diff >= mouseX && item.x - diff <= mouseX && item.y + diff > mouseY && item.y - diff < mouseY ){
        selectedNodeIndex = index
        return index
      }
    } )
    if(selectedNodeIndex != null){
      this.Nodes[selectedNodeIndex].selected = this.Nodes[selectedNodeIndex].selected ? false : true; 
    }
  }

  draw() {
    fill(100, 200, 255);
    noStroke();
    let lastx = null;
    let lasty = null;
    if(this.Nodes.length == 0){
      return
    }
    if(this.filledShape){
      beginShape();
    }

    for (let i = 0; i < this.Nodes.length; i++) {
      const item = this.Nodes[i];
      noStroke();
      fill(100, 200, 255);
      if(this.filledShape){
        vertex(polyMgr.Nodes[i].x, polyMgr.Nodes[i].y);
      }

      if(item.selected){
        // strokeWeight(20);
        fill(255, 0, 0);
        circle(item.x, item.y, 20);
      } else {
        circle(item.x, item.y, 15);
      }
      fill(100, 200, 255);
      stroke('white');
      strokeWeight(5);
      if (lastx) {
        line(item.x, item.y, lastx, lasty);
      }
      lastx = item.x;
      lasty = item.y;
    }
    if(this.filledShape){
      endShape(CLOSE);
    }
  }

  moveSelectedNodes(xy){
    const nodes = this.getSelectedNodebyIndex();
    if(nodes.length){
      console.log("moving nodes:",nodes)
      for( const i of nodes){
        this.Nodes[i].x = this.Nodes[i].x + xy.diffX;
        this.Nodes[i].y = this.Nodes[i].y + xy.diffY;
      }
    }
  }

  getSelectedNodebyIndex(){
    let nodes = []
    this.Nodes.forEach((element, index) => {
      if(element.selected == true){
        nodes.push(index)
      }
    });
    return nodes;
  }

  deleteSelectedNodes(){
    const selectedNodes = this.getSelectedNodebyIndex();
    console.log("deleting nodes:",selectedNodes);
    if(selectedNodes.length){
      for( let i of selectedNodes.toReversed()){
        this.Nodes.splice(i,1)
      }
    }
  }

  selectAllNodes(){
    this.Nodes.forEach(item=>{
      item.selected = true
    })
  }

  UnSelectAllNodes(){
    this.Nodes.forEach(item=>{
      item.selected = false
    })
  }

}


class MouseTracker { 
  drag = false;
  startX = 0;
  startY = 0;
  endX = 0;
  endY = 0;
  callbackFunc = null;

  constructor(callbackFunc) {
    this.callbackFunc = callbackFunc
  }

  resetXY(){
    this.startX = 0;
    this.startY = 0;
    this.endX = 0;
    this.endY = 0;
  }

  setXY(x,y){
    // call this method on mousePressed
    this.startX = x;
    this.startY = y;
  }

  startDrag(x,y){
    // call this method on mouseDragged
    if(this.startX != 0 && this.endY !=0){
      this.startX = this.endX;
      this.startY = this.endY;
    }
    this.endX = x;
    this.endY = y;
    this.callbackFunc(this.getDiff())
  }

  endDrag(x,y){
    // call this method on mouseReleased 
    if(this.drag){
      this.drag = false;
      this.endX = x;
      this.endY = y;
    }
  }

  getDiff(){
    return({diffX: (this.endX - this.startX), diffY: (this.endY - this.startY) })
  }
}

function isMouseOnCanvas() {
  if (canvasSetup.width < mouseX || canvasSetup.height < mouseY) {
    return false;
  }
  return true;
}

const polyMgr = new PolylineManager();
const mouseTracker = new MouseTracker(moveSelectedNodesCallback);

function moveSelectedNodesCallback(data){
  polyMgr.moveSelectedNodes(data)
}