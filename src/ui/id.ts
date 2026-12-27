/** crypto.randomUUID needs HTTPS. This also works on a plain HTTP classroom network. */
export const newId = (): string =>
  [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
