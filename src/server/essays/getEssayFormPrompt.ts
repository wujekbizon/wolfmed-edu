import type { EssayDiagnosisRange, EssayFormTemplate } from '@/types/essayFormTypes'

export function getEssayFormPrompt(form: EssayFormTemplate, diagnoses?: EssayDiagnosisRange): string {
  const fields = form.fields.filter(({ privateField }) => !privateField)
    .map(({ id, label, context, options, multiple }) => ({ id, label, context, options, multiple }))
  const care = form.blocks.some(({ kind }) => kind === 'care')
  return `FORMULARZ WYBRANY PRZEZ UŻYTKOWNIKA: ${JSON.stringify(form.sourceLabel)}
Aplikacja odtworzy formularz w dokumencie. Zwróć formAnswers jako obiekt, w którym każdy klucz jest podanym id pola, a wartością jest odpowiedź tekstowa. Odpowiedz na każde pole. Przy braku potwierdzenia w opisie przypadku wpisz „Brak danych”. Nie podawaj danych identyfikujących ani informacji dotyczących innej osoby. Gdy pole ma options, użyj dokładnej etykiety opcji. Gdy multiple jest true, możesz rozdzielić kilka potwierdzonych opcji średnikami. Przy braku potwierdzonej opcji podaj „Brak danych”.
W formTables zwróć dla każdego id tabeli tablicę wierszy w kolejności zdarzeń. W każdym wierszu zwróć tyle komórek, ile jest nagłówków, bez dodawania nagłówka. Pustą tablicę zwróć wtedy, gdy brak udokumentowanych wierszy. Informacje w formAnswers i formTables muszą pochodzić z przypadku. Zalecenia kliniczne z bazy wiedzy służą do uzasadnienia planowanej opieki.
Pola formularza: ${JSON.stringify(fields)}
Tabele z powtarzalnymi wierszami: ${JSON.stringify(form.repeatTables)}
${diagnoses ? `Wymagana liczba diagnoz pielęgniarskich: ${diagnoses.min === diagnoses.max ? diagnoses.min : `${diagnoses.min}–${diagnoses.max}`}.` : ''}
${care ? 'Formularz zawiera kartę planu opieki. Zwróć diagnozy i plan w carePlans zgodnie z liczbą wymaganą przez szkołę. Aplikacja umieści je w karcie formularza. Nie powtarzaj ich w akapitach.' : ''}
Zachowaj wymagane części pracy w sections z wyłączeniem samego formularza. Aplikacja doda uzupełniony formularz z tytułem i układem załącznika. Nie odtwarzaj go w sections. Ogranicz narracyjną część studium do syntezy danych.`
}
