import { ref, computed } from 'vue'

export function usePagination(defaultPageSize = 20) {
  const page = ref(1)
  const pageSize = ref(defaultPageSize)
  const total = ref(0)

  const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

  const onPageChange = (event: { page: number; rows: number }) => {
    page.value = event.page + 1
    pageSize.value = event.rows
  }

  return { page, pageSize, total, totalPages, onPageChange }
}
