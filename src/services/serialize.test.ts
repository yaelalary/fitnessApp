import { describe, expect, it } from 'vitest'
import { serialize } from './serialize'

function deferred() {
  let resolve!: () => void
  let reject!: (error: Error) => void
  const promise = new Promise<void>((done, fail) => {
    resolve = done
    reject = fail
  })
  return { promise, resolve, reject }
}

describe('serialize', () => {
  it('attend la fin d’une écriture avant de lancer la suivante', async () => {
    const first = deferred()
    const started: string[] = []
    const write = serialize(async (name: string) => {
      started.push(name)
      if (name === 'a') await first.promise
    })

    const a = write('a')
    const b = write('b')
    await Promise.resolve()
    await Promise.resolve()
    expect(started).toEqual(['a'])

    first.resolve()
    await Promise.all([a, b])
    expect(started).toEqual(['a', 'b'])
  })

  it('continue après un échec et renvoie l’erreur à son appelant seulement', async () => {
    const first = deferred()
    const write = serialize(async (name: string) => {
      if (name === 'a') await first.promise
      return name
    })

    const a = write('a')
    const b = write('b')
    first.reject(new Error('409'))

    await expect(a).rejects.toThrow('409')
    await expect(b).resolves.toBe('b')
  })
})
