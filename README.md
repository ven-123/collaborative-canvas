Real-Time Collaborative Drawing Canvas

This is a real-time drawing web application where multiple users can draw on the same canvas at the same time. When one user draws, the drawing appears live for all other connected users.

The main goal of this project was to understand how real-time communication works using WebSockets and how shared features like undo and redo can be managed across multiple users from a central server.

---

Core Features

- Freehand drawing using a brush
- Change brush color
- Adjust stroke width
- Live drawing between multiple users
- See other users' cursor positions while they draw
- Global undo and redo (any user can undo the last stroke)
- New users see the full canvas when they join
- Basic conflict handling using server-side stroke ordering

---

Tech Stack

Frontend:
- HTML
- CSS
- JavaScript (Canvas API)

Backend:
- Node.js
- Express

Real-time communication:
- Socket.io (WebSockets)

---

Project Structure

collaborative-canvas  
client  
  index.html  
  style.css  
  main.js  
  canvas.js  
  websocket.js  
server  
  server.js  
  rooms.js  
  drawing-state.js  
package.json  
README.md  
ARCHITECTURE.md  

---

Setup Instructions

Requirements:
- Node.js
- npm

Steps to run:

1. Open a terminal in the project root folder
2. Install dependencies:

npm install

3. Start the server:

npm start

4. Open your browser and go to:

http://localhost:3000

---

How to Test with Multiple Users

1. Open the app in two or more browser tabs or different browsers
2. Start drawing in one tab
3. The drawing should appear live in the other tab
4. Click undo in one tab and see it affect all users
5. Open a new tab and confirm that the full drawing loads automatically

---

Future Improvements

- Support multiple rooms
- Save drawings to a database
- Add mobile touch support
