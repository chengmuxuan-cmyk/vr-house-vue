/**
 * 通用工具函数。
 * 仅保留项目内实际使用的基础能力。
 */
import mitt from 'mitt'

/**
 * 事件总线，用于轻量组件通信。
 */
export const Bus = mitt()

/**
 * 延时工具。
 */
export const sleep = (duration) => new Promise((resolve) => {
  setTimeout(resolve, duration)
})

/**
 * 简单 toast 提示。
 */
export const toast = (message, duration = 1618) => {
  const toastEl = document.createElement('div')
  toastEl.style.position = 'fixed'
  toastEl.style.maxWidth = '80%'
  toastEl.style.color = '#fff'
  toastEl.style.fontSize = '14px'
  toastEl.style.boxSizing = 'border-box'
  toastEl.style.background = 'rgba(0, 0, 0, 0.76)'
  toastEl.style.padding = '0.8em 2.618em'
  toastEl.style.top = '40%'
  toastEl.style.left = '50%'
  toastEl.style.zIndex = '999999999'
  toastEl.style.borderRadius = '3px'
  toastEl.style.opacity = '0'
  toastEl.style.transition = 'all 0.3s'
  toastEl.innerText = message
  document.body.appendChild(toastEl)

  toastEl.style.marginLeft = `-${toastEl.offsetWidth / 2}px`
  toastEl.style.marginTop = `-${toastEl.offsetHeight / 2}px`

  setTimeout(() => {
    toastEl.style.marginLeft = `-${toastEl.offsetWidth / 2}px`
    toastEl.style.marginTop = `-${toastEl.offsetHeight}px`
    toastEl.style.opacity = '1'

    setTimeout(() => {
      toastEl.style.opacity = '0'
      toastEl.style.marginTop = `-${toastEl.offsetHeight / 2}px`

      setTimeout(() => {
        if (toastEl.parentNode) {
          toastEl.parentNode.removeChild(toastEl)
        }
      }, 300)
    }, duration)
  }, 0)
}

/**
 * 检测是否支持 WebP。
 */
export const supportsWebP = () => {
  const canvas = document.createElement('canvas')
  return !!(canvas.getContext && canvas.toDataURL('image/webp').startsWith('data:image/webp'))
}

/**
 * 格式化文件大小。
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B'

  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`
}

/**
 * 防抖。
 */
export const debounce = (func, wait = 300) => {
  let timeout

  return function debounced(...args) {
    clearTimeout(timeout)
    timeout = setTimeout(() => func.apply(this, args), wait)
  }
}

/**
 * 节流。
 */
export const throttle = (func, limit = 300) => {
  let inThrottle = false

  return function throttled(...args) {
    if (inThrottle) {
      return
    }

    func.apply(this, args)
    inThrottle = true
    setTimeout(() => {
      inThrottle = false
    }, limit)
  }
}
