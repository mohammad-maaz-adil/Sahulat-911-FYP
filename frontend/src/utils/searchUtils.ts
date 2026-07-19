/**
 * Utility function for filtering data based on search query
 * Performs case-insensitive partial matching across specified fields
 * 
 * @param items - Array of items to filter
 * @param searchQuery - Search query string
 * @param searchFields - Array of field names or field accessor functions to search within
 * @returns Filtered array of items
 */
export function filterBySearch<T>(
  items: T[],
  searchQuery: string,
  searchFields: Array<keyof T | ((item: T) => string | undefined | null)>
): T[] {
  if (!searchQuery.trim()) return items;

  const query = searchQuery.toLowerCase();
  
  return items.filter(item => {
    return searchFields.some(field => {
      let value: string | undefined | null;
      
      if (typeof field === 'function') {
        value = field(item);
      } else {
        value = item[field] as unknown as string;
      }
      
      return value && value.toLowerCase().includes(query);
    });
  });
}
