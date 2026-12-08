export function canAccessGroomingSession(viewerId: string, ownerId: string) {
  return viewerId === ownerId;
}

export function canAccessGroomingJob(viewerId: string, ownerId: string) {
  return viewerId === ownerId;
}

export function isOwnedGroomingPhotoPath(userId: string, storagePath: string) {
  return storagePath.startsWith(`${userId}/`);
}

export function isOwnedGroomingPreviewPath(userId: string, storagePath: string) {
  return storagePath.startsWith(`grooming-previews/${userId}/`);
}
