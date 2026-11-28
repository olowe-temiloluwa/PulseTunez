import { ref } from 'vue'

const alertState = ref({
  isOpen: false,
  type: 'success',
  title: '',
  message: '',
  buttonText: 'OK'
})

export function useAlert() {
  const showAlert = ({ type = 'success', title = '', message = '', buttonText = 'OK' } = {}) => {
    alertState.value = {
      isOpen: true,
      type,
      title,
      message,
      buttonText
    }
  }

  const closeAlert = () => {
    alertState.value.isOpen = false
  }

  const showSuccess = (title, message, buttonText = 'OK') => {
    showAlert({ type: 'success', title, message, buttonText })
  }

  const showError = (title, message, buttonText = 'OK') => {
    showAlert({ type: 'error', title, message, buttonText })
  }

  const showWarning = (title, message, buttonText = 'OK') => {
    showAlert({ type: 'warning', title, message, buttonText })
  }

  const showInfo = (title, message, buttonText = 'OK') => {
    showAlert({ type: 'info', title, message, buttonText })
  }

  return {
    alertState,
    showAlert,
    closeAlert,
    showSuccess,
    showError,
    showWarning,
    showInfo
  }
}
