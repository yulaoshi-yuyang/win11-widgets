let currentDate = new Date();

export function initCalendar() {
  renderCalendar();
  document.getElementById("prev-month-btn").addEventListener("click", prevMonth);
  document.getElementById("next-month-btn").addEventListener("click", nextMonth);
}

function renderCalendar() {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const today = new Date();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();
  const monthNames = ["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"];
  const weekDays = ["日", "一", "二", "三", "四", "五", "六"];
  
  document.getElementById("calendar-month").textContent = `${year}年 ${monthNames[month]}`;
  let html = weekDays.map(d => `<div style="font-size:12px;color:rgba(255,255,255,0.5);padding:8px 4px;text-align:center">${d}</div>`).join("");
  
  for (let i = firstDay - 1; i >= 0; i--) {
    html += `<div class="calendar-day other-month">${daysInPrevMonth - i}</div>`;
  }
  for (let i = 1; i <= daysInMonth; i++) {
    const isToday = i === today.getDate() && month === today.getMonth() && year === today.getFullYear();
    html += `<div class="calendar-day ${isToday ? "today" : ""}">${i}</div>`;
  }
  const remaining = 42 - (firstDay + daysInMonth);
  for (let i = 1; i <= remaining; i++) {
    html += `<div class="calendar-day other-month">${i}</div>`;
  }
  document.getElementById("calendar-grid").innerHTML = html;
}

function prevMonth() {
  currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
  renderCalendar();
}

function nextMonth() {
  currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
  renderCalendar();
}
