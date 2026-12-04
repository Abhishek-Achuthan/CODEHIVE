export class MalformedResponseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MalformedResponseError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export function unwrapData<T = unknown>(response: unknown): T {
  if (response === null || response === undefined || typeof response !== 'object') {
    throw new MalformedResponseError('Response is not a valid object');
  }
  const envelope = response as Record<string, unknown>;
  if (envelope.success !== true) {
    throw new MalformedResponseError(
      `Response envelope is not a success response (success !== true)`,
    );
  }
  if (!('data' in envelope)) {
    throw new MalformedResponseError(
      'Response envelope is missing the "data" field',
    );
  }
  return envelope.data as T;
}

export function unwrapPaginated<T = unknown>(response: unknown): {
  items: T[];
  totalItems: number;
  totalPages: number;
} {
  if (response === null || response === undefined || typeof response !== 'object') {
    throw new MalformedResponseError('Response is not a valid object');
  }
  const envelope = response as Record<string, unknown>;
  if (Array.isArray(envelope.items)) {
    return {
      items: envelope.items as T[],
      totalItems: typeof envelope.totalItems === 'number' ? envelope.totalItems : 0,
      totalPages: typeof envelope.totalPages === 'number' ? envelope.totalPages : 0,
    };
  }
  if (envelope.success === true && 'data' in envelope && typeof envelope.data === 'object' && envelope.data !== null) {
    const data = envelope.data as Record<string, unknown>;
    if (!Array.isArray(data.items)) {
      throw new MalformedResponseError(
        'Paginated response "data.items" is not an array',
      );
    }
    return {
      items: data.items as T[],
      totalItems: typeof data.totalItems === 'number' ? data.totalItems : 0,
      totalPages: typeof data.totalPages === 'number' ? data.totalPages : 0,
    };
  }
  throw new MalformedResponseError(
    'Paginated response does not contain root-level "items" (legacy) or "data.items" (envelope)',
  );
}

export function unwrapMessage(response: unknown): string {
  if (response === null || response === undefined || typeof response !== 'object') {
    throw new MalformedResponseError('Response is not a valid object');
  }
  const envelope = response as Record<string, unknown>;
  if (envelope.success !== true) {
    throw new MalformedResponseError(
      'Response envelope is not a success response (success !== true)',
    );
  }
  if (typeof envelope.message !== 'string') {
    throw new MalformedResponseError(
      'Response envelope is missing the "message" field',
    );
  }
  return envelope.message;
}
