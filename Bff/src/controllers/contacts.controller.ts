import { Request, Response } from 'express'
import { getOpportunityContacts, lookupContactByEmail, createContact, linkContactToOpportunity, getContactPartyRoles } from '../services/contacts.service'

export async function getOpportunityContactsController(req: Request, res: Response) {
  const oppId = req.params.id ?? req.params.oppId
  if (!oppId) return res.status(400).json({ error: 'oppId is required' })

  try {
    const contacts = await getOpportunityContacts(oppId)
    res.json(contacts)
  } catch (err: any) {
    const detail = err.response?.data ?? err.message
    console.log('[contacts] getOpportunityContacts error:', JSON.stringify(detail))
    res.status(500).json({ error: err.message, detail })
  }
}

export async function lookupContactByEmailController(req: Request, res: Response) {
  const email = req.query.email as string
  if (!email) return res.status(400).json({ error: 'email is required' })

  try {
    const contact = await lookupContactByEmail(email)
    res.json(contact ?? null)
  } catch (err: any) {
    const detail = err.response?.data ?? err.message
    console.log('[contacts] lookupContactByEmail error:', JSON.stringify(detail))
    res.status(500).json({ error: err.message, detail })
  }
}

export async function createContactController(req: Request, res: Response) {
  const { familyName, givenName, phoneFormattedNumber, eMail, accountId } = req.body
  console.log("create contact: ", req.body)
  if (!familyName || !givenName || !eMail || !accountId) {
    return res.status(400).json({ error: 'familyName, givenName, eMail and accountId are required' })
  }

  try {
    const contact = await createContact({ familyName, givenName, phoneFormattedNumber: phoneFormattedNumber ?? '', eMail, accountId })
    res.json(contact)
  } catch (err: any) {
    const detail = err.response?.data ?? err.message
    console.log('[contacts] createContact error:', JSON.stringify(detail))
    res.status(500).json({ error: err.message, detail })
  }
}

export async function linkContactToOpportunityController(req: Request, res: Response) {
  const oppId = req.params.id
  const { contactId, role } = req.body
  if (!oppId || !contactId || !role) {
    return res.status(400).json({ error: 'oppId, contactId and role are required' })
  }

  try {
    await linkContactToOpportunity(oppId, contactId, role)
    res.json({ success: true })
  } catch (err: any) {
    const detail = err.response?.data ?? err.message
    console.log('[contacts] linkContactToOpportunity error:', JSON.stringify(detail))
    res.status(500).json({ error: err.message, detail })
  }
}

export async function getContactPartyRolesController(_req: Request, res: Response) {
  try {
    const roles = await getContactPartyRoles()
    res.json(roles)
  } catch (err: any) {
    const detail = err.response?.data ?? err.message
    console.log('[contacts] getContactPartyRoles error:', JSON.stringify(detail))
    res.status(500).json({ error: err.message, detail })
  }
}
