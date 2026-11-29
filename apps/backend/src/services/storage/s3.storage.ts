import { randomBytes } from 'node:crypto';
import type { Readable } from 'node:stream';

import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';

import type { PrescriptionFileType } from '@medicare/shared';

import type {
  OpenedObject,
  PrescriptionStorageAdapter,
  StoredObject,
} from './storage.adapter.js';

export interface S3StorageOptions {
  bucket: string;
  region: string;
  endpoint?: string;
  accessKeyId?: string;
  secretAccessKey?: string;
  forcePathStyle: boolean;
}

/**
 * The private object storage of the prescription documents.
 *
 * The bucket is never made public: the API holds the credentials, reads the
 * objects itself and streams them to an authorised caller. The browser
 * never sees a credential and never talks to the bucket directly.
 */
export class S3PrescriptionStorage implements PrescriptionStorageAdapter {
  readonly driver = 's3' as const;

  private readonly options: S3StorageOptions;

  private readonly client: S3Client;

  constructor(options: S3StorageOptions) {
    this.options = options;
    this.client = new S3Client({
      region: options.region,
      ...(options.endpoint ? { endpoint: options.endpoint } : {}),
      forcePathStyle: options.forcePathStyle,
      ...(options.accessKeyId && options.secretAccessKey
        ? {
            credentials: {
              accessKeyId: options.accessKeyId,
              secretAccessKey: options.secretAccessKey,
            },
          }
        : {}),
    });
  }

  /** Builds the private key of a new object. */
  private createFileKey(extension: string): string {
    const now = new Date();
    const year = String(now.getUTCFullYear());
    const month = String(now.getUTCMonth() + 1).padStart(2, '0');
    const random = randomBytes(24).toString('hex');

    return 'prescriptions/' + year + '/' + month + '/' + random + extension;
  }

  async save(input: {
    content: Buffer;
    mimeType: PrescriptionFileType;
    extension: string;
  }): Promise<StoredObject> {
    const fileKey = this.createFileKey(input.extension);

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.options.bucket,
        Key: fileKey,
        Body: input.content,
        ContentType: input.mimeType,
        ContentLength: input.content.byteLength,
        // The bucket stays private; the server side encryption is an
        // additional layer on top of it.
        ServerSideEncryption: 'AES256',
      }),
    );

    return { fileKey, size: input.content.byteLength };
  }

  async open(fileKey: string): Promise<OpenedObject> {
    const response = await this.client.send(
      new GetObjectCommand({
        Bucket: this.options.bucket,
        Key: fileKey,
      }),
    );

    const body = response.Body as Readable | undefined;

    if (!body) {
      throw new Error('The prescription document is empty.');
    }

    return { stream: body };
  }

  async remove(fileKey: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.options.bucket,
        Key: fileKey,
      }),
    );
  }
}
