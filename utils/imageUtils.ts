
import type { ImagePart } from '../types';

/**
 * Converts a base64 data URL string into an object with mimeType and data.
 * @param base64String The full base64 data URL (e.g., "data:image/jpeg;base64,...").
 * @returns An object with mimeType and data, or null if the string is invalid.
 */
export const base64ToPart = (base64String: string): ImagePart | null => {
  const match = base64String.match(/^data:(.+);base64,(.+)$/);
  
  if (!match || match.length !== 3) {
    console.error("Invalid base64 string format");
    return null;
  }

  return {
    mimeType: match[1],
    data: match[2],
  };
};
