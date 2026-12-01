'use client'

import { useId, useState } from 'react'
import TabNavigation from '@/components/ui/TabNavigation'
import TabPanel from '@/components/ui/TabPanel'

const tabs = [
  { id: 'nauka', label: 'Nauka' },
  { id: 'wypelnij', label: 'Wypełnij' },
] as const

export default function DiagnozaTabs({ nauka, wypelnij }: {
  nauka: React.ReactNode
  wypelnij: React.ReactNode
}) {
  const [active, setActive] = useState('nauka')
  const id = useId()
  return (
    <>
      <div className="mb-6 sm:max-w-md">
        <TabNavigation id={id} label="Tryb diagnozy" options={tabs} active={active} onChange={setActive} />
      </div>
      <TabPanel id={id} tabId="nauka" active={active === 'nauka'}>{nauka}</TabPanel>
      <TabPanel id={id} tabId="wypelnij" active={active === 'wypelnij'}>{wypelnij}</TabPanel>
    </>
  )
}
