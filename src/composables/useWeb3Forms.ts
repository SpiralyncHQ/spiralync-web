import { ref } from 'vue'

export function useWeb3Forms(apiKeyEnvName: string = 'VITE_WEB3FORMS_ACCESS_KEY') {
  const sending = ref(false)
  const success = ref(false)
  const error = ref<string | null>(null)

  const accessKey = import.meta.env[apiKeyEnvName] || ''

  async function sendForm(data: Record<string, any>) {
    sending.value = true
    success.value = false
    error.value = null

    try {
      if (!accessKey) {
        throw new Error(`Web3Forms Access Key (${apiKeyEnvName}) is not configured in environment variables`)
      }

      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          access_key: accessKey,
          ...data
        })
      })

      const result = await response.json()
      if (!result.success) {
        throw new Error(result.message || 'Failed to send email via Web3Forms')
      }

      success.value = true
    } catch (err: any) {
      error.value = err.message || 'Failed to send form via Web3Forms'
      throw err
    } finally {
      sending.value = false
    }
  }

  return {
    sending,
    success,
    error,
    sendForm
  }
}
