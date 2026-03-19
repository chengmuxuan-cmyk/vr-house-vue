/**
 * 轻量资源加载器。
 * 负责把资源数组标准化，并通过事件回调返回进度。
 */
const RESOURCE_TYPES = {
  image: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
  json: ['json'],
  audio: ['mp3', 'wav', 'ogg'],
  video: ['mp4', 'webm'],
}

function getResourceType(url) {
  const match = url.match(/[^.]+$/)
  if (!match) {
    return null
  }

  const extension = match[0].toLowerCase()
  for (const [type, extensions] of Object.entries(RESOURCE_TYPES)) {
    if (extensions.includes(extension)) {
      return type
    }
  }

  return 'unknown'
}

export class Loader {
  constructor() {
    this.data = []
    this.self = {
      allType: RESOURCE_TYPES,
      getType: getResourceType,
      setData: (data = []) => {
        const formattedData = data.map((item) => {
          const isString = typeof item === 'string'
          const url = isString ? item : item.url
          return {
            url,
            type: getResourceType(url),
            callback: isString ? null : (item.callback || null),
          }
        })

        this.data = formattedData
      },
    }

    this.load = this.createLoadApi()
  }

  createLoadApi() {
    const api = {
      events: {
        start: null,
        loading: null,
        complete: null,
        error: null,
      },
      nowProgress: 0,
      allProgress: 0,
      on: (type, callback) => {
        api.events[type] = callback
      },
      off: (type) => {
        api.events[type] = null
      },
      start: (data) => {
        const resources = data || this.data
        api.nowProgress = 0
        api.allProgress = resources.length

        api.runEvent('start')

        if (resources.length === 0) {
          setTimeout(() => {
            api.runEvent('loading', {
              nowProgress: 0,
              allProgress: 0,
              percent: 100,
            })
            api.runEvent('complete')
          }, 100)
          return
        }

        resources.forEach((resource) => {
          const handler = api[`load_${resource.type}`] || api.load_image
          handler(resource)
        })
      },
      complete: (resource, response) => {
        resource.callback?.(response)
        api.nowProgress += 1
        api.runEvent('loading', {
          nowProgress: api.nowProgress,
          allProgress: api.allProgress,
          percent: Math.floor((api.nowProgress / api.allProgress) * 100),
        })

        if (api.nowProgress === api.allProgress) {
          api.runEvent('complete')
        }
      },
      fail: (resource, error) => {
        console.error(`加载失败：${resource.url}`, error)
        api.runEvent('error', { resource, error })
        api.nowProgress += 1

        if (api.nowProgress === api.allProgress) {
          api.runEvent('complete')
        }
      },
      runEvent: (type, data) => {
        api.events[type]?.(data)
      },
      request: (resource, responseType) => {
        const xhr = new XMLHttpRequest()
        xhr.open('GET', resource.url, true)
        xhr.responseType = responseType

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            api.complete(resource, xhr.response)
            return
          }
          api.fail(resource, new Error(`HTTP ${xhr.status}`))
        }

        xhr.onerror = () => {
          api.fail(resource, new Error('Network error'))
        }

        xhr.send()
      },
      load_image: (resource) => {
        const img = new Image()
        img.src = resource.url
        img.onload = (event) => api.complete(resource, event)
        img.onerror = (event) => api.fail(resource, event)
      },
      load_json: (resource) => api.request(resource, 'json'),
      load_audio: (resource) => api.request(resource, 'arraybuffer'),
      load_video: (resource) => api.request(resource, 'blob'),
    }

    return api
  }
}

export default Loader
