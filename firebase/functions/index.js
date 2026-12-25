/**
 * Firebase Cloud Functions for ZYNTRA PUZZLES privileged admin operations.
 * Deploy via: firebase deploy --only functions
 * Requires Firebase Blaze plan for Cloud Functions.
 */
const functions = require('firebase-functions');
const admin = require('firebase-admin');

admin.initializeApp();

async function assertAdmin(context) {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign in required.');
  }
  const snap = await admin.database().ref(`admin_users/${context.auth.uid}`).once('value');
  if (!snap.exists() || snap.val().role !== 'admin') {
    throw new functions.https.HttpsError('permission-denied', 'Admin privileges required.');
  }
  return context.auth.uid;
}

exports.grantAdminCustomClaim = functions.https.onCall(async (data, context) => {
  await assertAdmin(context);
  const targetUid = data.targetUid;
  if (!targetUid || typeof targetUid !== 'string') {
    throw new functions.https.HttpsError('invalid-argument', 'Valid targetUid required.');
  }
  await admin.auth().setCustomUserClaims(targetUid, { admin: true });
  await admin.database().ref(`admin_users/${targetUid}`).set({
    role: 'admin',
    grantedBy: context.auth.uid,
    grantedAt: Date.now(),
  });
  await admin.database().ref('activity_logs').push({
    actor: context.auth.uid,
    action: 'grantAdmin',
    details: `Granted admin role to ${targetUid}`,
    timestamp: Date.now(),
  });
  return { ok: true };
});

exports.banOrUnbanPlayer = functions.https.onCall(async (data, context) => {
  await assertAdmin(context);
  const { targetUid, banned } = data;
  if (!targetUid || typeof targetUid !== 'string') {
    throw new functions.https.HttpsError('invalid-argument', 'Valid targetUid required.');
  }
  await admin.database().ref(`users/${targetUid}/banned`).set(Boolean(banned));
  await admin.auth().updateUser(targetUid, { disabled: Boolean(banned) });
  await admin.database().ref('activity_logs').push({
    actor: context.auth.uid,
    action: banned ? 'banPlayer' : 'unbanPlayer',
    details: `UID ${targetUid}`,
    timestamp: Date.now(),
  });
  return { ok: true };
});
