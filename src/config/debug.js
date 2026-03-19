/**
 * 全局调试配置。
 *
 * 约定：
 * 1. `enabled` 控制日志是否输出。
 * 2. `modules` 控制各模块日志粒度。
 * 3. `panels` 控制页面内调试面板默认显示状态。
 */
const DEBUG_CONFIG = {
  enabled: false,
  modules: {
    scene: true,
    camera: true,
    hotspot: true,
    animation: true,
    loader: true,
    error: true,
  },
  panels: {
    // 默认关闭，避免普通使用时遮挡页面。
    hotspot: false,
  },
}

const debugTools = {
  setDebugMode(enabled) {
    DEBUG_CONFIG.enabled = !!enabled
    return DEBUG_CONFIG.enabled
  },

  setModuleLog(module, enabled) {
    if (!Object.prototype.hasOwnProperty.call(DEBUG_CONFIG.modules, module)) {
      console.error(`Unknown debug module: ${module}`)
      return false
    }

    DEBUG_CONFIG.modules[module] = !!enabled
    return DEBUG_CONFIG.modules[module]
  },

  /**
   * 控制页面调试面板显隐。
   * 调用后会广播 `debug:panel-visibility`，页面中的面板自行同步。
   */
  setPanelVisible(panel, visible) {
    if (!Object.prototype.hasOwnProperty.call(DEBUG_CONFIG.panels, panel)) {
      console.error(`Unknown debug panel: ${panel}`)
      return false
    }

    DEBUG_CONFIG.panels[panel] = !!visible

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('debug:panel-visibility', {
        detail: {
          panel,
          visible: DEBUG_CONFIG.panels[panel],
        },
      }))
    }

    return DEBUG_CONFIG.panels[panel]
  },

  isPanelVisible(panel) {
    return !!DEBUG_CONFIG.panels[panel]
  },

  getConfig() {
    return {
      enabled: DEBUG_CONFIG.enabled,
      modules: { ...DEBUG_CONFIG.modules },
      panels: { ...DEBUG_CONFIG.panels },
    }
  },

  log(module, ...args) {
    if (!DEBUG_CONFIG.enabled || !DEBUG_CONFIG.modules[module]) {
      return
    }

    console.info(`[${module.toUpperCase()}]`, ...args)
  },

  error(...args) {
    console.error(...args)
  },

  warn(...args) {
    if (!DEBUG_CONFIG.enabled) {
      return
    }

    console.warn(...args)
  },
}

export const debug = {
  scene: (...args) => debugTools.log('scene', ...args),
  camera: (...args) => debugTools.log('camera', ...args),
  hotspot: (...args) => debugTools.log('hotspot', ...args),
  animation: (...args) => debugTools.log('animation', ...args),
  loader: (...args) => debugTools.log('loader', ...args),
  error: (...args) => debugTools.error(...args),
  log: (...args) => debugTools.log('scene', ...args),
}

if (typeof window !== 'undefined') {
  window.debugTools = debugTools
  window.debug = debug
}

export default debugTools
