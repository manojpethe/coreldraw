class ObjectManager{
  selectedObjectIndex = null;
  Store = [];
  nodeDisplay = true;

  add(objectType){
    switch (objectType) {
      case "polyline":
        console.log("adding type:", objectType);
        const polyMgr = new PolylineManager();
        this.Store.push(polyMgr);
        break;
        case "curvyline":
        console.log("adding type:", objectType);
        const splineMgr = new SplineManager();
        this.Store.push(splineMgr);
        break;
      case "circle":
        console.log("adding type:", objectType);
        const circle = new CircleManager();
        this.Store.push(circle);
        break;
      case "rectangle":
        console.log("adding type:", objectType);
        const rectMgr = new RectangleManager();
        this.Store.push(rectMgr);
        break;
      default:
        break;
    }

  }

  nodeDisplayToggle(){
    this.nodeDisplay = this.nodeDisplay ? false : true;
  }

  setSelectedObjectIndex(num){
    console.log("setting Object Index:", num)
    this.selectedObjectIndex = num
  }

  getSelectedObjectIndex(){
    return this.selectedObjectIndex
  }

  select(){

  }

  remove(){
    if(this.getSelectedObjectIndex() == null){
      console.log("select the layer");
      return
    }
    this.Store.splice((this.getSelectedObjectIndex()),1);

  }

  draw(){
    this.Store.forEach(item => item.draw())
  }

  chooseHigherObjectIndex(){
    if(this.Store.length == 0){
      return
    }
    this.setSelectedObjectIndex(this.Store.length - 1);
  }

  getSVG(){
    let elementTags = this.Store.map(item => item.getSVG())
    // console.log(elementTags);
    let finalSVG = `<svg viewBox="0 0 ${canvasSetup.width} ${canvasSetup.height}" xmlns="http://www.w3.org/2000/svg" fill="white" stroke="gray" > ${elementTags} </svg>`
    console.log(finalSVG);
  }

}

class RectangleManager {
  mode = 0; // 0 for disable capture, 1 for capture node, 2 for node selection
  Nodes = [];
  filledShape = false;
  objectType = "rectangle";
  fillColor = null;

  toggleCapture() {
    this.mode = this.mode ? 0 : 1;
    return this.mode;
  }

  toggleSelectNode() {
    this.mode = this.mode == 2 ? 0 : 2;
  }

  toggleFilledShape() {
    this.filledShape = !this.filledShape;
    if (this.filledShape && !this.fillColor) {
      this.fillColor = canvasSetup.selectedColor;
    }
  }

  clearPoints() {
    this.Nodes = [];
  }

  addNode() {
    if (this.mode != 1) {
      return;
    }
    if (!isMouseOnCanvas()) {
      return;
    }
    const newNode = {
      x: mouseX,
      y: mouseY,
      width: 80,
      height: 50,
      stroke: 1,
      selected: false,
    };
    this.Nodes.push(newNode);
  }

  selectNode() {
    const diff = 40;
    if (!isMouseOnCanvas()) {
      return;
    }
    let selectedNodeIndex = null;
    this.Nodes.forEach((item, index) => {
      if (
        item.x + diff >= mouseX &&
        item.x - diff <= mouseX &&
        item.y + diff >= mouseY &&
        item.y - diff <= mouseY
      ) {
        selectedNodeIndex = index;
      }
    });
    if (selectedNodeIndex != null) {
      this.Nodes[selectedNodeIndex].selected = !this.Nodes[selectedNodeIndex].selected;
    }
  }

  draw() {
    if (this.Nodes.length == 0) {
      return;
    }

    for (let i = 0; i < this.Nodes.length; i++) {
      const item = this.Nodes[i];

      if (this.filledShape) {
        fill(this.fillColor || canvasSetup.selectedColor);
      } else {
        noFill();
      }

      stroke("gray");
      strokeWeight(item.stroke);
      rect(item.x, item.y, item.width, item.height);

      drawNode(item.x, item.y, item.selected);
    }

    noStroke();
    noFill();
  }

  resize(width, height = null) {
    this.Nodes.forEach((element) => {
      if (element.selected) {
        element.width = width;
        if (height !== null) {
          element.height = height;
        }
      }
    });
  }

  setStroke(size) {
    this.Nodes.forEach((element) => {
      if (element.selected) {
        element.stroke = size;
      }
    });
  }

  moveSelectedNodes(xy) {
    const nodes = this.getSelectedNodebyIndex();
    if (nodes.length) {
      console.log("moving nodes:", nodes);
      for (const i of nodes) {
        this.Nodes[i].x = this.Nodes[i].x + xy.diffX;
        this.Nodes[i].y = this.Nodes[i].y + xy.diffY;
      }
    }
  }

  getSelectedNodebyIndex() {
    let nodes = [];
    this.Nodes.forEach((element, index) => {
      if (element.selected == true) {
        nodes.push(index);
      }
    });
    return nodes;
  }

  deleteSelectedNodes() {
    const selectedNodes = this.getSelectedNodebyIndex();
    console.log("deleting nodes:", selectedNodes);
    if (selectedNodes.length) {
      for (let i of selectedNodes.toReversed()) {
        this.Nodes.splice(i, 1);
      }
    }
  }

