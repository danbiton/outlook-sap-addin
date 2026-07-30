import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
})

export interface Opportunity {
  id:                  string
  displayId:           string
  name:                string
  owner:               string
  accountId:           string
  salesOrganisationId: string
}

export async function fetchOpportunities(
  search      = '',
  salesCycleId = ''
): Promise<Opportunity[]> {
  const res = await api.get<Opportunity[]>('/api/opportunities', {
    params: { search, salesCycleId },
  })
  return res.data
}

export async function saveEmail(payload: {
  emailData:    any
  oppId:        string
  oppDisplayId: string
  oppName:      string
}): Promise<{ emailId: string }> {
  const res = await api.post<{ emailId: string }>('/api/save-email', payload)
  return res.data
}

export interface ContactOnOpportunity {
  id:    string
  email: string
  name:  string
  role:  string
}

export interface ContactPerson {
  id:         string
  displayId:  string
  familyName: string
  givenName:  string
  email:      string
  accountId:  string
}

export async function getOpportunityContacts(oppId: string): Promise<ContactOnOpportunity[]> {
  const res = await api.get<ContactOnOpportunity[]>(`/api/contacts/opportunity/${oppId}`)
  return res.data
}

export async function lookupContactByEmail(email: string): Promise<ContactPerson | null> {
  const res = await api.get<ContactPerson | null>('/api/contacts/lookup', { params: { email } })
  return res.data
}

export async function createContact(payload: {
  familyName:           string
  givenName:            string
  phoneFormattedNumber: string
  eMail:                string
  accountId:            string
}): Promise<ContactPerson> {
  const res = await api.post<ContactPerson>('/api/contacts', payload)
  return res.data
}

export interface RoleOption {
  code:  string
  label: string
}

export async function fetchContactRoles(): Promise<RoleOption[]> {
  const res = await api.get<RoleOption[]>('/api/contacts/roles')
  return res.data
}

export async function linkContactToOpportunity(
  oppId:     string,
  contactId: string,
  role:      string
): Promise<void> {
  await api.patch(`/api/contacts/opportunity/${oppId}/link`, { contactId, role })
}
