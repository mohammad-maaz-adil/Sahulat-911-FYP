/**
 * Generate initials from a full name
 * @param fullName - User's full name
 * @returns Initials (max 2 characters)
 */
export const getInitials = (fullName: string | undefined): string => {
  if (!fullName || fullName.trim() === '') return 'NA'; // Changed from '??' to 'NA' for clarity
  
  const parts = fullName.trim().split(/\s+/);
  
  if (parts.length === 1) {
    // Single name - take first 2 characters, or pad with first character if only 1 char
    const name = parts[0];
    return name.length >= 2 ? name.substring(0, 2).toUpperCase() : (name + name[0]).toUpperCase();
  }
  
  // Multiple names - take first character of first and last name
  const firstInitial = parts[0][0];
  const lastInitial = parts[parts.length - 1][0];
  
  return (firstInitial + lastInitial).toUpperCase();
};

/**
 * Generate a consistent color based on a string (for avatar background)
 * @param str - String to generate color from
 * @returns HSL color string
 */
export const getAvatarColor = (str: string | undefined): string => {
  if (!str) return 'hsl(160, 60%, 15%)'; // Default emerald-ish color
  
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  // Use emerald/teal range (140-200 degrees) with moderate saturation
  const hue = 140 + (Math.abs(hash) % 60);
  const saturation = 50 + (Math.abs(hash >> 8) % 20);
  const lightness = 25 + (Math.abs(hash >> 16) % 15);
  
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
};
