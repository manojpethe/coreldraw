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
  usrClick.drawNodes();
  // stroke('white');
  // strokeWeight(5);
  // line(30, 20, 85, 75);
}

function mouseClicked() {
  console.log(usrClick.mode)
  switch (usrClick.mode) {
  case 0:
    console.log("Idle mode");
    console.info(usrClick.mouseClickNodes)
    break;
  case 1:
    console.log("Add Node");
    usrClick.addNode([mouseX, mouseY])
    break;
  case 2:
    console.log("Select Node");
    usrClick.selectNode()
    break;
  default:
    // Optional: Code executed if no cases match
}
}

function mousePressed(){
  console.log("mouse Pressed", mouseX, mouseY);

}

function mouseReleased() {
  console.log("mouse Released", mouseX, mouseY);

}

function mouseDragged() {
  console.log("mouse Dragged", mouseX, mouseY);
}

class UserClick {
  mode = 0; // 0 for disable capture, 1 for capture node, 2 for node selection
  mouseClickNodes = [];

  toggelCapture() {
    this.mode = this.mode ? 0 : 1;
  }

  toggleSelectNode(){
    this.mode = this.mode == 2 ? 0 : 2;
  }

  clearPoints() {
    this.mouseClickNodes =[];
  }

  addNode() {
    if (this.mode != 1) {
      return;
    }
    if (!isClickOnCanvas()) {
      return;
    }
    const newNode = { x: mouseX, y: mouseY, selected: false }
    this.mouseClickNodes.push(newNode);
    console.log(this.mouseClickNodes)
  }

  selectNode() {
    const diff = 20;
    if (!isClickOnCanvas()) {
      return;
    }
    let selectedNodeIndex = null;
    const nodeIndex = this.mouseClickNodes.filter((item, index) => { 
      if( item.x + diff >= mouseX && item.x - diff <= mouseX && item.y + diff > mouseY && item.y - diff < mouseY ){
        console.log(index);
        selectedNodeIndex = index
        return index
      }
    } )
    console.log("identified node ",selectedNodeIndex)
    if(selectedNodeIndex != null){
      this.mouseClickNodes[selectedNodeIndex].selected = this.mouseClickNodes[selectedNodeIndex].selected ? false : true; 
    }
  }

  drawNodes() {
    fill(100, 200, 255);
    noStroke();
    let lastx = null;
    let lasty = null;
    for (let i = 0; i < this.mouseClickNodes.length; i++) {
      const item = this.mouseClickNodes[i];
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

}

function isClickOnCanvas() {
  console.log(mouseX, mouseY)
  if (canvasSetup.width < mouseX || canvasSetup.height < mouseY) {
    console.log(false)
    return false;
  }
  return true;
}

const usrClick = new UserClick();