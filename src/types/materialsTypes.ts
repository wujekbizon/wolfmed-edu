import type { z } from 'zod'
import type { MaterialsSchema } from '@/server/schema'

export type MaterialsSchemaType = z.infer<typeof MaterialsSchema>
export type UploadedMaterialDetails = Omit<MaterialsSchemaType, 'category'>

export type MaterialsType = {
    createdAt: string;
    updatedAt: string;
    id: string;
    category: string;
    userId: string;
    title: string;
    key: string;
    url: string;
    type: string;
    size: number;
}

export type MaterialIndexStatus = 'pending' | 'indexed' | 'unindexable' | 'failed' | 'not_indexed'
export type MaterialUploadFile = { receipt: string; name: string }
export type MaterialUploadFormProps = { onSuccess: (materialId?: string) => void }
export type MaterialUploadButtonProps = { onUploaded: (file: MaterialUploadFile | null) => void }

export interface MaterialModalState {
  pdfModal: { isOpen: boolean; src: string; title?: string }
  openPdfModal: (src: string, title?: string) => void
  closePdfModal: () => void
  downloadPdf: () => void
  openFullPdf: () => void
  videoModal: { isOpen: boolean; src: string; title?: string }
  openVideoModal: (src: string, title?: string) => void
  closeVideoModal: () => void
  textModal: { isOpen: boolean; content: string; src?: string; title?: string }
  openTextModal: (src: string, title?: string) => Promise<void>
  closeTextModal: () => void
  uploadModal: { isOpen: boolean }
  openUploadModal: () => void
  closeUploadModal: () => void
}
