import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import type { UploadedFileData } from 'uploadthing/types'
import { auth } from "@clerk/nextjs/server";
import { authorizeMaterialUpload } from '@/server/authorizeMaterialUpload'
import { MATERIAL_PDF_LIMIT, MATERIAL_TXT_LIMIT } from '@/constants/materialPreparation'
import { signUploadReceipt } from '@/server/library/uploadReceipt'

const f = createUploadthing();

const materialUploadComplete = async ({ metadata, file }: {
  metadata: { userId: string }
  file: UploadedFileData
}) => ({
  receipt: signUploadReceipt(metadata.userId, {
    key: file.key,
    url: file.ufsUrl,
    title: file.name,
    type: file.type,
    size: file.size,
  }),
})

export const ourFileRouter = {
  materialUploader: f({
    "pdf": { maxFileSize: MATERIAL_PDF_LIMIT, maxFileCount: 1 },
    "text/plain": { maxFileSize: MATERIAL_TXT_LIMIT, maxFileCount: 1 },
    "video/mp4": { maxFileSize: "8MB", maxFileCount: 1 },
    "application/json": { maxFileSize: "1MB", maxFileCount: 1 },
  }, { awaitServerData: true })
    .middleware(authorizeMaterialUpload)
    .onUploadError(({ error, fileKey }) => {
      console.error("Upload error:", fileKey, error);
    })
    .onUploadComplete(materialUploadComplete),
  lectureAudio: f({ "audio/mpeg": { maxFileSize: "32MB", maxFileCount: 1 } })
    .middleware(async ({ req }) => {
      const { userId } = await auth();
      if (!userId) throw new UploadThingError("Unauthorized");
      return { userId };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return { url: file.ufsUrl, key: file.key };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
