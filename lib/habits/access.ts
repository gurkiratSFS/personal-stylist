export function canAccessUserRow(
  rowUserId: string | null | undefined,
  userId: string,
) {
  return Boolean(rowUserId && rowUserId === userId);
}
