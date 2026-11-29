import type { Readable } from 'node:stream';

import type { PrescriptionFileType } from '@medicare/shared';

/** The result of storing a prescription document. */
export interface StoredObject {
  /**
   * Opaque, server-generated identifier of the stored object.
   *
   * The value never leaves the server: it is the private handle of the
   * document and must not appear in an API response.
   */
  fileKey: string;
  /** Number of bytes that were written. */
  size: number;
}

/** A document that was opened for reading. */
export interface OpenedObject {
  /** The content of the document. */
  stream: Readable;
}

/**
 * The contract every prescription storage backend has to fulfil.
 *
 * The API only ever talks to this interface, so the local development
 * storage and the private object storage of a production deployment can be
 * exchanged without touching a single route.
 */
export interface PrescriptionStorageAdapter {
  /** Name of the driver, used in the logs and the health payload. */
  readonly driver: 'local' | 's3';

  /** Stores a document and returns its private identifier. */
  save(input: {
    content: Buffer;
    mimeType: PrescriptionFileType;
    /** Extension of the stored file, derived from the validated MIME type. */
    extension: string;
  }): Promise<StoredObject>;

  /**
   * Opens a stored document for reading.
   *
   * The MIME type and the size are not returned: they are stored with the
   * prescription record, so the response headers always describe the
   * document the customer uploaded.
   */
  open(fileKey: string): Promise<OpenedObject>;

  /** Removes a stored document. Missing documents are not an error. */
  remove(fileKey: string): Promise<void>;
}
