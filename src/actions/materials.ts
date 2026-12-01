"use server"

import { auth } from "@clerk/nextjs/server"
import { db } from "@/server/db/index"
import { userLimits, materials } from "@/server/db/schema"
import { DeleteMaterialIdSchema } from "@/server/schema"
import { fromErrorToFormState, toFormState } from "@/helpers/toFormState"
import { FormState } from "@/types/actionTypes"
import { and, eq, sql } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { UTApi } from "uploadthing/server"
import { removeMaterialChunks } from "@/server/library/sync-material"

const utapi = new UTApi()

export async function deleteMaterialAction(_formState: FormState, formData: FormData) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  try {
    const materialId = formData.get("materialId") as string

    if (!materialId) {
      return toFormState("ERROR", "Niepoprawne ID materiału")
    }

    const validationResult = DeleteMaterialIdSchema.safeParse({ materialId })

    if (!validationResult.success) {
      return toFormState("ERROR", "Brak materiału do usunięcia")
    }

    const materialToDelete = await db
      .select()
      .from(materials)
      .where(and(eq(materials.id, materialId), eq(materials.userId, userId)))
      .limit(1)
      .then(rows => rows[0])

    if (!materialToDelete) {
      return toFormState("ERROR", "Materiał nie został znaleziony")
    }

    await db.transaction(async (tx) => {
      await tx
        .delete(materials)
        .where(and(eq(materials.id, materialId), eq(materials.userId, userId)))

      await tx
        .update(userLimits)
        .set({
          storageUsed: sql`GREATEST(0, ${userLimits.storageUsed} - ${materialToDelete.size})`,
          updatedAt: new Date(),
        })
        .where(eq(userLimits.userId, userId))
    })

    await removeMaterialChunks(userId, materialId)

    try {
      await utapi.deleteFiles([materialToDelete.key])
    } catch (utError) {
      console.error("UploadThing deletion failed (non-critical):", utError)
    }

    revalidatePath("/panel/nauka")
    return toFormState("SUCCESS", "Materiał został usunięty pomyślnie")
  } catch (error) {
    return fromErrorToFormState(error)
  }
}
