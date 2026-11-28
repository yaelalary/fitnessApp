export function serialize<Args extends unknown[], Result>(task: (...args: Args) => Promise<Result>): (...args: Args) => Promise<Result> {
  let queue: Promise<unknown> = Promise.resolve()
  return (...args) => {
    const run = queue.then(
      () => task(...args),
      () => task(...args),
    )
    queue = run.catch(() => undefined)
    return run
  }
}
