export function canAccessColorProfile(viewerId: string, ownerId: string) {
  return viewerId === ownerId;
}

export function canAccessColorJob(viewerId: string, ownerId: string) {
  return viewerId === ownerId;
}

export function isOwnedColorPhotoPath(userId: string, storagePath: string) {
  return storagePath.startsWith(`${userId}/`);
}
