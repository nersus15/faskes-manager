export interface FHIRCoding {
  system?: string
  code?: string
  display?: string
}

export interface CodeableConcept {
  coding?: FHIRCoding[]
}

export interface FHIRPeriod {
  start?: string
  end?: string
}

export interface Consent {
  id?: string
  status?: 'draft' | 'proposed' | 'active' | 'rejected' | 'inactive' | 'entered-in-error'
  patient?: { reference?: string }
  organization?: Array<{ reference?: string }>
  provision?: Provision
  env?: string
  createdAt?: string
  updatedAt?: string
}

export type ConsentProvisionType = 'deny' | 'permit'

export interface ProvisionItem {
  id?: string
  type: 'actor_rule' | 'action' | 'security_label' | 'purpose' | 'class' | 'code'
  code?: string
  system?: string
  display?: string
  provisionId?: string
}

export interface Provision {
  id?: string
  parentId?: string
  type?: ConsentProvisionType
  period?: FHIRPeriod
  action?: CodeableConcept[]
  purpose?: CodeableConcept[]
  class?: CodeableConcept[]
  dataPeriod?: FHIRPeriod
  provisionItems?: ProvisionItem[]
}

export interface SearchParams {
  patientId?: string
  practitionerId?: string
  status?: string
  category?: string
  env?: string
  organizationId?: string
}

export interface FHIRBundle<T> {
  entry?: T[]
  total?: number
}