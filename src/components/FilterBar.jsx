import React, {useState} from 'react'
import {useNavigate} from 'react-router-dom'
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Divider,
  Checkbox
} from '@mui/material'

function FilterBar({
                     composers,
                     genres,
                     periods,
                     keys,
                     mediums,
                     filters,
                     onFilterChange,
                     countText = '',
                   }) {
  const navigate = useNavigate()
  const [dialogOpen, setDialogOpen] = useState(false)

  const handleChange = (field) => (event) => {
    const {value} = event.target
    onFilterChange({...filters, [field]: typeof value === 'string' ? value.split(',') : value})
  }

  const clearFilters = () => {
    onFilterChange({
      composer: [],
      genre: [],
      period: [],
      key: [],
      medium: [],
    })
  }

  const activeFilterCount =
    (filters.composer || []).length
    + (filters.genre || []).length
    + (filters.period || []).length
    + (filters.key || []).length
    + (filters.medium || []).length
  const hasFilters = activeFilterCount > 0

  return (
    <Box sx={{display: 'flex', alignItems: 'center', gap: 2}}>
      <Typography variant="h6" color="text.secondary"
                  sx={{flexShrink: 0, fontFamily: '"EB Garamond", serif', fontWeight: 500, fontSize: '1.05rem'}}>
        {countText}
      </Typography>

      <Box sx={{flex: 1}}/>

      <Button
        variant="contained"
        color="primary"
        onClick={() => setDialogOpen(true)}
        startIcon={<span className={`mdi ${hasFilters ? 'mdi-filter' : 'mdi-filter-outline'}`}/>}
        sx={{
          borderRadius: '6px',
          py: {xs: 0, sm: 0.8},
          px: {xs: 0, sm: 1.5},
          minWidth: {xs: 40, sm: 'auto'},
          width: {xs: 40, sm: 'auto'},
          height: {xs: 40, sm: 'auto'},
          fontFamily: '"EB Garamond", serif',
          fontSize: '0.95rem',
          textTransform: 'none',
          whiteSpace: 'nowrap',
          boxShadow: 'none',
          '&:hover': {boxShadow: 'none'},
          '& .MuiButton-startIcon': {mr: {xs: 0, sm: 0.5}, ml: {xs: 0, sm: -0.25}},
        }}
      >
        <Box component="span" sx={{display: {xs: 'none', sm: 'inline'}}}>
          Filter
          {hasFilters && (
            <Box
              component="span"
              sx={{
                ml: 1,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 20,
                height: 20,
                bgcolor: (t) => t.palette.primary.contrastText,
                color: 'primary.main',
                borderRadius: '50%',
                fontSize: 11,
                lineHeight: 1,
              }}
            >
              {activeFilterCount}
            </Box>
          )}
        </Box>
      </Button>

      <Button
        variant="contained"
        color="secondary"
        onClick={() => navigate('/settings')}
        startIcon={<span className="mdi mdi-cog-outline"/>}
        sx={{
          borderRadius: '6px',
          py: {xs: 0, sm: 0.8},
          px: {xs: 0, sm: 1.5},
          minWidth: {xs: 40, sm: 'auto'},
          width: {xs: 40, sm: 'auto'},
          height: {xs: 40, sm: 'auto'},
          fontFamily: '"EB Garamond", serif',
          fontSize: '0.95rem',
          textTransform: 'none',
          whiteSpace: 'nowrap',
          boxShadow: 'none',
          color: (t) => t.palette.primary.contrastText,
          '& .MuiButton-startIcon': {
            mr: {xs: 0, sm: 0.5},
            ml: {xs: 0, sm: -0.25},
            color: (t) => t.palette.primary.contrastText,
          },
          '& .MuiButton-icon': {color: (t) => t.palette.primary.contrastText},
          '&:hover': {boxShadow: 'none'},
        }}
      >
        <Box component="span" sx={{display: {xs: 'none', sm: 'inline'}}}>
          Settings
        </Box>
      </Button>
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        aria-labelledby="filter-dialog-title"
        sx={{
          backdropFilter: 'blur(8px)',
          '& .MuiBackdrop-root': {
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            backdropFilter: 'blur(8px)',
          },
        }}
        PaperProps={{
          sx: {
            width: 420,
            maxWidth: '100vw',
            maxHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            borderRadius: 2,
            overflow: 'hidden',
          },
        }}
      >
        <DialogTitle
          id="filter-dialog-title"
          sx={{
            pb: 1,
            fontFamily: '"EB Garamond", serif',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box component="span">Filter</Box>
          <Button
            onClick={clearFilters}
            disabled={!hasFilters}
            color="primary"
            startIcon={<span className="mdi mdi-restore" style={{fontSize: '1.1rem'}}/>}
            sx={{
              fontFamily: '"EB Garamond", serif',
              textTransform: 'none',
              fontSize: '0.95rem',
              py: 0.5,
            }}
          >
            Reset
          </Button>
        </DialogTitle>
        <Divider/>
        <DialogContent sx={{pt: 2, flex: 1, overflowY: 'auto'}}>
          <Box sx={{minWidth: 300}}>
            <FormControl fullWidth size="small" sx={{mb: 1.5}}>
              <InputLabel id="composer-filter-label">Composer</InputLabel>
              <Select
                labelId="composer-filter-label"
                multiple
                value={filters.composer || []}
                label="Composer"
                onChange={handleChange('composer')}
                renderValue={(selected) => selected.join(', ')}
              >
                {composers.map((c) => (
                  <MenuItem key={c} value={c}>
                    <Checkbox checked={(filters.composer || []).includes(c)}/>
                    {c}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth size="small" sx={{mb: 1.5}}>
              <InputLabel id="genre-filter-label">Genre</InputLabel>
              <Select
                labelId="genre-filter-label"
                multiple
                value={filters.genre || []}
                label="Genre"
                onChange={handleChange('genre')}
                renderValue={(selected) => selected.join(', ')}
              >
                {genres.map((g) => (
                  <MenuItem key={g} value={g}>
                    <Checkbox checked={(filters.genre || []).includes(g)}/>
                    {g}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth size="small" sx={{mb: 1.5}}>
              <InputLabel id="period-filter-label">Period</InputLabel>
              <Select
                labelId="period-filter-label"
                multiple
                value={filters.period || []}
                label="Period"
                onChange={handleChange('period')}
                renderValue={(selected) => selected.join(', ')}
              >
                {periods.map((p) => (
                  <MenuItem key={p} value={p}>
                    <Checkbox checked={(filters.period || []).includes(p)}/>
                    {p}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth size="small" sx={{mb: 1.5}}>
              <InputLabel id="key-filter-label">Key</InputLabel>
              <Select
                labelId="key-filter-label"
                multiple
                value={filters.key || []}
                label="Key"
                onChange={handleChange('key')}
                renderValue={(selected) => selected.join(', ')}
              >
                {keys.map((key) => (
                  <MenuItem key={key} value={key}>
                    <Checkbox checked={(filters.key || []).includes(key)}/>
                    {key}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth size="small">
              <InputLabel id="medium-filter-label">Medium</InputLabel>
              <Select
                labelId="medium-filter-label"
                multiple
                value={filters.medium || []}
                label="Medium"
                onChange={handleChange('medium')}
                renderValue={(selected) => selected.join(', ')}
              >
                {mediums.map((medium) => (
                  <MenuItem key={medium} value={medium}>
                    <Checkbox checked={(filters.medium || []).includes(medium)}/>
                    {medium}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <Divider/>
        <DialogActions sx={{px: 2, py: 1.5}}>
          <Button
            onClick={() => setDialogOpen(false)}
            variant="contained"
            color="primary"
            sx={{
              fontFamily: '"EB Garamond", serif',
              textTransform: 'none',
              fontSize: '0.95rem',
              borderRadius: '6px',
              boxShadow: 'none'
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default FilterBar
