'use server'

import { auth } from '@clerk/nextjs/server'
import { after } from 'next/server'
import { revalidatePath } from 'next/cache'
import { checkRateLimit } from '@/lib/rateLimit'
import { fromErrorToFormState, toFormState } from '@/helpers/toFormState'
import { getIsPremium } from '@/server/premium'
import { SaveMaterialFormSchema } from '@/server/schema'
import { saveUploadedMaterial } from '@/server/library/saveUploadedMaterial'
import { syncMaterialChunks } from '@/server/library/sync-material'
import { verifyUploadReceipt } from '@/server/library/uploadReceipt'
import type { FormState } from '@/types/actionTypes'

export async function uploadMaterialAction(_formState: FormState, formData: FormData) {
  try {
    const { userId } = await auth()
    if (!userId) throw new Error('Unauthorized')

    const input = SaveMaterialFormSchema.parse({
      category: formData.get('category'),
      receipt: formData.get('receipt') ?? '',
    })
    const file = verifyUploadReceipt(input.receipt, userId)
    if (!file) {
      return {
        ...toFormState('ERROR', ''),
        fieldErrors: { receipt: ['Potwierdzenie przesłania jest nieprawidłowe lub wygasło. Prześlij plik ponownie.'] },
      }
    }

    const rateLimit = await checkRateLimit(userId, 'material:upload')
    if (!rateLimit.success) {
      const resetMinutes = Math.ceil((rateLimit.reset - Date.now()) / 60000)
      return toFormState(
        'ERROR',
        `Zbyt wiele żądań. Spróbuj ponownie za ${resetMinutes} minut.`
      )
    }

    const isPremium = await getIsPremium()
    const saved = await saveUploadedMaterial(userId, { ...file, category: input.category }, isPremium)
    if (saved.created && isPremium) {
      after(() => syncMaterialChunks(userId, saved.id))
    }
    revalidatePath('/panel/nauka')
    return { ...toFormState('SUCCESS', 'Plik został pomyślnie wrzucony'), values: { materialId: saved.id } }
  } catch (error) {
    return fromErrorToFormState(error)
  }
}
