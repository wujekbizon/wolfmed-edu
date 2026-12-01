import type { EssayDiagnosisRange, EssayFormTemplate } from '@/types/essayFormTypes'

export function getEssayFormPrompt(form: EssayFormTemplate, diagnoses?: EssayDiagnosisRange): string {
  const fields = form.fields.filter(({ privateField }) => !privateField)
    .map(({ id, label, context, options, multiple }) => ({ id, label, context, options, multiple }))
  const care = form.blocks.some(({ kind }) => kind === 'care')
  return `FORMULARZ WYBRANY PRZEZ UŻYTKOWNIKA: ${JSON.stringify(form.sourceLabel)}
Aplikacja odtworzy formularz w dokumencie. Zwróć formAnswers jako obiekt, w którym każdy klucz jest podanym id pola, a wartością jest odpowiedź tekstowa. Dla każdego id sprawdź cały opis przypadku, w tym wywiad, tabele i kwestionariusz. Przenieś dane również do powtarzających się pól, jeśli dotyczą tej samej osoby i sytuacji. Wpisz „Brak danych” tylko przy braku informacji albo pasującej opcji. Nie podawaj danych identyfikujących ani informacji dotyczących innej osoby.
Gdy pole ma options, użyj dokładnej etykiety opcji. Gdy multiple jest true, rozdziel potwierdzone opcje średnikami. Zapisz udokumentowany brak objawu lub nałogu wprost w polu tekstowym albo wybierz odpowiadającą mu opcję. Jeśli pole nie ma takiej opcji, zapisz ustalenie w powiązanym polu „Uwagi”, a przy jego braku uwzględnij je w syntezie, gdy jest istotne.
W formTables zwróć dla każdego id tabeli tablicę wierszy w kolejności zdarzeń. W każdym wierszu zwróć tyle komórek, ile jest nagłówków, bez dodawania nagłówka. Pustą tablicę zwróć wtedy, gdy brak udokumentowanych wierszy. Informacje w formAnswers i formTables muszą pochodzić z przypadku. Zalecenia kliniczne z bazy wiedzy służą do uzasadnienia planowanej opieki.
W tabeli obserwacji z kolumną „Data” przepisz wszystkie udokumentowane daty i odpowiadające im odczyty glikemii, jeśli są w karcie monitorowania. Zachowaj dokładne wartości, jednostkę i kolejność pór pomiaru ze źródła. W „Ocena stanu pacjenta” umieść odczyty z danego wiersza. Nie zastępuj ich opisem trendu, edukacji, leczenia ani przygotowania do wypisu. W „Uwagi” wpisz pusty tekst, jeśli opis przypadku nie przypisuje konkretnej uwagi do tej daty.
Pola formularza: ${JSON.stringify(fields)}
Tabele z powtarzalnymi wierszami: ${JSON.stringify(form.repeatTables)}
${diagnoses ? `Wymagana liczba diagnoz pielęgniarskich: ${diagnoses.min === diagnoses.max ? diagnoses.min : `${diagnoses.min}–${diagnoses.max}`}.` : ''}
${care ? 'Wypełnij carePlans na najwyższym poziomie JSON, obok sections i formAnswers. W odpowiedzi ready carePlans musi zawierać co najmniej jedną kompletną diagnozę oraz spełniać wymaganą liczbę diagnoz. Jeśli opis przypadku nie dostarcza danych o pacjencie potrzebnych do planu, zwróć no_source, konkretne gaps i carePlans: []. Aplikacja zbuduje kartę planu opieki z carePlans. Pomiń całą sekcję planu opieki w sections, w tym jej nagłówki i tabele.' : ''}
Zachowaj wymagane części pracy w sections z wyłączeniem samego formularza. Aplikacja doda uzupełniony formularz z tytułem i układem załącznika. Nie odtwarzaj go w sections. Ogranicz narracyjną część studium do syntezy danych.`
}
