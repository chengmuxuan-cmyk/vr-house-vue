/**
 * 加载管理 composable。
 * 管理预加载资源的进度、错误和重试逻辑。
 */
import { reactive, ref } from 'vue'
import Loader from '@/utils/loader.js'
import resourcesConfig from '@/config/resources'

const { preloadResources } = resourcesConfig

export function useLoading() {
  const isLoading = ref(true)
  const loadingPercent = ref(0)
  const loadingMessage = ref('正在初始化...')

  const errorState = reactive({
    hasError: false,
    errorMessage: '',
    retryCount: 0,
  })

  const createLoader = () => new Loader()

  const startLoading = (resources = preloadResources, onComplete = null) => {
    isLoading.value = true
    loadingPercent.value = 0
    loadingMessage.value = '正在加载资源...'
    errorState.hasError = false

    const loader = createLoader()
    loader.self.setData(resources)

    loader.load.on('loading', (event) => {
      loadingPercent.value = event.percent
      loadingMessage.value = `加载中... ${event.percent}%`
    })

    loader.load.on('complete', () => {
      isLoading.value = false
      loadingPercent.value = 100

      setTimeout(() => {
        onComplete?.()
      }, 500)
    })

    loader.load.on('error', (error) => {
      console.error('[useLoading] loading:error', error)
      errorState.hasError = true
      errorState.errorMessage = '部分资源加载失败，请检查网络连接或刷新页面'
      errorState.retryCount += 1

      if (errorState.retryCount < 3) {
        setTimeout(() => {
          loader.load.start()
        }, 2000)
      }
    })

    loader.load.start()
    return loader
  }

  const resetLoading = () => {
    isLoading.value = false
    loadingPercent.value = 0
    loadingMessage.value = ''
    errorState.hasError = false
    errorState.errorMessage = ''
    errorState.retryCount = 0
  }

  const showError = (message) => {
    errorState.hasError = true
    errorState.errorMessage = message
  }

  const hideError = () => {
    errorState.hasError = false
    errorState.errorMessage = ''
  }

  const retry = (loadFunction) => {
    if (typeof loadFunction === 'function') {
      errorState.retryCount += 1
      loadFunction()
    }
  }

  return {
    isLoading,
    loadingPercent,
    loadingMessage,
    errorState,
    createLoader,
    startLoading,
    resetLoading,
    showError,
    hideError,
    retry,
  }
}

export default useLoading
