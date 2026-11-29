import React, {useMemo} from 'react'
import {
  Box,
  CircularProgress,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Typography,
} from '@mui/material'
import {useParams} from 'react-router-dom'
import Layout from '../components/Layout'
import useMusicData from '../hooks/useMusicData'
import {buildWorkDisplayTitle} from '../utils/workDisplay'
import NotFound from './NotFound'

const bodySx = {
  fontFamily: '"EB Garamond", Georgia, serif',
  lineHeight: 1.8,
}

function MetadataRow({label, values}) {
  if (!values || values.length === 0) return null

  return (
    <TableRow>
      <TableCell
        component="th"
        scope="row"
        align="left"
        sx={{
          border: 0,
          py: 0.9,
          width: {xs: '44%', sm: '46%'},
          fontWeight: 700,
          verticalAlign: 'top',
          ...bodySx,
        }}
      >
        {label}
      </TableCell>
      <TableCell
        align="left"
        sx={{
          border: 0,
          py: 0.9,
          verticalAlign: 'top',
          ...bodySx,
        }}
      >
        {values.join(', ')}
      </TableCell>
    </TableRow>
  )
}

function WorkDetail() {
  const {workId} = useParams()
  const {data, loading, error, hasCatalog} = useMusicData()
  const work = useMemo(
    () => data.find((item) => item.workId === workId),
    [data, workId],
  )

  if (loading) {
    return (
      <Layout showBackButton>
        <Box sx={{display: 'flex', justifyContent: 'center', py: 8}}>
          <CircularProgress/>
        </Box>
      </Layout>
    )
  }

  if (!hasCatalog) {
    return (
      <Layout showBackButton>
        <Box sx={{textAlign: 'center', py: 8}}>
          <Typography variant="h5" gutterBottom>
            Catalog unavailable
          </Typography>
          {error?.message && (
            <Typography variant="body2" color="text.secondary">
              {error.message}
            </Typography>
          )}
        </Box>
      </Layout>
    )
  }

  if (!work) {
    return <NotFound/>
  }

  return (
    <Layout showBackButton>
      <Box
        sx={{
          maxWidth: 860,
          mx: 'auto',
          mt: {xs: 2, md: 4},
          textAlign: 'left',
          userSelect: 'text',
        }}
      >
        <Typography
          variant="h5"
          component="h2"
          color="primary.main"
          sx={{
            fontFamily: '"Playfair Display", "EB Garamond", Georgia, serif',
            fontWeight: 700,
            mt: 3,
            mb: 1,
          }}
        >
          {work.composer}
        </Typography>

        <Typography
          variant="h4"
          component="h1"
          sx={{
            fontFamily: '"Playfair Display", "EB Garamond", Georgia, serif',
            fontWeight: 700,
            mt: 3,
            mb: 1,
            lineHeight: 1.3,
          }}
        >
          {buildWorkDisplayTitle(work)}
        </Typography>

        <Divider sx={{my: 2}}/>

        <TableContainer sx={{userSelect: 'text'}}>
          <Table
            aria-label={`${work.title} metadata`}
            sx={{maxWidth: 760, mx: 'auto', tableLayout: 'fixed'}}
          >
            <TableBody>
              <MetadataRow label="Identifiers" values={work.identifiers}/>
              <MetadataRow label="Genre" values={[work.genre]}/>
              <MetadataRow label="Period" values={[work.period]}/>
              <MetadataRow label="Key" values={work.key}/>
              <MetadataRow label="Medium" values={work.medium}/>
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Layout>
  )
}

export default WorkDetail
