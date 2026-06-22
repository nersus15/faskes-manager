import axios from 'axios'
import type { Consent, Provision, FHIRBundle, SearchParams } from '../types'

const api = axios.create({
  baseURL: '/api/consent',
  headers: { 
    'Content-Type': 'application/json'
  }
})

// Add CORS headers to all requests
api.interceptors.request.use((config) => {
  config.headers['Origin'] = 'http://localhost:5173'
  return config
})

export const searchConsents = async (params?: SearchParams): Promise<Consent[]> => {
  const response = await api.post('/search', params)
  const bundle: FHIRBundle<Consent> = response.data
  return bundle.entry || []
}

export const getConsents = async (params?: SearchParams): Promise<Consent[]> => {
  const response = await api.get('/consent', { params })
  const bundle: FHIRBundle<Consent> = response.data
  return bundle.entry || []
}

export const createConsent = async (data: Consent): Promise<Consent> => {
  const payload = {
    organization: data.organization?.map(o => o.reference?.replace('Organization/', ''))?.[0],
    env: data.env || 'dev',
    status: data.status ? [data.status] : null,
    patient: data.patient?.reference ? [data.patient.reference.replace('Patient/', '')] : null,
    provision: data.provision?.id || null
  }
  const response = await api.post('/consent', payload)
  const bundle: FHIRBundle<Consent> = response.data
  return bundle.entry?.[0] || response.data
}

export const updateConsent = async (data: Consent): Promise<Consent> => {
  const payload = {
    id: data.id,
    organization: data.organization?.map(o => o.reference?.replace('Organization/', ''))?.[0],
    env: data.env || 'dev',
    status: data.status ? [data.status] : null,
    patient: data.patient?.reference ? [data.patient.reference.replace('Patient/', '')] : null,
    provision: data.provision?.id || null
  }
  const response = await api.put('/consent', payload)
  const bundle: FHIRBundle<Consent> = response.data
  return bundle.entry?.[0] || response.data
}

export const deleteConsent = async (id: string): Promise<void> => {
  await api.delete('/consent', { data: { consent_id: id } })
}

export const getProvisions = async (): Promise<Provision[]> => {
  const response = await api.get('/provision')
  const bundle: FHIRBundle<Provision> = response.data
  return bundle.entry || []
}

export const createProvision = async (data: Provision): Promise<Provision> => {
  const payload = {
    parent_id: data.parentId || null,
    type: data.type || null,
    period_start: data.period?.start || null,
    period_end: data.period?.end || null,
    data_period_start: data.dataPeriod?.start || null,
    data_period_end: data.dataPeriod?.end || null,
    provision_items: data.provisionItems?.map(item => ({
      type: item.type,
      code: item.code || null,
      system: item.system || null,
      display: item.display || null
    })) || []
  }
  const response = await api.post('/provision', payload)
  const bundle: FHIRBundle<Provision> = response.data
  return bundle.entry?.[0] || response.data
}

export const updateProvision = async (data: Provision): Promise<Provision> => {
  const payload = {
    id: data.id,
    parent_id: data.parentId || null,
    type: data.type || null,
    period_start: data.period?.start || null,
    period_end: data.period?.end || null,
    data_period_start: data.dataPeriod?.start || null,
    data_period_end: data.dataPeriod?.end || null,
    provision_items: data.provisionItems?.map(item => ({
      type: item.type,
      code: item.code || null,
      system: item.system || null,
      display: item.display || null
    })) || []
  }
  const response = await api.put('/provision', payload)
  const bundle: FHIRBundle<Provision> = response.data
  return bundle.entry?.[0] || response.data
}

export const deleteProvision = async (id: string): Promise<void> => {
  await api.delete(`/provision/${id}`)
}

export const getHealth = async (): Promise<{ status: string }> => {
  const response = await api.get('/health')
  return response.data
}

export const getInfo = async (): Promise<Record<string, unknown>> => {
  const response = await api.get('/info')
  return response.data
}