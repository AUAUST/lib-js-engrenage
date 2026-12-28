/**
 * A promise calling `run` each time it is awaited, never before, and settling
 * as that call does.
 */
export function createRepeatedPromise<Value>(
  run: () => Promise<Value>,
): Promise<Value> {
  return {
    // eslint-disable-next-line engrenage/no-thenable -- each await must call `run`, as no settled promise can
    then: (onFulfilled, onRejected) => run().then(onFulfilled, onRejected),
    catch: (onRejected) => run().catch(onRejected),
    finally: (onFinally) => run().finally(onFinally),
    [Symbol.toStringTag]: "Promise",
  };
}
