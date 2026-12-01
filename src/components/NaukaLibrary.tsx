'use client'

import TabPanel from '@/components/ui/TabPanel'
import { NAUKA_LIBRARY_TABS } from '@/constants/naukaTabs'
import type { NaukaLibraryProps } from '@/types/naukaLayoutTypes'

export default function NaukaLibrary({ isPremium, active, ...sections }: NaukaLibraryProps) {
  const options = NAUKA_LIBRARY_TABS.filter(({ id }) => isPremium || id !== 'lectures')

  return (
    <div className='space-y-4'>
      {options.map(({ id }) => (
        <TabPanel key={id} id='nauka-library' tabId={id} active={active === id}>
          {sections[id]}
        </TabPanel>
      ))}
    </div>
  )
}
