export function initCanvas(socket) {
  const canvas = document.getElementById("canvas");
  const ctx = canvas.getContext("2d");

  const strokes = [];
  const liveStrokes = new Map();
  const remoteCursors = new Map();

  let currentStroke = null;
  let drawing = false;
  let currentTool = "brush";

  let batch = [];
  let lastFlush = Date.now();

  const colorPicker = document.getElementById("colorPicker");
  const widthPicker = document.getElementById("widthPicker");
  const clearBtn = document.getElementById("clearBtn");
  const brushBtn = document.getElementById("brushBtn");
  const eraserBtn = document.getElementById("eraserBtn");

  brushBtn.onclick = () => {
    currentTool = "brush";
    brushBtn.classList.add("selected");
    eraserBtn.classList.remove("selected");
  };

  eraserBtn.onclick = () => {
    currentTool = "eraser";
    eraserBtn.classList.add("selected");
    brushBtn.classList.remove("selected");
  };

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  canvas.addEventListener("mousedown", startStroke);
  canvas.addEventListener("mousemove", moveStroke);
  canvas.addEventListener("mouseup", endStroke);
  canvas.addEventListener("mouseleave", endStroke);

  clearBtn.addEventListener("click", clearCanvas);

  socket.on("init-state", (history) => {
    strokes.length = 0;
    history.forEach((s) => strokes.push(s));
    redraw();
  });

  socket.on("stroke-live", (data) => {
    if (!liveStrokes.has(data.strokeId)) {
      liveStrokes.set(data.strokeId, {
        color: data.color,
        width: data.width,
        tool: data.tool,
        points: []
      });
    }

    const s = liveStrokes.get(data.strokeId);
    data.points.forEach((p) => s.points.push(p));
    drawLatestSegment(s);
  });

  socket.on("stroke-add", (stroke) => {
    liveStrokes.delete(stroke.id);
    strokes.push(stroke);
    redraw();
  });

  socket.on("stroke-remove", (id) => {
    const index = strokes.findIndex((s) => s.id === id);
    if (index !== -1) {
      strokes.splice(index, 1);
      redraw();
    }
  });

  socket.on("cursor", (data) => {
    remoteCursors.set(data.id, data);
    redraw();
  });

  function resizeCanvas() {
    const ratio = window.devicePixelRatio || 1;

    canvas.width = window.innerWidth * ratio;
    canvas.height = window.innerHeight * ratio;

    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    redraw();
  }

  function startStroke(e) {
    drawing = true;

    currentStroke = {
      id: crypto.randomUUID(),
      color: colorPicker.value,
      width: parseInt(widthPicker.value),
      tool: currentTool,
      points: []
    };

    addPoint(e);
  }

  function moveStroke(e) {
    if (!drawing) return;

    addPoint(e);
    drawLatestSegment(currentStroke);

    const lastPoint =
      currentStroke.points[currentStroke.points.length - 1];

    socket.emit("cursor", {
      x: lastPoint.x,
      y: lastPoint.y,
      color: currentStroke.color
    });

    batch.push(lastPoint);
    const now = Date.now();

    if (now - lastFlush > 20) {
      socket.emit("stroke-live", {
        strokeId: currentStroke.id,
        points: batch,
        color: currentStroke.color,
        width: currentStroke.width,
        tool: currentStroke.tool
      });

      batch = [];
      lastFlush = now;
    }
  }

  function endStroke() {
    if (!drawing) return;
    drawing = false;

    if (batch.length > 0) {
      socket.emit("stroke-live", {
        strokeId: currentStroke.id,
        points: batch,
        color: currentStroke.color,
        width: currentStroke.width,
        tool: currentStroke.tool
      });
      batch = [];
    }

    socket.emit("stroke-commit", currentStroke);
    currentStroke = null;
  }

  function addPoint(e) {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    currentStroke.points.push({ x, y, t: Date.now() });
  }

  function drawLatestSegment(stroke) {
    const pts = stroke.points;
    if (pts.length < 2) return;

    const p1 = pts[pts.length - 2];
    const p2 = pts[pts.length - 1];

    if (stroke.tool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.strokeStyle = "rgba(0,0,0,1)";
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = stroke.color;
    }

    ctx.lineWidth = stroke.width;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();

    ctx.globalCompositeOperation = "source-over";
  }

  function redraw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    strokes.sort((a, b) => (a.version || 0) - (b.version || 0));

    for (const stroke of strokes) {
      const pts = stroke.points;
      if (pts.length < 2) continue;

      if (stroke.tool === "eraser") {
        ctx.globalCompositeOperation = "destination-out";
        ctx.strokeStyle = "rgba(0,0,0,1)";
      } else {
        ctx.globalCompositeOperation = "source-over";
        ctx.strokeStyle = stroke.color;
      }

      ctx.lineWidth = stroke.width;
      ctx.lineCap = "round";

      ctx.beginPath();
      for (let i = 1; i < pts.length; i++) {
        const p1 = pts[i - 1];
        const p2 = pts[i];
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
      }
      ctx.stroke();

      ctx.globalCompositeOperation = "source-over";
    }

    for (const cursor of remoteCursors.values()) {
      ctx.fillStyle = cursor.color || "red";
      ctx.beginPath();
      ctx.arc(cursor.x, cursor.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function clearCanvas() {
    strokes.length = 0;
    liveStrokes.clear();
    remoteCursors.clear();
    redraw();
  }
}
