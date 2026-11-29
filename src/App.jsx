import React, {useState, useMemo, useCallback, useEffect} from 'react'
import {Box, CircularProgress, Paper, Typography} from '@mui/material'
import {useSearchParams} from 'react-router-dom'
import Layout from './components/Layout'
import FilterBar from './components/FilterBar'
import WorkList from './components/WorkList'
import useMusicData from './hooks/useMusicData'
import {filterWorks, getAllKeys, getAllMediums} from './utils/search'
import {
  filterOptionsFor,
  filtersMatch,
  readFilters,
  sanitizeFilters,
  writeFilterParams,
  writeSearchParam,
} from './utils/catalogQuery'

function App({onToggleTheme, themeMode, clickCopyEnabled, clickCopyRules, itemsPerPage = 20}) {
  const {data, composerMap, catalogVersion, loading, error, hasCatalog} = useMusicData()
  const [searchParams, setSearchParams] = useSearchParams()
  const querySearchTerm = searchParams.get('q') || ''
  const [searchTerm, setSearchTerm] = useState(querySearchTerm)
  const [filters, setFilters] = useState(() => readFilters(searchParams))
  const [page, setPage] = useState(1)

  const updateSearchTerm = useCallback((value) => {
    setSearchTerm(value)
    setSearchParams(
      (current) => writeSearchParam(current, value),
      {replace: true},
    )
  }, [setSearchParams])

  const updateFilters = useCallback((nextFilters) => {
    setFilters(nextFilters)
    setSearchParams(
      (current) => writeFilterParams(current, nextFilters),
      {replace: true},
    )
  }, [setSearchParams])

  useEffect(() => {
    setSearchTerm(querySearchTerm)
  }, [querySearchTerm])

  useEffect(() => {
    const nextFilters = readFilters(searchParams)
    setFilters((current) => (
      filtersMatch(current, nextFilters) ? current : nextFilters
    ))
  }, [searchParams])

  const filteredData = useMemo(
    () => filterWorks(data, searchTerm, filters, composerMap),
    [data, searchTerm, filters, composerMap],
  )

  const filterOptions = useMemo(() => ({
    composers: [...new Set(Object.values(composerMap))].sort(),
    genres: [...new Set(data.filter(w => w.genre).map(w => w.genre))].sort(),
    periods: [...new Set(data.filter(w => w.period).map(w => w.period))].sort(),
    keys: getAllKeys(data),
    mediums: getAllMediums(data),
  }), [data, composerMap])

  React.useEffect(() => {
    setPage(1)
  }, [searchTerm, filters])

  React.useEffect(() => {
    setPage(1)
    if (!hasCatalog) return

    const nextFilters = sanitizeFilters(
      filters,
      filterOptionsFor(filterOptions),
    )
    if (!filtersMatch(filters, nextFilters)) {
      updateFilters(nextFilters)
    }
  }, [catalogVersion, hasCatalog])

  const total = filteredData.length
  const startIndex = (page - 1) * itemsPerPage
  const endIndex = Math.min(startIndex + itemsPerPage, total)
  const countText = total > 0 ? `${startIndex + 1}-${endIndex} of ${total} works` : `${total} works`

  return (
    <Layout searchTerm={searchTerm} onSearchChange={updateSearchTerm}>
      <Paper elevation={0} sx={{
        mt: -3,
        mb: 2,
        pt: 3,
        pb: 2,
        border: 0,
        borderRadius: 0,
        position: 'sticky',
        top: {xs: '56px', sm: '64px'},
        zIndex: 1000,
        bgcolor: 'transparent',
        backdropFilter: 'saturate(1.5) blur(14px)',
        WebkitBackdropFilter: 'saturate(1.5) blur(14px)'
      }}>
        <FilterBar
          composers={filterOptions.composers}
          genres={filterOptions.genres}
          periods={filterOptions.periods}
          keys={filterOptions.keys}
          mediums={filterOptions.mediums}
          filters={filters}
          onFilterChange={updateFilters}
          countText={countText}
        />
      </Paper>

      {loading ? (
        <Box sx={{display: 'flex', justifyContent: 'center', mt: 4}}>
          <CircularProgress/>
        </Box>
      ) : !hasCatalog ? (
        <Box sx={{textAlign: 'center', mt: 6, py: 4}}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No catalog data available
          </Typography>
          {error?.message && (
            <Typography variant="body2" color="text.secondary">
              {error.message}
            </Typography>
          )}
        </Box>
      ) : (
        <WorkList
          data={data}
          searchTerm={searchTerm}
          filters={filters}
          page={page}
          onPageChange={setPage}
          itemsPerPage={itemsPerPage}
          composerMap={composerMap}
        />
      )}
    </Layout>
  )
}

export default App
