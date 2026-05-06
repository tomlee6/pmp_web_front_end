import { useEffect, useState, useCallback, useMemo } from 'react'
import Header from '../../components/layout/Header'
import MasterDataSection from '../../components/settings/MasterDataSection'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { createSettingsApi } from '../../api/settings'
import { getLoadErrorMessage } from '../../api/errorMessage'

const linesApi = createSettingsApi('production-lines')
const machinesApi = createSettingsApi('machines')
const problemsApi = createSettingsApi('problem-types')
const shiftsApi = createSettingsApi('shifts')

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

export default function MntSettingsPage() {
  const lines = useResource(linesApi)
  const machines = useResource(machinesApi)
  const problems = useResource(problemsApi)
  const shifts = useResource(shiftsApi)

  const lineOptions = useMemo(
    () => lines.data.map(l => ({ value: l.id.toString(), label: l.line_name })),
    [lines.data]
  )

  // Enrich machines with line_name
  const machinesWithLine = useMemo(() => {
    const map = new Map(lines.data.map(l => [l.id, l.line_name]))
    return machines.data.map(m => ({
      ...m,
      line_name: map.get(Number(m.production_line_id)) || '-',
    }))
  }, [machines.data, lines.data])

  const loading = lines.loading || machines.loading || problems.loading || shifts.loading
  const error = lines.error || machines.error || problems.error || shifts.error

  return (
    <>
      <Header title="Maintenance - Master Data" />
      <div className="admin-content">
        {error && <div className="error-state">{getLoadErrorMessage(error, 'Failed to load master data.')}</div>}
        {loading ? <LoadingSpinner /> : (
          <>
            <MasterDataSection
              title="Production Lines"
              data={lines.data}
              columns={[{ key: 'line_name', label: 'Production Line' }]}
              fields={[{ name: 'line_name', placeholder: 'Production Line Name' }]}
              color="#E65100"
              sampleCsvUrl="/samples/sample-production-lines.csv"
              {...lines.handlers}
            />

            <MasterDataSection
              title="Machines"
              data={machinesWithLine}
              columns={[
                { key: 'machine_name', label: 'Machine Name' },
                { key: 'line_name', label: 'Production Line' },
              ]}
              fields={[
                { name: 'production_line_id', placeholder: 'Select Production Line', type: 'select', options: lineOptions },
                { name: 'machine_name', placeholder: 'Machine Name' },
              ]}
              color="#E65100"
              sampleCsvUrl="/samples/sample-machines.csv"
              {...machines.handlers}
            />

            <MasterDataSection
              title="Problem Types"
              data={problems.data}
              columns={[{ key: 'problem_name', label: 'Problem Type' }]}
              fields={[{ name: 'problem_name', placeholder: 'Problem Type Name' }]}
              color="#E65100"
              sampleCsvUrl="/samples/sample-problem-types.csv"
              {...problems.handlers}
            />

            <MasterDataSection
              title="Shifts"
              data={shifts.data}
              columns={[
                { key: 'shift_name', label: 'Shift Name' },
                { key: 'start_time', label: 'Start Time' },
                { key: 'end_time', label: 'End Time' },
              ]}
              fields={[
                { name: 'shift_name', placeholder: 'Shift Name' },
                { name: 'start_time', placeholder: 'Start (HH:MM:SS)' },
                { name: 'end_time', placeholder: 'End (HH:MM:SS)' },
              ]}
              color="#E65100"
              sampleCsvUrl="/samples/sample-shifts.csv"
              {...shifts.handlers}
            />
          </>
        )}
      </div>
    </>
  )
}
