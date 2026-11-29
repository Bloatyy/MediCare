import type { PrescriptionStatus } from '@medicare/shared';

/**
 * The event that is published whenever a prescription was reviewed.
 *
 * The payload carries no document content and no storage identifier: it is
 * only meant to tell a later notification module what happened.
 */
export interface PrescriptionStatusChangedEvent {
  /** Id of the reviewed prescription. */
  prescriptionId: string;
  /** Id of the customer the prescription belongs to. */
  userId: string;
  /** The new status of the prescription. */
  status: PrescriptionStatus;
  /** The reason of a rejection, or null for an approval. */
  rejectionReason: string | null;
  /** The moment the decision was taken. */
  reviewedAt: Date;
}

/**
 * The extension point of the notification module.
 *
 * Module 4 ships the in-memory implementation below: it records the event
 * so the flow is observable, but it never sends an e-mail or a text message.
 * A later module replaces the implementation with a real one (an e-mail
 * provider, a push service, a webhook) without changing the review route.
 */
export interface NotificationService {
  notifyPrescriptionStatusChanged(event: PrescriptionStatusChangedEvent): Promise<void>;
}

/**
 * The default notification service.
 *
 * It writes a single, deliberately minimal line to the log: the prescription
 * id, the customer id and the new status. No document content, no file name
 * and no storage path ever reach the log.
 */
export const logNotificationService: NotificationService = {
  async notifyPrescriptionStatusChanged(event: PrescriptionStatusChangedEvent): Promise<void> {
    console.log(
      '[notification] prescription ' +
        event.prescriptionId +
        ' for customer ' +
        event.userId +
        ' is now ' +
        event.status,
    );
  },
};

/** The notification service the API uses. */
export function getNotificationService(): NotificationService {
  return logNotificationService;
}
