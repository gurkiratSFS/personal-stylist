export function canAccessConversation(viewerId: string, ownerId: string) {
  return viewerId === ownerId;
}

export function canAccessMessage(viewerId: string, ownerId: string) {
  return viewerId === ownerId;
}

export function canAccessFeedback(viewerId: string, ownerId: string) {
  return viewerId === ownerId;
}

export function isOwnedChatAttachmentPath(userId: string, storagePath: string) {
  return storagePath.startsWith(`${userId}/`);
}
