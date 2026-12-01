import DiagnozaStudyReader from './DiagnozaStudyReader'
import StringListOrGrouped from '@/components/diagnozy/StringListOrGrouped'
import InterwencjeTable from '@/components/diagnozy/InterwencjeTable'
import { DIAGNOZA_ETIOLOGIA_LABELS } from '@/constants/diagnozaStudy'
import type { Diagnoza } from '@/types/diagnozyTypes'

export default function DiagnozaStudyView({ diagnoza }: { diagnoza: Diagnoza }) {
  return <DiagnozaStudyReader sections={[
    {
      title: 'Definicja',
      content: (
        <p className="text-sm text-zinc-600">{diagnoza.definicja}</p>
      ),
    },

    {
      title: 'Cechy charakteryzujące',
      content: (
        <StringListOrGrouped data={diagnoza.cechyCharakteryzujace} />
      ),
    },

    {
      title: 'Czynniki etiologiczne / ryzyka',
      content: (
        <div className="space-y-4">
          {DIAGNOZA_ETIOLOGIA_LABELS.map(([key, label]) =>
            diagnoza.czynnikiEtiologiczne[key].length > 0 ? (
              <div key={key}>
                <h4 className="text-sm font-semibold text-zinc-700 mb-1.5">{label}</h4>
                <StringListOrGrouped data={diagnoza.czynnikiEtiologiczne[key]} />
              </div>
            ) : null
          )}
        </div>
      ),
    },

    {
      title: 'Kryteria rozpoznawania',
      content: (
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-semibold text-zinc-700 mb-1.5">Subiektywne</h4>
            <StringListOrGrouped data={diagnoza.kryteriaRozpoznawania.subiektywne} />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-zinc-700 mb-1.5">Obiektywne</h4>
            <StringListOrGrouped data={diagnoza.kryteriaRozpoznawania.obiektywne} />
          </div>
        </div>
      ),
    },

    {
      title: 'Opis przypadku',
      content: (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-zinc-700">
          {diagnoza.opisPrzypadku}
        </div>
      ),
    },

    {
      title: 'Diagnoza pielęgniarska',
      content: (
        <p className="text-sm text-zinc-700 font-medium bg-rose-50 border border-rose-200 rounded-xl p-4">
          {diagnoza.diagnozaPielegniarska}
        </p>
      ),
    },

    {
      title: 'Cele opieki',
      content: (
        <StringListOrGrouped data={diagnoza.celeOpieki} />
      ),
    },

    {
      title: 'Interwencje pielęgniarskie',
      content: (
        <InterwencjeTable interwencje={diagnoza.interwencje} />
      ),
    },

    {
      title: 'Oczekiwane wyniki opieki',
      content: (
        <p className="text-sm text-zinc-600">{diagnoza.oczekiwaneWyniki}</p>
      ),
    },
  ]} />
}
