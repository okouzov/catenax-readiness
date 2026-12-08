import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { defineString } from "firebase-functions/params";
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { queueLeadNotification } from "./notification.js";

initializeApp();

const notificationRecipient = defineString("CATENAX_NOTIFICATION_RECIPIENT", {
  description: "One approved mailbox for the Catena-X enquiry notifications",
});
const notificationRegion = defineString("CATENAX_NOTIFICATION_REGION", {
  description: "Functions region closest to the Catena-X Firestore database",
});

export const notifyNewCatenaxEnquiry = onDocumentCreated(
  {
    document: "leads/{leadId}",
    region: notificationRegion,
    retry: true,
  },
  async (event) => {
    if (!event.data?.exists) return;
    await queueLeadNotification(
      getFirestore(),
      event.params.leadId,
      notificationRecipient.value(),
    );
  },
);
