const { app, BrowserWindow, screen, ipcMain, Tray, Menu, nativeImage, globalShortcut } = require('electron')
const os = require('os')

let mainWindow = null
let tray = null
let systemInfoTimer = null
let lastCpuInfo = null

const trayIconData = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAAA7AAAAOwBeShxvQAAABl0RVh0U29mdHdhcmUAd3d3Lmlua3NjYXBlLm9yZ5vuPBoAAAGYSURBVDiNlZJNaxNBGIaf3W1NNxqmRYsWBf3wDRN8AO6dOHvoADl0oEOi7sSZEwcePGDRuPGjePGjVqxY0rWNFC0aRIpFNIw7bcaKbFsaDb7YczsYkpb34H+6+T/e7vyb4FYLBaLxWKxWCwWi8VisVgsFovFYrFY9EoqlfL3+325XI6RSORwOFqtVqu1Wq1Qq9V6vf76fD61Wu31er3dbnQ6HZ1Ox36/n8PhkMvlUCgUcDgcg8Fg8Hg8qNVqqlQqLpeL3W4H2+3G5XKBQCDAYDCQSiUAwGAwHA4FIpVI0Go0g/51O5+VyOY1Gw2w2y2Qy4Xa7jUajMBgM4Ha7DYD+ZrOZ58+fD41Gg81mI51OB6vVip9//vnnCwsL4Pf70Ol0UCgUUCqVuq7L5XK3W40Go3Gdrs1m83y+Xxqtdq/X6/VavV6vbDZblQqlRqNRvV6PWq0mnU5HvV4vNpsVDAbj9XqNRqPUanUy+VxiMfj0Wi3i8VisVisdsulrKys5OXlERkZSX5+PgqFgrGxMdfW1rLKykr4fD7y9PTEx8eHUqnE0dERlUqFfn5+t7Ky0tra2m5vb690Oo3Q0FDk5eWxadMmvb29aGho4Pz8vHnz5qGmpoampibHjx9ncXExWVlZTE1NcXV1paenJ4vFQuPGjePt7S2tra2kpKTw9PSUk5MDrfS3t7ezs7PZ2dm4ubmht7eXn58f4/X6VCrV3N3dMTo6ml6vR6PRQKPR4Pf7e/78+UajkUwmw2azmZmZqe3t7e3t7V24cGHq6upOTk6OxWKxWCwWi8VisVgsFovFYrE4/5/8An6c3jP7tQ7jAAAAAElFTkSuQmCC'

function createTray() {
  const icon = nativeImage.createFromDataURL(trayIconData)
  tray = new Tray(icon)

  const contextMenu = Menu.buildFromTemplate([
    { label: '显示/隐藏小组件', click: toggleWindow },
    { type: 'separator' },
    { label: '退出', click: () => { app.isQuiting = true; app.quit() } }
  ])

  tray.setToolTip('Win11 小组件')
  tray.setContextMenu(contextMenu)

  tray.on('click', toggleWindow)
}

function toggleWindow() {
  if (!mainWindow) return
  if (mainWindow.isVisible()) {
    mainWindow.hide()
  } else {
    mainWindow.show()
    mainWindow.focus()
  }
}

function getCpuTimes() {
  const cpus = os.cpus()
  let user = 0, nice = 0, sys = 0, idle = 0, irq = 0
  for (const cpu of cpus) {
    user += cpu.times.user
    nice += cpu.times.nice
    sys += cpu.times.sys
    idle += cpu.times.idle
    irq += cpu.times.irq
  }
  return { user, nice, sys, idle, irq, total: user + nice + sys + idle + irq }
}

function getCpuUsage() {
  const current = getCpuTimes()
  if (!lastCpuInfo) {
    lastCpuInfo = current
    return 0
  }
  const idleDiff = current.idle - lastCpuInfo.idle
  const totalDiff = current.total - lastCpuInfo.total
  lastCpuInfo = current
  if (totalDiff === 0) return 0
  return Math.round((1 - idleDiff / totalDiff) * 100)
}

function getMemoryUsage() {
  const total = os.totalmem()
  const free = os.freemem()
  const used = total - free
  return {
    percent: Math.round((used / total) * 100),
    usedGB: (used / 1024 / 1024 / 1024).toFixed(1),
    totalGB: (total / 1024 / 1024 / 1024).toFixed(1)
  }
}

function getNetworkStatus() {
  const interfaces = os.networkInterfaces()
  let hasConnection = false
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal && iface.address !== '127.0.0.1') {
        hasConnection = true
        break
      }
    }
    if (hasConnection) break
  }
  return hasConnection ? '已连接' : '未连接'
}

function getSystemInfo() {
  return {
    cpu: getCpuUsage(),
    memory: getMemoryUsage(),
    network: getNetworkStatus(),
    uptime: Math.floor(os.uptime())
  }
}

function startSystemInfoMonitor() {
  if (systemInfoTimer) return
  lastCpuInfo = getCpuTimes()
  setTimeout(() => {
    sendSystemInfo()
  }, 1000)
  systemInfoTimer = setInterval(sendSystemInfo, 2000)
}

function stopSystemInfoMonitor() {
  if (systemInfoTimer) {
    clearInterval(systemInfoTimer)
    systemInfoTimer = null
  }
}

function sendSystemInfo() {
  if (mainWindow && !mainWindow.isDestroyed() && mainWindow.isVisible()) {
    mainWindow.webContents.send('system-info-update', getSystemInfo())
  }
}

function createWindow() {
  const primaryDisplay = screen.getPrimaryDisplay()
  const { width, height } = primaryDisplay.workAreaSize
  
  mainWindow = new BrowserWindow({
    width: 900,
    height: height - 40,
    x: 0,
    y: 20,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: true,
    movable: true,
    minWidth: 320,
    maxWidth: 1920,
    minHeight: 600,
    show: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  })

  mainWindow.loadFile('index.html')
  mainWindow.show()
  
  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })
  
  mainWindow.on('close', (e) => {
    if (!app.isQuiting) {
      e.preventDefault()
      mainWindow.hide()
    }
  })

  mainWindow.on('show', () => {
    startSystemInfoMonitor()
  })

  mainWindow.on('hide', () => {
    stopSystemInfoMonitor()
  })

  startSystemInfoMonitor()
}

app.whenReady().then(() => {
  createWindow()
  createTray()

  globalShortcut.register('Super+W', toggleWindow)
  globalShortcut.register('CommandOrControl+Alt+W', toggleWindow)
  
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
    if (mainWindow) mainWindow.show()
  })
  
  app.setAppUserModelId('com.example.win11widgets')
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

ipcMain.on('show-widgets', () => {
  if (mainWindow) {
    mainWindow.show()
    mainWindow.focus()
  }
})

ipcMain.on('set-compact-mode', (event, isCompact) => {
  if (mainWindow) {
    const [currentWidth, currentHeight] = mainWindow.getSize()
    const targetWidth = isCompact ? 420 : 900
    mainWindow.setSize(targetWidth, currentHeight, true)
  }
})