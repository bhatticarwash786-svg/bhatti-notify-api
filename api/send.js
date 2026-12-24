import admin from "firebase-admin";

if (!admin.apps.length) {
  const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const secret = req.headers["x-admin-secret"];
  if (!secret || secret !== process.env.ADMIN_SECRET) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { token, topic, title, body } = req.body || {};
  if (!title || !body || (!token && !topic)) {
    return res.status(400).json({ error: "Missing fields" });
  }

  const message = {
    notification: { title, body },
    ...(token ? { token } : { topic }),
  };

  const id = await admin.messaging().send(message);
  return res.status(200).json({ ok: true, id });
}
