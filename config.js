// Packing Pal — sync configuration. Uses the household Firebase project "bungalow-supplies" (same free Spark plan, same rules); Packing Pal data lives under its own key.
// These web-config values are NOT secret (Firebase designs them to ship inside the app); access is controlled by
// firestore.rules and the household code, which is never stored here. Empty apiKey = local mode.
window.PP_FIREBASE_CONFIG = {
  apiKey: "AIzaSyA2qGuAYQw15XbuFxR3Lz1W3QGvWR55AwM",
  authDomain: "bungalow-supplies.firebaseapp.com",
  projectId: "bungalow-supplies",
  storageBucket: "bungalow-supplies.firebasestorage.app",
  messagingSenderId: "424916048875",
  appId: "1:424916048875:web:0de52cd79b2268b4bf57ae"
};
