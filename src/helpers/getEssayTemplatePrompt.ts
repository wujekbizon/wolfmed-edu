import { ESSAY_DEFAULT_PLAN_TITLES } from '@/constants/essay'
import type { EssayBrief, EssayDocumentSection } from '@/types/essayTypes'

export function getEssayTemplatePrompt(brief: EssayBrief, guides: EssayDocumentSection[]): string {
  if (brief.kind !== 'samoksztalcenie') {
    const kind = brief.kind === 'esej' ? 'ESEJ' : 'REFERAT'
    return `${kind}. Domyślna struktura: ${ESSAY_DEFAULT_PLAN_TITLES.referat.join(', ')}. Własny plan i wymagania użytkownika mają pierwszeństwo.`
  }
  const template = `PRACA SAMOKSZTAŁCENIOWA. Domyślna struktura bez studium przypadku: ${ESSAY_DEFAULT_PLAN_TITLES.samoksztalcenie.join(', ')}.`
  const role = brief.course === 'opiekun-medyczny'
    ? 'Opis i plan ogranicz do zakresu opiekuna medycznego, określ potrzeby opiekuńcze zamiast stawiać diagnozy pielęgniarskie.'
    : 'Plan opieki uporządkuj według diagnoz pielęgniarskich.'
  const scenarios = brief.patientGuide === 'example'
    ? guides.map((guide, index) => {
        const entries = guide.tables?.flatMap((table) => table.slice(1).filter(([, value]) => value)) ?? []
        return `Pacjent ${index + 1} (fikcyjny): ${entries.map(([field, value]) => `${field} = ${value}`).join(', ')}`
      }).join('\n')
    : ''
  const explicitCases = brief.patientCount ? `Jeśli wymagania nie określają liczby przypadków, użyj ustawionej liczby: ${brief.patientCount}.` : ''
  return `${template}
Najpierw ustal zakres pracy i rolę materiałów. Wymagania i przewodnik uczelni określają układ, zakres i sposób zapisu. Przykłady w przewodniku objaśniają format. Fakty o pacjencie pochodzą wyłącznie z jego opisu przypadku, również gdy wklejono go w wymaganiach. Baza wiedzy i materiały dydaktyczne służą do wyjaśnienia choroby i uzasadnienia proponowanej opieki. Nie traktuj zaleceń ogólnych jak zlecenia dotyczącego tego pacjenta.

Jeśli użytkownik w wymaganiach lub informacjach dodatkowych prosi o wypełnienie załączonego formularza, odszukaj wskazany formularz po nazwie i dodaj jego wypełnioną wersję do sections. Zachowaj sekcje, etykiety pól i kolejność z załącznika. Zwróć pola w edytowalnych tabelach. Wypełnij je wyłącznie danymi z opisu przypadku, a przy braku danych wpisz „Brak danych”. Dane identyfikujące pacjenta pozostaw puste. Jeśli wskazanego formularza nie ma w materiałach, wskaż ten brak w gaps.

Jeśli praca nie wymaga opisu przypadku ani planu opieki, pomiń je wraz z carePlans. Gdy wymagane są oba, rozdziel je na oddzielne elementy w sections. Stosuj nazwy z wytycznych. Domyślny układ to „Wprowadzenie”, „Studium przypadku” i „Diagnozy i plan opieki”. Umieść carePlans tylko w sekcji planu. ${explicitCases}

Napisz zwięzłą syntezę przypadku. Wybierz dane, które wyjaśniają przyjęcie, wspierają diagnozy lub pozwalają ocenić wyniki. Wywiad, ocena fizykalna, badania, leczenie i gotowość do samoopieki służą do sprawdzenia zakresu, a nie do przepisywania wszystkich pozycji. Jeśli uczelnia nie określa długości opisu, wystarczą zwykle 2–4 krótkie akapity. Nie przepisuj rekordu pacjenta. Zachowaj jednostki i dobę pomiaru, oddziel skargi od obserwacji personelu i nie dopisuj skal ani wartości. Użyj tabeli, gdy ułatwi porównanie. Nie powtarzaj w akapitach danych już pokazanych w tabeli. Pomiń inicjały, nazwiska, adresy i zbędne dane osobiste. Ustaw usedPastedCase, jeśli używasz opisu z wymagań. Wybrany profil fikcyjny stosuj tylko przy braku własnego opisu. Oznacz go jako fikcyjny i ustaw usedExampleProfiles. Wbudowany pusty przewodnik dodaje aplikacja tylko po wybraniu odpowiedniej opcji.

Zbuduj plan od udokumentowanych problemów. ${role} Stosuj wymagany zapis PES i liczbę diagnoz. Przy diagnozie ryzyka podaj czynniki ryzyka. W tytule i diagnozie używaj wyłącznie objawów potwierdzonych u pacjenta. Dla każdej diagnozy zapisz osobny element carePlans i podaj termin oraz mierzalne kryterium celu. Ponumeruj pacjentów kolejno od 1. Gdy źródła nie uzasadniają progu klinicznego, oprzyj cel na obserwowalnej czynności lub udokumentowanym stanie wyjściowym.

Przed użyciem zalecenia sprawdź zgodność fazy choroby, miejsca opieki i populacji. Zalecenia przewlekłej tlenoterapii domowej nie uzasadniają celu saturacji podczas ostrego zaostrzenia w szpitalu. Wartości liczbowe, w tym cele saturacji, dawki, częstotliwość pomiarów i czas stosowania, podawaj tylko wtedy, gdy wynikają ze zlecenia dla tego pacjenta albo ze źródła odnoszącego się do tej samej sytuacji. Jeśli liczby brak, opisz działanie bez niej lub wskaż zależność od zlecenia. Zachowaj rozróżnienie między hospitalizacją a edukacją do samoopieki po wypisie.

Sprawdź status każdego działania i wyniku przed zwróceniem treści.
- Obserwacje i pomiary opisują stan pacjenta. Nie są dowodem wykonania działania w completedInterventions.
- Pozycje „Czynności do wykonania”, zlecenia i proponowana opieka należą do plannedInterventions. Podaj metodę, środki i częstość, jeśli mają zastosowanie i są poparte źródłem.
- W completedInterventions podaj krótki dosłowny zapis, w którym udokumentowano wykonanie interwencji u tego pacjenta. Przy braku zapisu pozostaw pole puste. Uwzględnij potwierdzone działania istotne dla danej diagnozy.
- W evaluation oceń każde kryterium celu na podstawie udokumentowanego wyniku. W evaluationEvidence podaj krótki dosłowny zapis wyniku bez identyfikatorów. Sama późniejsza obserwacja nie potwierdza osiągnięcia celu w wyznaczonym czasie. Przy niepełnych danych zaznacz, co można potwierdzić. Przy braku wyniku pozostaw oba pola puste.
Wnioski opieraj na tych samych danych. Nie przypisuj poprawy działaniu bez potwierdzenia związku. Jeśli brakuje danych potrzebnych do samego opisu lub wymaganego planu, zwróć no_source.
${scenarios}`
}
