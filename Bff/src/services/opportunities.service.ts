import sapClient from '../sapClient'

export interface Opportunity {
  id:                 string
  displayId:          string
  name:               string
  owner:              string
  accountId:          string
  salesOrganisationId: string
}

function oppName(o: any)      { return o.name ?? o.Name ?? o.subject ?? '(Unnamed)' }
function oppDisplayId(o: any) { return String(o.displayId ?? o.DisplayID ?? o.id ?? '') }
function oppUUID(o: any)      { return String(o.id ?? o.ObjectID ?? '') }
function oppOwner(o: any): string {
  const raw = o.OwnerName ?? o.ownerName ?? o.owner
  if (!raw) return ''
  if (typeof raw === 'object') return raw.content ?? raw.name ?? raw.displayName ?? ''
  return String(raw)
}

export async function getOpportunities(search: string, salesCycleId: string): Promise<Opportunity[]> {
  const params: Record<string, string> = {
    '$top': '500',
    '$select': 'id,displayId,name,OwnerName,ownerName,owner,salesCycleCode,accountId,salesOrganisation',
    '$orderby': 'name asc',
  }

  const filters: string[] = [
    `salesOrganisation/id ne '019ef831-812f-711d-b904-92b3fae7bbba'`,
  ]
  if (salesCycleId.trim()) {
    filters.push(`salesCycleCode eq '${salesCycleId.trim()}'`)
  }
  params['$filter'] = filters.join(' and ')
  if (search.trim()) {
    params['$search'] = search.trim()
  }

  const { data } = await sapClient.get('/opportunity-service/opportunities', { params })

  const items: any[] = data?.value ?? (Array.isArray(data) ? data : [])
  
 
  const mapped: Opportunity[] = items.map(o => ({
    id:        oppUUID(o),
    displayId: oppDisplayId(o),
    name:      oppName(o),
    owner:     oppOwner(o),
    accountId:           String(o.account?.id ?? ''),
    salesOrganisationId: String(o.salesOrganisation?.id ?? ''),
  }))


  return mapped.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
}
