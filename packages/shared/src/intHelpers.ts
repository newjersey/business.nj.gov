const secureRandomBelow = (range: number): number => {
  if (!Number.isSafeInteger(range) || range <= 0) {
    throw new RangeError("Random range must be a positive safe integer");
  }

  const sampleSpace = 2 ** 53;
  const sampleLimit = sampleSpace - (sampleSpace % range);
  const values = new Uint32Array(2);
  let sample: number;
  do {
    globalThis.crypto.getRandomValues(values);
    sample = values[0] * 2 ** 21 + (values[1] >>> 11);
  } while (sample >= sampleLimit);
  return sample % range;
};

export const randomInt = (length = 8): number => {
  const min = 10 ** (length - 1);
  return min + secureRandomBelow(10 ** length - min - 1);
};

export const randomIntFromInterval = (min: string, max: string): number => {
  return Number(min) + secureRandomBelow(Number(max) - Number(min) + 1);
};

export const convertSignedByteArrayToUnsigned = (signedByteArray: number[]): number[] =>
  signedByteArray.map((signedByte) => {
    if (signedByte < -128 || signedByte > 127) {
      throw new Error(`"Invalid signedByte ${signedByte}, expected -128 <= signedByte <= 127"`);
    }
    return signedByte & 0xff;
  });
