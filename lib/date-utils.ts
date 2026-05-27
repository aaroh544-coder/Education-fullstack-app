import { Timestamp } from "firebase/firestore";

type TimestampLike = Timestamp | { seconds: number; nanoseconds: number };

/**
 * Converts a Firestore Timestamp or plain object to a Date
 */
export function toDate(timestamp: TimestampLike | undefined | null): Date {
  if (!timestamp) return new Date();
  
  if (timestamp instanceof Timestamp) {
    return timestamp.toDate();
  }
  
  // Handle plain objects from demo mode
  if ('seconds' in timestamp) {
    return new Date(timestamp.seconds * 1000);
  }
  
  return new Date();
}

/**
 * Converts a Firestore Timestamp or plain object to milliseconds
 */
export function toMillis(timestamp: TimestampLike | undefined | null): number {
  if (!timestamp) return Date.now();
  
  if (timestamp instanceof Timestamp) {
    return timestamp.toMillis();
  }
  
  // Handle plain objects from demo mode
  if ('seconds' in timestamp) {
    return timestamp.seconds * 1000;
  }
  
  return Date.now();
}

/**
 * Format a timestamp for display
 */
export function formatDate(timestamp: TimestampLike | undefined | null, options?: Intl.DateTimeFormatOptions): string {
  const date = toDate(timestamp);
  return date.toLocaleDateString('en-US', options || {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Format a timestamp as relative time
 */
export function formatRelativeTime(timestamp: TimestampLike | undefined | null): string {
  const date = toDate(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return formatDate(timestamp);
}
