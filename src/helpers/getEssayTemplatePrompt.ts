import { ESSAY_DEFAULT_SECTION_TITLES } from '@/constants/essay'
import type { EssayBrief } from '@/types/essayTypes'

export function getEssayTemplatePrompt(brief: EssayBrief, hasSelectedForm: boolean, careInForm: boolean): string {
  if (brief.kind !== 'samoksztalcenie') {
    const kind = brief.kind === 'esej' ? 'ESEJ' : 'REFERAT'
    return `${kind}. Domyślna struktura: ${ESSAY_DEFAULT_SECTION_TITLES.referat.join(', ')}. Wymagania użytkownika mają pierwszeństwo.`
  }
  const template = `PRACA SAMOKSZTAŁCENIOWA. Domyślna struktura bez studium przypadku: ${ESSAY_DEFAULT_SECTION_TITLES.samoksztalcenie.join(', ')}.`
  const role = brief.course === 'opiekun-medyczny'
    ? 'Opis i plan ogranicz do zakresu opiekuna medycznego, określ potrzeby opiekuńcze zamiast stawiać diagnozy pielęgniarskie.'
    : 'Plan opieki uporządkuj według diagnoz pielęgniarskich.'
  return `${template}
Najpierw ustal zakres pracy i rolę materiałów. Wymagania i przewodnik uczelni określają układ, zakres i sposób zapisu. Przykłady w przewodniku objaśniają format. Fakty o pacjencie pochodzą wyłącznie z jego opisu przypadku, również gdy wklejono go w wymaganiach. Baza wiedzy i materiały dydaktyczne służą do wyjaśnienia choroby i uzasadnienia proponowanej opieki. Nie traktuj zaleceń ogólnych jak zlecenia dotyczącego tego pacjenta.

W pracy obejmującej chorobę i studium przypadku napisz krótki opis choroby w osobnej sekcji, z nazwą choroby jako nagłówkiem, przed studium przypadku, chyba że wytyczne uczelni określają inny układ. Oprzyj opis choroby na przekazanych materiałach dydaktycznych i notatkach. Uzupełnij braki trafnymi fragmentami oznaczonymi BAZA WIEDZY. Własnymi słowami omów istotę choroby i czynniki ryzyka, objawy i rozpoznawanie, leczenie, powikłania oraz rolę pielęgniarki lub opiekuna w zakresie potwierdzonym w źródłach. Podawaj kryteria, progi i jednostki ze źródeł. Pomiń fragmenty niezwiązane z tematem. Studium przypadku i przewodnik pokazują zastosowanie tej wiedzy u konkretnego pacjenta. Nie uogólniaj jego danych w opisie choroby.

${hasSelectedForm ? '' : `Jeśli użytkownik w wymaganiach lub informacjach dodatkowych prosi o wypełnienie załączonego formularza, odszukaj wskazany formularz po nazwie i dodaj jego wypełnioną wersję do sections. Zachowaj sekcje, etykiety pól i kolejność z załącznika. Zwróć pola w edytowalnych tabelach. Wypełnij je wyłącznie danymi z opisu przypadku, a przy braku danych wpisz „Brak danych”. Dane identyfikujące pacjenta pozostaw puste. Jeśli wskazanego formularza nie ma w materiałach, wskaż ten brak w gaps.

`}${careInForm
  ? 'W sections umieść opis przypadku i pozostałe części opisowe. Zastosuj nazwy z wytycznych.'
  : 'Jeśli praca nie wymaga opisu przypadku ani planu opieki, pomiń je wraz z carePlans. Gdy wymagane są oba, rozdziel je na oddzielne elementy w sections. Stosuj nazwy z wytycznych. Domyślny układ to „Wprowadzenie”, „Studium przypadku” i „Diagnozy i plan opieki”. Umieść carePlans tylko w sekcji planu.'}

Napisz zwięzłą syntezę przypadku. Wybierz dane, które wyjaśniają przyjęcie, wspierają diagnozy lub pozwalają ocenić wyniki. Wywiad, ocena fizykalna, badania, leczenie i gotowość do samoopieki służą do sprawdzenia zakresu, a nie do przepisywania wszystkich pozycji. Jeśli uczelnia nie określa długości opisu, wystarczą zwykle 2–4 krótkie akapity. Nie przepisuj rekordu pacjenta. Zachowaj jednostki i dobę pomiaru, oddziel skargi od obserwacji personelu i nie dopisuj skal ani wartości. Użyj tabeli, gdy ułatwi porównanie. Nie powtarzaj w akapitach danych już pokazanych w tabeli. Pomiń inicjały, nazwiska, adresy i zbędne dane osobiste. Ustaw usedPastedCase, jeśli używasz opisu z wymagań.

Zbuduj plan od udokumentowanych problemów. ${role} Stosuj wymagany zapis PES i liczbę diagnoz. Przy diagnozie ryzyka podaj czynniki ryzyka. W tytule i diagnozie używaj wyłącznie objawów potwierdzonych u pacjenta. Dla każdej diagnozy zapisz osobny element carePlans i podaj termin oraz mierzalne kryterium celu. Ponumeruj pacjentów kolejno od 1. Gdy źródła nie uzasadniają progu klinicznego, oprzyj cel na obserwowalnej czynności lub udokumentowanym stanie wyjściowym.

Przed użyciem zalecenia sprawdź zgodność fazy choroby, miejsca opieki i populacji. Zalecenia przewlekłej tlenoterapii domowej nie uzasadniają celu saturacji podczas ostrego zaostrzenia w szpitalu. Wartości liczbowe, w tym cele saturacji, dawki, częstotliwość pomiarów i czas stosowania, podawaj tylko wtedy, gdy wynikają ze zlecenia dla tego pacjenta albo ze źródła odnoszącego się do tej samej sytuacji. Jeśli liczby brak, opisz działanie bez niej lub wskaż zależność od zlecenia. Zachowaj rozróżnienie między hospitalizacją a edukacją do samoopieki po wypisie.

Sprawdź status każdego działania i wyniku przed zwróceniem treści.
- Obserwacje i pomiary opisują stan pacjenta. Nie są dowodem wykonania działania w completedInterventions.
- Pozycje „Czynności do wykonania”, zlecenia i proponowana opieka należą do plannedInterventions. Podaj metodę, środki i częstość, jeśli mają zastosowanie i są poparte źródłem.
- Jeśli opis przypadku potwierdza wykonanie działania, np. przeprowadzoną edukację, wpisz je w completedInterventions przy każdej diagnozie, której dotyczy. W completedInterventionsEvidence skopiuj jeden ciągły fragment dokumentujący wykonanie, bez wielokropków, parafrazy i łączenia zdań z różnych miejsc. Sprawdź, czy cały cytat występuje w opisie przypadku. Podaj go także bez udokumentowanego efektu. Przy braku zapisu wykonania pozostaw oba pola puste.
- W evaluationEvidence skopiuj jeden ciągły, dosłowny fragment opisujący wynik, bez identyfikatorów. W evaluation każde twierdzenie o wyniku musi wynikać wprost z cytatu. Wzmianka o poczuciu wsparcia nie potwierdza ustąpienia bezsenności ani zmniejszenia lęku. Sama późniejsza obserwacja nie potwierdza osiągnięcia celu w wyznaczonym czasie. Przy niepełnych danych opisz tylko potwierdzony wynik i zaznacz, czego nie da się ocenić. Przy braku wyniku pozostaw oba pola puste.
Wnioski o stanie konkretnego pacjenta ogranicz do wyników potwierdzonych w evaluation i evaluationEvidence. Sprawdź zgodność opisu, zrealizowanych interwencji i oceny przed zwróceniem ready. Samo wykonanie działania nie potwierdza poprawy wiedzy, samodzielności ani samopoczucia. Gdy nie udokumentowano wyników, wskaż brak możliwości oceny i podsumuj zakres opieki bez przypisywania efektów. Jeśli opis przypadku nie zawiera faktów o pacjencie potrzebnych do wymaganego studium lub planu, zwróć no_source.`
}
