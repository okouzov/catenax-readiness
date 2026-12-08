export const MAIL_COLLECTION = "catenaxNotificationMail";
const REVIEW_URL = "https://okouzov.github.io/catenax-readiness/submissions/";

export async function queueLeadNotification(firestore, leadId, recipient) {
  if (typeof leadId !== "string" || !leadId || leadId.includes("/")) {
    throw new Error("Missing or invalid enquiry ID.");
  }

  const to = recipient.trim();
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(to)) {
    throw new Error("Configure a single Catena-X notification email address.");
  }

  // A retried Firestore event cannot enqueue a second message for the same lead.
  // Never read or copy fields submitted by the site visitor.
  const mail = firestore.collection(MAIL_COLLECTION).doc(leadId);
  try {
    await mail.create({
      to: [to],
      message: {
        subject: "Ново запитване за Catena-X",
        text: [
          "Получено е ново общо запитване за Catena-X до GATE.",
          "Вижте го в защитения списък със запитвания:",
          REVIEW_URL,
        ].join("\n\n"),
      },
    });
    return true;
  } catch (error) {
    // Firestore's gRPC ALREADY_EXISTS status (6) means a prior invocation won.
    if (error?.code === 6) return false;
    throw error;
  }
}
