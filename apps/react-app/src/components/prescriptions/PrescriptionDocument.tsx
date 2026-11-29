import { PRESCRIPTION_FILE_TYPES } from '@medicare/shared';
import type { PrescriptionFileType } from '@medicare/shared';
import { FileWarning } from 'lucide-react';

import { usePrescriptionDocument } from '../../hooks/usePrescriptionDocument';

export interface PrescriptionDocumentProps {
  /** Id of the prescription, or null when nothing should be loaded. */
  id: string | null;
  /** The MIME type the server validated. */
  mimeType: PrescriptionFileType;
  /** The name of the file, used for the download link. */
  fileName: string;
}

/**
 * The secure preview of a prescription document.
 *
 * A photograph is shown as an image and a PDF in an embedded frame. The
 * document itself is loaded through the authenticated download route.
 */
export function PrescriptionDocument({ id, mimeType, fileName }: PrescriptionDocumentProps) {
  const { status, url, error } = usePrescriptionDocument(id);

  if (status === 'loading') {
    return (
      <div className="mc-document mc-document--loading" role="status">
        <span className="mc-skeleton mc-skeleton--visual" />
        <p>Loading the document...</p>
      </div>
    );
  }

  if (status === 'error' || !url) {
    return (
      <div className="mc-document mc-document--error" role="alert">
        <FileWarning size={24} aria-hidden="true" />
        <p>{error ?? 'The document could not be loaded.'}</p>
      </div>
    );
  }

  return (
    <div className="mc-document">
      <div className="mc-document__frame">
        {mimeType === PRESCRIPTION_FILE_TYPES.PDF ? (
          <iframe title={fileName} src={url} className="mc-document__pdf" />
        ) : (
          <img
            src={url}
            alt={'Prescription document: ' + fileName}
            className="mc-document__image"
          />
        )}
      </div>

      <a
        className="mc-link-arrow mc-document__link"
        href={url}
        download={fileName}
        target="_blank"
        rel="noreferrer"
      >
        Open the document in a new tab
      </a>
    </div>
  );
}
