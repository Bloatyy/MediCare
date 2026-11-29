import type { AuthContext } from '../middleware/requireAuth.js';
import type { PrescriptionUpload } from '../middleware/prescriptionUpload.js';

declare global {
  namespace Express {
    interface Request {
      /**
       * The authenticated caller of a protected request.
       *
       * It is set by the requireAuth middleware and is the only source of
       * truth about the identity and the role of a request.
       */
      auth?: AuthContext;
      /**
       * The parsed prescription upload of a multipart request.
       *
       * It is set by the parsePrescriptionUpload middleware and holds the
       * bytes of the document, never a path on the server.
       */
      prescriptionUpload?: PrescriptionUpload;
      /** The metadata the browser sent with the uploaded file. */
      prescriptionUploadMeta?: {
        originalFileName: string;
        declaredMimeType: string;
      };
      /** The plain form fields that came with the upload. */
      prescriptionUploadFields?: Record<string, string>;
    }
  }
}

export {};
