import { reactive } from 'vue'

export function useSensorModal() {
  const state = reactive({
    visible: false,
    point: null,
  })

  function open(point) {
    state.visible = true
    state.point = point || null
  }

  function close() {
    state.visible = false
    state.point = null
  }

  return {
    sensorModal: state,
    openSensorModal: open,
    closeSensorModal: close,
  }
}

export default useSensorModal
