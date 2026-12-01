'use client'

import { FileText } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { WRITTEN_WORKS_URL } from '@/constants/essay'
import { useConfirmModalStore } from '@/store/useConfirmModalStore'
import BaseModal from './modal/BaseModal'
import ModalHeader from './modal/ModalHeader'
import ModalBody from './modal/ModalBody'
import styles from './WrittenWorkModal.module.css'

export default function WrittenWorkModal({ title, children }: { title: string; children: React.ReactNode }) {
  const router = useRouter()
  const close = () => {
    if (!useConfirmModalStore.getState().isOpen) router.replace(WRITTEN_WORKS_URL, { scroll: false })
  }

  return (
    <BaseModal onClose={close} size="2xl" fullScreenMobile className={styles.dialog}>
      <ModalHeader title={title} icon={<FileText className="size-4 text-zinc-400" />} onClose={close} />
      <ModalBody className={`${styles.body} overflow-x-hidden px-3! py-3! scrollbar-webkit sm:px-5! sm:py-4!`}>
        {children}
      </ModalBody>
    </BaseModal>
  )
}
