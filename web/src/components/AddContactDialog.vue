<template>
  <v-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)" max-width="400" persistent>
    <v-card dir="rtl">
      <v-card-title class="text-body-1 font-weight-bold pa-4 pb-2">
        הוסף איש קשר להדמנות
      </v-card-title>

      <!-- Screen: picker -->
      <template v-if="screen === 'picker'">
        <v-card-text class="pa-4 pt-2">
          <v-select
            v-model="selectedEmail"
            :items="recipients"
            item-title="displayName"
            item-value="email"
            label="בחר כתובת אימייל"
            hide-details
          >
            <template #item="{ props, item }">
              <v-list-item v-bind="props" :subtitle="item.raw.email" />
            </template>
          </v-select>
        </v-card-text>
        <v-card-actions class="pa-4 pt-0">
          <v-btn variant="text" @click="close">ביטול</v-btn>
          <v-spacer />
          <v-btn color="primary" :disabled="!selectedEmail" @click="checkEmail">המשך</v-btn>
        </v-card-actions>
      </template>

      <!-- Screen: loading -->
      <template v-else-if="screen === 'loading'">
        <v-card-text class="text-center pa-6">
          <v-progress-circular indeterminate color="primary" />
          <div class="text-caption mt-2">בודק...</div>
        </v-card-text>
      </template>

      <!-- Screen: already exists -->
      <template v-else-if="screen === 'alreadyExists'">
        <v-card-text class="pa-4">
          <v-alert type="info" density="compact">
            איש הקשר כבר משויך להדמנות זו.
          </v-alert>
        </v-card-text>
        <v-card-actions class="pa-4 pt-0">
          <v-spacer />
          <v-btn color="primary" @click="close">סגור</v-btn>
        </v-card-actions>
      </template>

      <!-- Screen: existing contact - just role selection -->
      <template v-else-if="screen === 'roleOnly'">
        <v-card-text class="pa-4 pt-2">
          <v-alert type="success" density="compact" class="mb-3">
            נמצא איש קשר קיים במערכת
          </v-alert>
          <div class="text-body-2 mb-1">
            <strong>שם:</strong> {{ foundContact?.givenName }} {{ foundContact?.familyName }}
          </div>
          <div class="text-body-2 mb-3">
            <strong>אימייל:</strong> {{ selectedEmail }}
          </div>
          <v-select
            v-model="role"
            :items="roleOptions"
            item-title="label"
            item-value="code"
            label="תפקיד *"
            hide-details
          />
        </v-card-text>
        <v-card-actions class="pa-4 pt-0">
          <v-btn variant="text" @click="close">ביטול</v-btn>
          <v-spacer />
          <v-btn color="primary" :disabled="!role || submitting" :loading="submitting" @click="submitLink">
            שייך
          </v-btn>
        </v-card-actions>
      </template>

      <!-- Screen: new contact form -->
      <template v-else-if="screen === 'newContact'">
        <v-card-text class="pa-4 pt-2">
          <v-text-field v-model="form.givenName"  label="שם פרטי *"   hide-details class="mb-2" />
          <v-text-field v-model="form.familyName" label="שם משפחה *"  hide-details class="mb-2" />
          <v-text-field :model-value="selectedEmail" label="אימייל" hide-details readonly class="mb-2" />
          <v-text-field v-model="form.phone"      label="טלפון"        hide-details class="mb-2" />
          <v-select
            v-model="role"
            :items="roleOptions"
            item-title="label"
            item-value="code"
            label="תפקיד *"
            hide-details
          />
        </v-card-text>
        <v-card-actions class="pa-4 pt-0">
          <v-btn variant="text" @click="close">ביטול</v-btn>
          <v-spacer />
          <v-btn
            color="primary"
            :disabled="!form.givenName || !form.familyName || !role || submitting"
            :loading="submitting"
            @click="submitCreate"
          >
            צור ושייך
          </v-btn>
        </v-card-actions>
      </template>

      <!-- Screen: success -->
      <template v-else-if="screen === 'success'">
        <v-card-text class="pa-4">
          <v-alert type="success" density="compact">
            איש הקשר שויך להדמנות בהצלחה!
          </v-alert>
        </v-card-text>
        <v-card-actions class="pa-4 pt-0">
          <v-spacer />
          <v-btn color="primary" @click="close">סגור</v-btn>
        </v-card-actions>
      </template>

      <!-- Screen: error -->
      <template v-else-if="screen === 'error'">
        <v-card-text class="pa-4">
          <v-alert type="error" density="compact">{{ errorMsg }}</v-alert>
        </v-card-text>
        <v-card-actions class="pa-4 pt-0">
          <v-btn variant="text" @click="screen = 'picker'">חזור</v-btn>
          <v-spacer />
          <v-btn color="primary" @click="close">סגור</v-btn>
        </v-card-actions>
      </template>

    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { getAllRecipients, type Recipient } from '../services/officeApi'
