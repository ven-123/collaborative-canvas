ARCHITECTURE

This file explains how the drawing app works behind the scenes. It describes what the client does, what the server does, and how both of them stay in sync.

System Overview

The system has two main parts:

Client (browser)

* Shows the canvas
* Lets the user draw
* Sends drawing data to the server
* Draws updates coming from the server

Server (Node.js)

* Keeps the main drawing history
* Keeps track of connected users
* Handles undo and redo
* Sends updates to all users

The server is treated as the main source of truth. The client draws immediately for smooth experience, but the server decides what is finally saved in the history.

How Data Moves

When a user draws on the canvas:

1. The browser collects mouse movement as points
2. These points are added to a stroke
3. The stroke points are sent to the server in small batches
4. The server sends these points to other users
5. Other users see the drawing live

When the user finishes drawing:

1. The full stroke is sent to the server
2. The server stores it in the history
3. The server sends it to all users
4. All users redraw the canvas using the saved strokes

When a new user opens the app:

1. The browser connects to the server
2. The server sends the full drawing history
3. The browser redraws the whole canvas

WebSocket Messages

Client to Server

* join-room
  Sent when a user connects to join the drawing room

* stroke-live
  Sent while drawing to share live points

* stroke-commit
  Sent when the stroke is finished

* cursor
  Sent to share cursor position

* undo
  Sent when user wants to undo last stroke

* redo
  Sent when user wants to redo last stroke

Server to Client

* init-state
  Sends full drawing history to new users

* stroke-live
  Sends live drawing points from other users

* stroke-add
  Sends a completed stroke

* stroke-remove
  Removes a stroke after undo

* cursor
  Sends cursor position of other users

* users-update
  Sends list of online users

Undo and Redo

The server keeps two lists:

* history: all strokes that are currently on the canvas
* redo: strokes that were undone

Undo works like this:

1. A user clicks undo
2. The server removes the last stroke from history
3. That stroke is added to the redo list
4. The server tells all users to remove that stroke

Redo works like this:

1. A user clicks redo
2. The server takes a stroke from the redo list
3. It adds it back to history
4. The server tells all users to draw it again

This makes sure everyone always sees the same canvas.

Conflict Handling

If two users draw at the same time, their strokes can reach the server in different order.

To handle this, the server gives each stroke a version number when it is saved. Clients sort strokes using this number before drawing them. This keeps the order same for all users.

Performance Notes

* Points are sent in small batches instead of one by one to reduce network load
* The client draws immediately without waiting for the server to avoid lag
* Only saved strokes are kept in history to avoid redrawing everything all the time

Limitations

* The drawing is not saved permanently
* There is no login system
* Only one drawing room is available in the UI

Summary

This project focuses on sending drawing actions instead of pixels. This makes it easier to support undo, redo, live drawing, and new users joining while keeping the system simple.