  selectAllNodes() {
    this.Nodes.forEach((item) => {
      item.selected = true;
    });
  }

  UnSelectAllNodes() {
    this.Nodes.forEach((item) => {
      item.selected = false;
    });
  }

  setHeight(height) {
    this.Nodes.forEach((element) => {
      if (element.selected) {
        element.height = height;
      }
    });
  }

  getSVG(){
    if(this.Nodes.length == 0){
      return
    }
    let svgElements = "";
    for (let i = 0; i < this.Nodes.length; i++) {
      const item = this.Nodes[i];
        const rect = `<rect x="${item.x}" y="${item.y}" width="${item.width}" height="${item.height}"   fill="${ this.filledShape ? this.fillColor : 'none' }" stroke="gray" stroke-width="${item.stroke}" />`
        svgElements = svgElements + rect; 
    }
    return svgElements;
  }

}

class PolylineManager {
  mode = 0; // 0 for disable capture, 1 for capture node, 2 for node selection
  Nodes = [];
  filledShape = false;
  objectType = "polyline"
  fillColor = null
  stroke = 1;

  toggleCapture() {
    this.mode = this.mode ? 0 : 1;
    return this.mode;
  }

  toggleSelectNode(){
    this.mode = this.mode == 2 ? 0 : 2;
  }

  toggleFilledShape(){
    this.filledShape = !this.filledShape;
    this.fillColor = canvasSetup.selectedColor;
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
      // fill(100, 200, 255);
      fill(this.fillColor);
      if(this.filledShape){
        vertex(this.Nodes[i].x, this.Nodes[i].y);
      }

      drawNode(item.x,item.y,item.selected);
      fill(this.fillColor);
      // color of the line connecting the nodes
      stroke('gray');
      strokeWeight(this.stroke);
      // ------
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

  setStroke(size){
    this.stroke = size;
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

  getSVG(){
    
  }

}

class SplineManager {
  mode = 0; // 0 for disable capture, 1 for capture node, 2 for node selection
  Nodes = [];
  filledShape = false;
  objectType = "curvyline"
  fillColor = null
  stroke = 1;

  toggleCapture() {
    this.mode = this.mode ? 0 : 1;
    return this.mode;
  }

  toggleSelectNode(){
    this.mode = this.mode == 2 ? 0 : 2;
  }

  toggleFilledShape(){
    this.filledShape = !this.filledShape;
    this.fillColor = canvasSetup.selectedColor;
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
        selectedNodeIndex = index
        return index
      }
    } )
    if(selectedNodeIndex != null){
      this.Nodes[selectedNodeIndex].selected = this.Nodes[selectedNodeIndex].selected ? false : true; 
    }
  }

  draw() {
    if(this.Nodes.length == 0){
      return
    }
    noFill()
    beginShape();
    for (let i = 0; i < this.Nodes.length; i++) {
      const item = this.Nodes[i];
      splineVertex(item.x, item.y);
      drawNode(item.x, item.y, item.selected);
      // color of the line connecting the nodes
      stroke('gray');
      strokeWeight(this.stroke);
      if(this.filledShape){
        fill(this.fillColor);
      }
    }
    endShape();
  }

  setStroke(size){
    this.stroke = size;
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

  getSVG(){
    
  }

}

class CircleManager{
 mode = 0; // 0 for disable capture, 1 for capture node, 2 for node selection
  Nodes = [];
  filledShape = false;
  objectType = "circle"
  fillColor = null;

  toggleCapture() {
    this.mode = this.mode ? 0 : 1;
    return this.mode;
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
    const newNode = { x: mouseX, y: mouseY, width: 50, stroke:1, selected: false }
    this.Nodes.push(newNode);
    // console.log(this.Nodes)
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
    // fill(100, 200, 255);
    noFill();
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
      if(this.filledShape){
        fill(this.fillColor);
      }
      stroke('gray');
      strokeWeight(item.stroke);
      circle(item.x, item.y, item.width);
      drawNode(item.x, item.y, item.selected);
      noFill();
    }

  }

  resize(width){
    // console.log("circle resize:",width)
    this.Nodes.forEach((element)=>{
      if(element.selected){
        element.width = width;
      }
    })
  }

  setStroke(size){
    this.Nodes.forEach((element)=>{
      if(element.selected){
        element.stroke = size;
      }
    })
  }

  moveSelectedNodes(xy){
    const nodes = this.getSelectedNodebyIndex();
    console.log("xy move:",xy)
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

  getSVG(){
    if(this.Nodes.length == 0){
      return
    }
    let svgElements = "";
    for (let i = 0; i < this.Nodes.length; i++) {
      const item = this.Nodes[i];
        const circle = `<circle cx="${item.x}" cy="${item.y}" r="${item.width/2}" fill="${ this.filledShape ? this.fillColor : 'none' }" stroke="gray" stroke-width="${item.stroke}" />`
        svgElements = svgElements + circle; 
    }
    return svgElements;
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

  getSVG(){
    
  }
}
