import { describe, expect, it } from 'vitest'
import { createTourDemo, placeTourCard } from './tour'

const viewport = { width: 400, height: 800 }
const card = { width: 300, height: 200 }

describe('placeTourCard', () => {
  it('centre la bulle quand rien n’est mis en valeur', () => {
    expect(placeTourCard(null, card, viewport, 16)).toEqual({ top: 300, left: 50 })
  })

  it('place la bulle sous un élément situé en haut de l’écran', () => {
    expect(placeTourCard({ top: 100, left: 50, width: 300, height: 40 }, card, viewport, 16)).toEqual({ top: 156, left: 50 })
  })

  it('place la bulle au-dessus d’un élément situé en bas de l’écran', () => {
    expect(placeTourCard({ top: 700, left: 50, width: 300, height: 40 }, card, viewport, 16)).toEqual({ top: 484, left: 50 })
  })

  it('garde la bulle dans l’écran quand l’élément est contre un bord', () => {
    expect(placeTourCard({ top: 740, left: 340, width: 50, height: 50 }, card, viewport, 16)).toEqual({ top: 524, left: 84 })
  })
})

describe('createTourDemo', () => {
  it('prépare un exercice d’exemple avec la première série cochée et la dernière séance', () => {
    const demo = createTourDemo()
    expect(demo.entry.sets.map((set) => set.done)).toEqual([true, false, false])
    expect(demo.entry.sets[0].weightKg).toBe(60)
    expect(demo.previous.sets[0].weightKg).toBe(55)
    expect(demo.previous.sets.every((set) => set.done)).toBe(true)
    expect(demo.entry.restSeconds).toBe(90)
  })
})
