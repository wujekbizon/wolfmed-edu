import type { Metadata } from 'next'

export const SITE_ORIGIN = 'https://wolfmed-edukacja.pl'
export const SITE_NAME = 'Wolfmed Edukacja'
export const SITE_DESCRIPTION = 'Edukacja medyczna, testy opiekuna medycznego i kursy'
export const SITE_OPEN_GRAPH = {
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  siteName: SITE_NAME,
  locale: 'pl_PL',
  type: 'website',
} as const
export const NO_INDEX = { index: false, follow: false }

export const PUBLIC_PAGE_COPY: Partial<Record<string, Pick<Metadata, 'title' | 'description' | 'openGraph'>>> = {
  '/': {
    title: `Innowacyjna platforma do nauki medycznej z AI | ${SITE_NAME}`,
    description: 'Ucz się medycyny online z asystentem AI, interaktywnymi testami i procedurami krok po kroku. Wybierz kurs dopasowany do swojego kierunku.',
    openGraph: {
      title: 'Nauka medyczna z AI, w Twoim tempie',
      description: 'Wyjaśniaj trudne zagadnienia z asystentem AI, ćwicz procedury i sprawdzaj swoją wiedzę przed egzaminem.',
    },
  },
  '/kierunki': {
    title: `Kursy medyczne online | ${SITE_NAME}`,
  },
  '/kierunki/opiekun-medyczny': {
    title: 'Opiekun medyczny – testy i procedury MED.14 | Wolfmed',
    description: 'Przygotuj się do państwowego egzaminu MED.14. Rozwiązuj testy egzaminacyjne i ćwicz procedury krok po kroku przed częścią praktyczną.',
    openGraph: {
      title: 'Przygotuj się do egzaminu państwowego MED.14',
      description: 'Sprawdź swoją wiedzę w testach i przećwicz procedury, które przydadzą Ci się na egzaminie praktycznym.',
    },
  },
  '/kierunki/pielegniarstwo': {
    title: `Pielęgniarstwo – 3 lata nauki z AI | ${SITE_NAME}`,
    description: 'Ucz się z materiałów obejmujących cały trzyletni program studiów pielęgniarskich. Korzystaj z asystenta AI, mapy programu i testów.',
    openGraph: {
      title: 'Całe trzy lata pielęgniarstwa z pomocą AI',
      description: 'Przechodź przez materiał semestr po semestrze, wyjaśniaj trudne zagadnienia z asystentem AI i sprawdzaj swoją wiedzę.',
    },
  },
  '/kierunki/angielski-medyczny': {
    title: 'Angielski medyczny A2 – kurs online',
  },
}

export const PANEL_COPY = {
  title: `Centrum Nauki i Pracownia AI | ${SITE_NAME}`,
  intro: 'Ucz się z fiszkami, notatkami i testami. W planie Premium korzystaj z Pracowni AI, aby wyjaśniać trudne zagadnienia i tworzyć materiały do nauki.',
}
