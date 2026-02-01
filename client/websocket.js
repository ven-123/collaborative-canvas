export function initSocket() {
  const socket = io();

  const user = {
    name: "User-" + Math.floor(Math.random() * 1000),
    color: "#" + Math.floor(Math.random() * 16777215).toString(16)
  };

  socket.emit("join-room", "main", user);

  socket.on("users-update", (users) => {
    const list = document.getElementById("usersList");
    if (!list) return;

    list.innerHTML = "";

    Object.values(users).forEach((u) => {
      const li = document.createElement("li");
      li.textContent = u.name;
      li.style.color = u.color;
      list.appendChild(li);
    });
  });

  return socket;
}
