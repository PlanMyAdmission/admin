export function getUserDisplayName(userInfo) {
  if (!userInfo) return null;
  return (
    userInfo.name ??
    (userInfo.firstName
      ? `${userInfo.firstName} ${userInfo.lastName ?? ""}`.trim()
      : null) ??
    userInfo.displayName ??
    userInfo.email ??
    null
  );
}

export function normalizeScoreOutOfHundred(score) {
  if (score == null) return null;
  const value = Number(score);
  if (Number.isNaN(value)) return null;
  return Math.round(value);
}

export const CLIENT_EVENT_LABELS = {
  client_disclaimer_accepted: "User accepted disclaimer",
  client_disclaimer_rejected: "User rejected disclaimer",
  client_mic_permission_granted: "User granted microphone permission",
  client_mic_permission_denied: "User denied microphone permission",
  client_client_environment_reported: "Client environment metadata reported",
};
