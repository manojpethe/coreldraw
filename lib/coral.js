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
    let finalSVG = `<svg viewBox="0 0 ${canvasSetup.width} ${canvasSetup.height}" xmlns="http://www.w3.org/2000/svg" fill="white" stroke="gray" > ${elementTags} </svg>`
    return finalSVG;
  }

  loadFile(data){
    try{
      const storeData = JSON.parse(data);
      console.log("number of objects:",storeData.Store.length)
      storeData.Store.forEach(item=>{
        console.log(item?.objectType);
        switch(item?.objectType){

          case 'polyline':
          const polyMgr = new PolylineManager()
          Object.assign(polyMgr, item);
          this.Store.push(polyMgr);
          break;
          
          case 'curvyline':
          const splineMgr = new SplineManager()
          Object.assign(splineMgr, item);
          this.Store.push(splineMgr);
          break;

          case('circle'):
          const circleMgr = new CircleManager()
          Object.assign(circleMgr, item);
          this.Store.push(circleMgr);
          break;

          case('rectangle'):
          const rectMgr = new RectangleManager()
          Object.assign(rectMgr, item);
          this.Store.push(rectMgr);
          break;
          
          default:
          break;
        }

      })
    } catch{(error)=>{
      console.log(error)
    }
    }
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
    if(this.Nodes.length == 0){
      return
    }
    let pointsValue = "";
    for (let i = 0; i < this.Nodes.length; i++) {
      const item = this.Nodes[i];
      const point = `${item.x},${item.y} `
      pointsValue = pointsValue + point; 
    }

    if(this.filledShape && this.Nodes.length > 2){
      pointsValue = pointsValue + `${this.Nodes[0].x},${this.Nodes[0].y} `; 
    }
    
    const polylineElement = `<polyline points="${pointsValue}" fill="${ this.filledShape ? this.fillColor : 'none' }" stroke="gray" stroke-width="${this.stroke}" />`;
    return polylineElement;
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

    if(this.filledShape){
      splineVertex(this.Nodes[0].x, this.Nodes[0].y);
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

  getSVG({ tension = 0.8 } = {}) {
    const nodes = this.Nodes;
    if (!nodes || nodes.length === 0) return "";

    if (nodes.length === 1) {
      const p = nodes[0];
      return `<circle cx="${p.x}" cy="${p.y}" r="${Math.max(1, (this.stroke || 1) / 2)}" fill="${this.fillColor || "gray"}" />`;
    }

    const closed = Boolean(this.filledShape && nodes.length > 2);
    const n = nodes.length;
    let d = `M ${nodes[0].x},${nodes[0].y}`;

    const getPt = (idx) => {
      if (closed) return nodes[(idx + n) % n];
      if (idx < 0) return nodes[0];
      if (idx >= n) return nodes[n - 1];
      return nodes[idx];
    };

    const segCount = closed ? n : n - 1;
    for (let i = 0; i < segCount; i++) {
      const p0 = getPt(i - 1);
      const p1 = getPt(i);
      const p2 = getPt(i + 1);
      const p3 = getPt(i + 2);

      // Convert Catmull-Rom segment (p1 -> p2) to cubic Bezier control points
      const cp1x = p1.x + ((p2.x - p0.x) * tension) / 6;
      const cp1y = p1.y + ((p2.y - p0.y) * tension) / 6;
      const cp2x = p2.x - ((p3.x - p1.x) * tension) / 6;
      const cp2y = p2.y - ((p3.y - p1.y) * tension) / 6;

      d += ` C ${cp1x},${cp1y} ${cp2x},${cp2y} ${p2.x},${p2.y}`;
    }

    if (closed) {
      d += " Z";
    }

    const fill = this.filledShape ? (this.fillColor || "gray") : "none";
    return `<path d="${d}" fill="${fill}" stroke="gray" stroke-width="${this.stroke}" />`;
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
