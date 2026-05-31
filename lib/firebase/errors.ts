import { FirebaseError } from "firebase/app";

const authErrorMessages: Record<string, string> = {
  "auth/email-already-in-use": "This email is already registered.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/weak-password": "Password should be at least 6 characters.",
  "auth/user-not-found": "Invalid email or password.",
  "auth/wrong-password": "Invalid email or password.",
  "auth/invalid-credential": "Invalid email or password.",
  "auth/popup-closed-by-user": "Google sign-in was closed before it finished.",
  "auth/operation-not-allowed": "This sign-in method is not enabled in Firebase yet.",
  "auth/network-request-failed": "Network connection failed. Please try again."
};

const firestoreErrorMessages: Record<string, string> = {
  "permission-denied": "You do not have permission to access this data.",
  unavailable: "Firebase is temporarily unavailable. Please try again.",
  "not-found": "This project could not be found.",
  unauthenticated: "Please login to continue."
};

export function mapFirebaseError(error: unknown) {
  if (error instanceof FirebaseError) {
    return (
      authErrorMessages[error.code] ||
      firestoreErrorMessages[error.code] ||
      "Something went wrong while connecting to Firebase."
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}

export function missingFirebaseConfigError() {
  return new Error("Firebase is not configured. Add your public Firebase keys to .env.local.");
}
