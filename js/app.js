import { initDateTime } from './dateTime.js';
import { initCalendar } from './calendar.js';
import { initTodos } from './todos.js';
import { initSystemInfo } from './systemInfo.js';

document.addEventListener('DOMContentLoaded', () => {
  initDateTime();
  initCalendar();
  initTodos();
  initSystemInfo();
});