import {
  getOpportunityContacts,
  lookupContactByEmail,
  createContact,
  linkContactToOpportunity,
  type ContactPerson,
} from '../services/sapApi'

const props = defineProps<{
  modelValue: boolean
  oppId:      string
  accountId:  string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
}>()

type Screen = 'picker' | 'loading' | 'alreadyExists' | 'roleOnly' | 'newContact' | 'success' | 'error'

const screen        = ref<Screen>('picker')
const recipients    = ref<Recipient[]>([])
const selectedEmail = ref('')
const foundContact  = ref<ContactPerson | null>(null)
const role          = ref('')
const submitting    = ref(false)
const errorMsg      = ref('')
const form          = ref({ givenName: '', familyName: '', phone: '' })

const roleOptions = [
  { code: 'Z12', label: 'מחתים' },
  { code: 'Z13', label: 'מפקח' },
  { code: 'Z14', label: "עו\"ד יזם" },
  { code: 'Z15', label: 'מנהל תכנון' },
  { code: 'Z16', label: "עו\"ד משפטי" },
  { code: 'Z17', label: 'שמאי יזם' },
  { code: 'Z18', label: 'יועץ ביטוח' },
  { code: 'Z19', label: 'אדריכל' },
  { code: 'Z20', label: 'שמאי בעלים' },
  { code: 'Z21', label: "עו\"ד בעלים" },
  { code: 'Z22', label: 'יועץ מס' },
  { code: 'Z23', label: 'מנהל פרויקטים' },
]

// Reset state every time the dialog opens
watch(() => props.modelValue, (val) => {
  if (val) {
    screen.value        = 'picker'
    selectedEmail.value = ''
    foundContact.value  = null
    role.value          = ''
    errorMsg.value      = ''
    form.value          = { givenName: '', familyName: '', phone: '' }
    recipients.value    = getAllRecipients()
  }
})

async function checkEmail() {
  screen.value = 'loading'
  try {
    // Method 4: check if email already on opportunity
    const contacts = await getOpportunityContacts(props.oppId)
    const alreadyLinked = contacts.some(
      c => c.email.toLowerCase() === selectedEmail.value.toLowerCase()
    )
    if (alreadyLinked) {
      screen.value = 'alreadyExists'
      return
    }

    // Method 5: lookup contact by email in SAP
    const contact = await lookupContactByEmail(selectedEmail.value)
    if (contact) {
      foundContact.value = contact
      screen.value = 'roleOnly'
    } else {
      screen.value = 'newContact'
    }
  } catch (err: any) {
    errorMsg.value = err.response?.data?.error ?? err.message
    screen.value   = 'error'
  }
}

async function submitLink() {
  if (!foundContact.value) return
  submitting.value = true
  try {
    // Method 7: link existing contact to opportunity
    await linkContactToOpportunity(props.oppId, foundContact.value.id, role.value)
    screen.value = 'success'
  } catch (err: any) {
    errorMsg.value = err.response?.data?.error ?? err.message
    screen.value   = 'error'
  } finally {
    submitting.value = false
  }
}

async function submitCreate() {
  submitting.value = true
  try {
    // Method 6: create new contact
    const newContact = await createContact({
      givenName:            form.value.givenName,
      familyName:           form.value.familyName,
      phoneFormattedNumber: form.value.phone,
      eMail:                selectedEmail.value,
      accountId:            props.accountId,
    })

    // Method 7: link new contact to opportunity
    await linkContactToOpportunity(props.oppId, newContact.id, role.value)
    screen.value = 'success'
  } catch (err: any) {
    errorMsg.value = err.response?.data?.error ?? err.message
    screen.value   = 'error'
  } finally {
    submitting.value = false
  }
}

function close() {
  emit('update:modelValue', false)
}
</script>
