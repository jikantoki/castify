import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useMetaStore = defineStore('metaStore', () => {
  const title = ref('')
  function setTitle(newTitle: string) {
    title.value = newTitle
  }
  return { title, setTitle }
})
