import { Router } from 'express'
import { getOpportunityContactsController, lookupContactByEmailController, createContactController, linkContactToOpportunityController } from '../controllers/contacts.controller'

const router = Router()
router.get('/opportunity/:id',         getOpportunityContactsController)
router.get('/lookup',                  lookupContactByEmailController)
router.post('/',                       createContactController)
router.patch('/opportunity/:id/link',  linkContactToOpportunityController)
export default router
