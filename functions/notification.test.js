import assert from "node:assert/strict";
import test from "node:test";
import { MAIL_COLLECTION, queueLeadNotification } from "./notification.js";

function fakeFirestore(failure) {
  const writes = new Map();
  return {
    writes,
    collection(name) {
      assert.equal(name, "catenaxNotificationMail");
      return {
        doc(id) {
          return {
            async create(payload) {
              if (failure) throw failure;
              if (writes.has(id)) throw Object.assign(new Error("exists"), { code: 6 });
              writes.set(id, payload);
            },
          };
        },
      };
    },
  };
}

test("enqueues a Bulgarian link-only notification and accepts only one recipient", async () => {
  const store = fakeFirestore();
  assert.equal(MAIL_COLLECTION, "catenaxNotificationMail");
  assert.equal(await queueLeadNotification(store, "sample-id", "recipient@example.test"), true);
  assert.deepEqual(store.writes.get("sample-id"), {
    to: ["recipient@example.test"],
    message: {
      subject: "Ново запитване за Catena-X",
      text: "Получено е ново общо запитване за Catena-X до GATE.\n\nВижте го в защитения списък със запитвания:\n\nhttps://okouzov.github.io/catenax-readiness/submissions/",
    },
  });
  await assert.rejects(queueLeadNotification(store, "other", "x@example.test, y@example.test"));
  assert.equal(store.writes.size, 1);
});

test("queues once for concurrent deliveries, and separately for different enquiries", async () => {
  const store = fakeFirestore();
  const results = await Promise.all(
    Array.from({ length: 10 }, () => queueLeadNotification(store, "one", "recipient@example.test")),
  );
  assert.equal(results.filter(Boolean).length, 1);
  assert.equal(await queueLeadNotification(store, "two", "recipient@example.test"), true);
  assert.equal(store.writes.size, 2);
});

test("propagates transient errors so Firebase can retry", async () => {
  const error = Object.assign(new Error("unavailable"), { code: 14 });
  await assert.rejects(queueLeadNotification(fakeFirestore(error), "one", "recipient@example.test"), error);
});

test("registers a retryable creation-only trigger on the existing leads collection", async () => {
  const { notifyNewCatenaxEnquiry } = await import("./index.js");
  const { eventTrigger, region } = notifyNewCatenaxEnquiry.__endpoint;
  assert.equal(eventTrigger.eventType, "google.cloud.firestore.document.v1.created");
  assert.equal(eventTrigger.eventFilterPathPatterns.document, "leads/{leadId}");
  assert.equal(eventTrigger.retry, true);
  assert.equal(region.name, "CATENAX_NOTIFICATION_REGION");
});
