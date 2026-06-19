export function initSystemInfo() {
  updateSystemInfo();
  setInterval(updateSystemInfo, 2000);
}

function updateSystemInfo() {
  document.getElementById("cpu").textContent = `${Math.floor(Math.random() * 40) + 10}%`;
  document.getElementById("memory").textContent = `${Math.floor(Math.random() * 30) + 40}%`;
  document.getElementById("network").textContent = Math.random() > 0.1 ? "Connected" : "Disconnected";
  document.getElementById("battery").textContent = `${Math.floor(Math.random() * 30) + 70}%`;
}
