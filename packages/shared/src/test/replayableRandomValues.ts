/** Install a test-only replay source for the two-word values used by intHelpers. */
export const installReplayableRandomValues = (): (() => void) => {
  const crypto = globalThis.crypto;
  const original = crypto.getRandomValues.bind(crypto) as <T extends ArrayBufferView | null>(
    values: T,
  ) => T;
  const originalDescriptor = Object.getOwnPropertyDescriptor(crypto, "getRandomValues");

  const getRandomValues = <T extends ArrayBufferView | null>(values: T): T => {
    if (!(values instanceof Uint32Array) || values.length !== 2) {
      return original(values);
    }

    const random = Math.floor(Math.random() * 2 ** 53);
    values[0] = Math.floor(random / 2 ** 21);
    values[1] = (random % 2 ** 21) * 2 ** 11;
    return values;
  };

  Object.defineProperty(crypto, "getRandomValues", {
    configurable: true,
    writable: true,
    value: getRandomValues,
  });

  return () => {
    if (originalDescriptor) {
      Object.defineProperty(crypto, "getRandomValues", originalDescriptor);
    } else if (!Reflect.deleteProperty(crypto, "getRandomValues")) {
      throw new Error("Could not restore crypto.getRandomValues");
    }
  };
};
