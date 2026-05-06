import { useEffect, useState, useCallback, useMemo } from 'react'
import Header from '../../components/layout/Header'
import MasterDataSection from '../../components/settings/MasterDataSection'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { createSettingsApi } from '../../api/settings'
import { getLoadErrorMessage } from '../../api/errorMessage'

const purposeTypesApi = createSettingsApi('purpose-types')
const foodItemsApi = createSettingsApi('food-items')

const FOOD_CATEGORIES = [
  { value: 'main_dish', label: 'Main Dish' },
  { value: 'side_dish', label: 'Side Dish' },
  { value: 'juice',     label: 'Juice' },
  { value: 'snacks',    label: 'Snacks' },
]
const CATEGORY_LABELS = Object.fromEntries(FOOD_CATEGORIES.map(c => [c.value, c.label]))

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
      onAdd:        async (f)     => { await api.create(f); refresh() },
      onEdit:       async (id, f) => { await api.update(id, f); refresh() },
      onDelete:     async (id)    => { await api.remove(id); refresh() },
      onBulkUpload: async (file)  => { await api.bulk(file); refresh() },
    },
  }
}

export default function HrSettingsPage() {
  const purposes = useResource(purposeTypesApi)
  const foods = useResource(foodItemsApi)

  const foodItemsEnriched = useMemo(
    () => foods.data.map(f => ({ ...f, category_label: CATEGORY_LABELS[f.category] || f.category })),
    [foods.data]
  )

  const loading = purposes.loading || foods.loading
  const error = purposes.error || foods.error

  return (
    <>
      <Header title="HR & Admin - Master Data" />
      <div className="admin-content">
        {error && <div className="error-state">{getLoadErrorMessage(error, 'Failed to load master data.')}</div>}
        {loading ? <LoadingSpinner /> : (
          <>
            <MasterDataSection
              title="Purpose Types"
              data={purposes.data}
              columns={[{ key: 'purpose_name', label: 'Purpose Type' }]}
              fields={[{ name: 'purpose_name', placeholder: 'Enter purpose type' }]}
              color="#1565C0"
              sampleCsvUrl="/samples/sample-purpose-types.csv"
              {...purposes.handlers}
            />

            <MasterDataSection
              title="Food Items"
              data={foodItemsEnriched}
              columns={[
                { key: 'category_label', label: 'Category' },
                { key: 'item_name',      label: 'Item' },
              ]}
              fields={[
                { name: 'category',  placeholder: 'Category', type: 'select', options: FOOD_CATEGORIES },
                { name: 'item_name', placeholder: 'Item name' },
              ]}
              color="#1565C0"
              sampleCsvUrl="/samples/sample-food-items.csv"
              {...foods.handlers}
            />
          </>
        )}
      </div>
    </>
  )
}
