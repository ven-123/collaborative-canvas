import { initCanvas } from "./canvas.js";
import { initSocket } from "./websocket.js";

const socket = initSocket();
initCanvas(socket);
