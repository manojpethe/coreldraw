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
  // circle(mouseX, mouseY, 10);
  nodeManager.drawNodes();
  // stroke('white');
  // strokeWeight(5);
  // line(30, 20, 85, 75);
}

function mouseClicked() {
  console.log("selected Mode:",nodeManager.mode)
  switch (nodeManager.mode) {
  case 0:
    console.log("Idle mode");
    console.info(nodeManager.Nodes)
    break;
  case 1:
    console.log("Add Node");
    nodeManager.addNode([mouseX, mouseY])
    break;
  case 2:
    console.log("Select Node");
    nodeManager.selectNode()
    break;
  default:
    // Optional: Code executed if no cases match
}
}

function mousePressed(){
  mouseTracker.setXY(mouseX,mouseY);
}

function mouseReleased() {
  if (isMouseOnCanvas() && mouseTracker.endDrag(mouseX,mouseY) ){
    console.log(mouseTracker.getDiff())
  }
}

function mouseDragged() {
  mouseTracker.startDrag(mouseX, mouseY);
}

class NodeManager {
  mode = 0; // 0 for disable capture, 1 for capture node, 2 for node selection
  Nodes = [];

  toggelCapture() {
    this.mode = this.mode ? 0 : 1;
  }

  toggleSelectNode(){
    this.mode = this.mode == 2 ? 0 : 2;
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
    console.log(this.Nodes)
  }

  selectNode() {
    const diff = 20;
    if (!isMouseOnCanvas()) {
      return;
    }
    let selectedNodeIndex = null;
    const nodeIndex = this.Nodes.filter((item, index) => { 
      if( item.x + diff >= mouseX && item.x - diff <= mouseX && item.y + diff > mouseY && item.y - diff < mouseY ){
        console.log(index);
        selectedNodeIndex = index
        return index
      }
    } )
    console.log("identified node ",selectedNodeIndex)
    if(selectedNodeIndex != null){
      this.Nodes[selectedNodeIndex].selected = this.Nodes[selectedNodeIndex].selected ? false : true; 
    }
  }

  drawNodes() {
    fill(100, 200, 255);
    noStroke();
    let lastx = null;
    let lasty = null;
    for (let i = 0; i < this.Nodes.length; i++) {
      const item = this.Nodes[i];
      noStroke();
      fill(100, 200, 255);

      if(item.selected){
        // strokeWeight(20);
        fill(255, 0, 0);
        circle(item.x, item.y, 20);

      } else {
        circle(item.x, item.y, 15);
      }
      stroke('white');
      strokeWeight(5);
      if (lastx) {
        line(item.x, item.y, lastx, lasty);
      }
      lastx = item.x;
      lasty = item.y;
    }
  }

  moveSelectedNodes(xy){
    const nodes = this.getSelectedNodebyIndex();
    if(nodes.length){
      console.log(nodes)
      for( const i of nodes){
        // console.log(i)
        console.log(this.Nodes[i])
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

  setXY(x,y){
    // call this method on mousePressed
    this.startX = x;
    this.startY = y;
  }

  startDrag(x,y){
    // call this method on mouseDragged
    this.drag = true;
  }

  endDrag(x,y){
    // call this method on mouseReleased 
    if(this.drag){
      this.drag = false;
      this.endX = x;
      this.endY = y;
      // console.log("Drag Diff", this.startX, this.startY, this.endX, this.endY);
      this.callbackFunc(this.getDiff())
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

const nodeManager = new NodeManager();
const mouseTracker = new MouseTracker(simpleCallback);

function simpleCallback(data){
  nodeManager.moveSelectedNodes(data)
}