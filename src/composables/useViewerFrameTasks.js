import { onBeforeUnmount } from 'vue'

export function useViewerFrameTasks(vrViewerRef) {
  const registeredTasks = new Set()

  function registerTask(name, task) {
    if (!name || typeof task !== 'function') {
      return false
    }

    const registered = vrViewerRef.value?.registerFrameTask?.(name, task)
    if (registered) {
      registeredTasks.add(name)
    }
    return !!registered
  }

  function unregisterTask(name) {
    vrViewerRef.value?.unregisterFrameTask?.(name)
    registeredTasks.delete(name)
  }

  function clearTasks() {
    registeredTasks.forEach((name) => {
      vrViewerRef.value?.unregisterFrameTask?.(name)
    })
    registeredTasks.clear()
  }

  onBeforeUnmount(() => {
    clearTasks()
  })

  return {
    registerViewerTask: registerTask,
    unregisterViewerTask: unregisterTask,
    clearViewerTasks: clearTasks,
  }
}

export default useViewerFrameTasks
