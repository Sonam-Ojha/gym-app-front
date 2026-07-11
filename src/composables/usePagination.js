import { ref, reactive } from 'vue'

export function usePagination(fetchFn, defaultParams = {}) {
  const loading = ref(false)
  const data = ref([])
  const meta = reactive({ total: 0, per_page: 20, current_page: 1 })
  const params = reactive({ ...defaultParams, per_page: 20, page: 1 })

  async function load(newParams = {}) {
    loading.value = true
    Object.assign(params, newParams)
    try {
      const res = await fetchFn(params)
      data.value = res.data.data
      if (res.data.meta) Object.assign(meta, res.data.meta)
    } finally {
      loading.value = false
    }
  }

  function goToPage(page) { load({ page }) }
  function nextPage() { if (meta.current_page * meta.per_page < meta.total) goToPage(meta.current_page + 1) }
  function prevPage() { if (meta.current_page > 1) goToPage(meta.current_page - 1) }

  const totalPages = () => Math.ceil(meta.total / meta.per_page)

  return { loading, data, meta, params, load, goToPage, nextPage, prevPage, totalPages }
}
