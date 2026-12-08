export function searchableText(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLocaleLowerCase('fr')
}

const STARTS_WITH_VOWEL = /^[aeiouyàâäéèêëîïôöûüù]/i

export function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase('fr') + text.slice(1)
}

export function withDe(phrase: string): string {
  if (phrase.startsWith('le ')) return `du ${phrase.slice(3)}`
  if (phrase.startsWith('les ')) return `des ${phrase.slice(4)}`
  return STARTS_WITH_VOWEL.test(phrase) ? `d’${phrase}` : `de ${phrase}`
}

export function withQue(phrase: string): string {
  return STARTS_WITH_VOWEL.test(phrase) ? `qu’${phrase}` : `que ${phrase}`
}
