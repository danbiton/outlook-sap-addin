import sapClient from '../sapClient'
import { getOpportunities } from './opportunities.service'

export interface RoleOption {
  code:  string
  label: string
}

export async function getContactPartyRoles(): Promise<RoleOption[]> {
  const { data } = await sapClient.get('/opportunity-service/contactPartyRoles')
  const items: any[] = data?.value ?? (Array.isArray(data) ? data : [])
  return items
    .filter((r: any) => r.isActive)
    .map((r: any) => ({ code: r.code, label: r.description }))
}

export interface ContactOnOpportunity {
  id:    string
  email: string
  name:  string
  role:  string
}

export async function getOpportunityContacts(oppId: string): Promise<ContactOnOpportunity[]> {
  const { data } = await sapClient.get(
    `/opportunity-service/opportunities/${oppId}`,
    { params: { '$expand': 'contacts' } }
  )

  const opp = data?.value ?? data
  console.log("opp: ", getOpportunities)
  const contacts: any[] = opp?.contacts ?? []

  console.log("contacts: ", contacts)

  return contacts.map((c: any) => ({
    id:    c.partyId            ?? '',
    email: c.email ?? '',
    name:  c.formattedName  ?? `${c.givenName ?? ''} ${c.familyName ?? ''}`.trim(),
    role:  c.role           ?? '',
  }))
}

export interface ContactPerson {
  id:         string
  displayId:  string
  familyName: string
  givenName:  string
  email:      string
  accountId:  string
}

export async function lookupContactByEmail(email: string): Promise<ContactPerson | null> {
  const { data } = await sapClient.get('/contact-person-service/contactPersons', {
    params: { '$filter': `eMail eq '${email}'` },
  })

  const items: any[] = data?.value ?? (Array.isArray(data) ? data : [])
  console.log('[contacts] lookupContactByEmail results:', items.length)
  if (!items.length) return null

  const c = items[0]
  console.log("c: ", c)
  return {
    id:         c.id         ?? '',
    displayId:  c.displayId  ?? '',
    familyName: c.familyName ?? '',
    givenName:  c.givenName  ?? '',
    email:      c.eMail      ?? email,
    accountId:  c.accountId  ?? '',
  }
}

export async function createContact(payload: {
  familyName:           string
  givenName:            string
  phoneFormattedNumber: string
  eMail:                string
  accountId:            string
}): Promise<ContactPerson> {
  const { data } = await sapClient.post('/contact-person-service/contactPersons', {
    lifeCycleStatus:                'ACTIVE',
    familyName:                     payload.familyName,
    givenName:                      payload.givenName,
    phoneFormattedNumber:           payload.phoneFormattedNumber,
    eMail:                          payload.eMail,
    accountId:                      payload.accountId,
    gender:                         '0',
    nonVerbalCommunicationLanguage: 'he',
  })

  const c = data?.value ?? data
  console.log('[contacts] createContact result:', c?.id)
  return {
    id:         c.id         ?? '',
    displayId:  c.displayId  ?? '',
    familyName: c.familyName ?? '',
    givenName:  c.givenName  ?? '',
    email:      c.eMail      ?? payload.eMail,
    accountId:  c.accountId  ?? payload.accountId,
  }
}

export async function linkContactToOpportunity(
  oppId:     string,
  contactId: string,
  role:      string
): Promise<void> {
  const getRes = await sapClient.get(`/opportunity-service/opportunities/${oppId}`)
  const etag   = getRes.headers['etag'] || getRes.headers['ETag'] || '*'
  console.log('[contacts] linkContactToOpportunity etag:', etag)

  await sapClient.post(
    `/opportunity-service/opportunities/${oppId}/contacts`,
    { partyId: contactId, role },
    { headers: { 'If-Match': etag } }
  )
}
