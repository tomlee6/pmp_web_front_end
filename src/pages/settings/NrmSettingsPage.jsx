import { useEffect, useState, useCallback, useMemo } from 'react'
import Header from '../../components/layout/Header'
import MasterDataSection from '../../components/settings/MasterDataSection'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { createSettingsApi } from '../../api/settings'
import { getLoadErrorMessage } from '../../api/errorMessage'

const itemsApi = createSettingsApi('nrm-items')
const categoriesApi = createSettingsApi('nrm-categories')
const departmentsApi = createSettingsApi('departments')

function useResource(api) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(() => {
    setLoading(true)
    return api.list()
      .then(res => setData(res.data?.data ?? []))
      .catch(err => setError(err))
      .finally(() => setLoading(false))
  }, [api])

  useEffect(() => { refresh() }, [refresh])

  return {
    data,
    loading,
    error,
    handlers: {
      onAdd: async (f) => { await api.create(f); refresh() },
      onEdit: async (id, f) => { await api.update(id, f); refresh() },
      onDelete: async (id) => { await api.remove(id); refresh() },
      onBulkUpload: async (file) => { await api.bulk(file); refresh() },
    },
  }
}

export default function NrmSettingsPage() {
  const items = useResource(itemsApi)
  const categories = useResource(categoriesApi)
  const departments = useResource(departmentsApi)

  const categoryOptions = useMemo(
    () => categories.data.map(c => ({ value: c.id.toString(), label: c.category_name })),
    [categories.data]
  )

  // Enrich items with category_name for display
  const itemsWithCategory = useMemo(() => {
    const map = new Map(categories.data.map(c => [c.id, c.category_name]))
    return items.data.map(it => ({
      ...it,
      category_name: map.get(Number(it.category_id)) || '-',
    }))
  }, [items.data, categories.data])

  const loading = items.loading || categories.loading || departments.loading
  const error = items.error || categories.error || departments.error

  return (
    <>
      <Header title="NRM Store - Master Data" />
      <div className="admin-content">
        {error && <div className="error-state">{getLoadErrorMessage(error, 'Failed to load master data.')}</div>}
        {loading ? <LoadingSpinner /> : (
          <>
            <MasterDataSection
              title="NRM Item Catalog"
              data={itemsWithCategory}
              columns={[
                { key: 'item_name', label: 'Item Name' },
                { key: 'sku_code', label: 'SKU' },
                { key: 'category_name', label: 'Category' },
              ]}
              fields={[
                { name: 'item_name', placeholder: 'Item Name' },
                { name: 'sku_code', placeholder: 'SKU Code' },
                { name: 'category_id', placeholder: 'Select Category', type: 'select', options: categoryOptions },
              ]}
              color="#2E7D32"
              sampleCsvUrl="/samples/sample-nrm-items.csv"
              {...items.handlers}
            />

            <MasterDataSection
              title="Departments"
              data={departments.data}
              columns={[{ key: 'department_name', label: 'Department' }]}
              fields={[{ name: 'department_name', placeholder: 'Department Name' }]}
              color="#2E7D32"
              sampleCsvUrl="/samples/sample-departments.csv"
              {...departments.handlers}
            />

            <MasterDataSection
              title="Item Categories"
              data={categories.data}
              columns={[{ key: 'category_name', label: 'Category' }]}
              fields={[{ name: 'category_name', placeholder: 'Category Name' }]}
              color="#2E7D32"
              sampleCsvUrl="/samples/sample-categories.csv"
              {...categories.handlers}
            />
          </>
        )}
      </div>
    </>
  )
}
