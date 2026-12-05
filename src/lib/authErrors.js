export function authErrorMessage(error) {
  switch (error?.code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
    case "auth/invalid-email":
      return "The email or password is incorrect. Check both and try again.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Sign in instead.";
    case "auth/weak-password":
      return "Choose a stronger password with at least 8 characters.";
    case "auth/too-many-requests":
      return "Too many attempts. Wait a few minutes and try again.";
    case "auth/network-request-failed":
      return "Network problem. Check your connection and try again.";
    case "auth/operation-not-allowed":
    case "auth/admin-restricted-operation":
      return "Email/password sign-in is not enabled. In Firebase Console, open Authentication > Sign-in method and enable Email/Password.";
    case "auth/configuration-not-found":
      return "Firebase Authentication is not set up for this project. In Firebase Console, open Authentication and click Get started, then enable Email/Password.";
    case "auth/invalid-api-key":
    case "auth/api-key-not-valid.-please-pass-a-valid-api-key.":
      return "The Firebase API key in your .env file is invalid. Copy the values again from Project settings and restart the dev server.";
    case "auth/unauthorized-domain":
      return "This website's domain is not authorized. In Firebase Console, open Authentication > Settings > Authorized domains and add it.";
    default:
      if (error?.message && !error.code) return error.message;
      console.error("Auth error:", error);
      return `Something went wrong${error?.code ? ` (${error.code})` : ""}. Try again in a moment.`;
  }
}
