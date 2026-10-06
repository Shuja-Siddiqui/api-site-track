/**
 * Timezone utility functions for converting UTC timestamps to PKT (Pakistan Time)
 * PKT is UTC+5 (Asia/Karachi)
 */

/**
 * Convert UTC Date object to PKT timezone
 * PKT is UTC+5, so we add 5 hours to UTC time
 */
export function convertUTCToPKT(date: Date | null | undefined): Date | null {
  if (!date) return null;
  
  // PKT is UTC+5 (5 hours ahead of UTC)
  // Add 5 hours in milliseconds to convert UTC to PKT
  const pktOffsetMs = 5 * 60 * 60 * 1000; // 5 hours in milliseconds
  const utcTime = date.getTime();
  const pktTime = new Date(utcTime + pktOffsetMs);
  
  return pktTime;
}

/**
 * Convert UTC timestamp string to PKT Date object
 */
export function convertUTCStringToPKT(timestamp: string | null | undefined): Date | null {
  if (!timestamp) return null;
  
  // Parse the UTC timestamp
  const utcDate = new Date(timestamp);
  if (isNaN(utcDate.getTime())) {
    return null; // Invalid date
  }
  
  return convertUTCToPKT(utcDate);
}

/**
 * Convert any timestamp (Date, string, or null) to PKT Date object
 */
export function toPKT(timestamp: Date | string | null | undefined): Date | null {
  if (!timestamp) return null;
  
  if (timestamp instanceof Date) {
    return convertUTCToPKT(timestamp);
  }
  
  if (typeof timestamp === 'string') {
    return convertUTCStringToPKT(timestamp);
  }
  
  return null;
}

/**
 * Recursively convert all timestamp fields in an object to PKT
 * Handles nested objects and arrays
 */
export function convertTimestampsToPKT<T extends Record<string, any>>(obj: T): T {
  if (!obj || typeof obj !== 'object') {
    return obj;
  }

  // Handle arrays
  if (Array.isArray(obj)) {
    return obj.map((item: unknown) => convertTimestampsToPKT(item as Record<string, any>)) as unknown as T;
  }

  // List of common timestamp field names
  const timestampFields = [
    'created_at',
    'updated_at',
    'date',
    'purchase_date',
    'due_date',
    'expires_at',
    'deleted_at'
  ];

  const converted = { ...obj };

  // Convert timestamp fields
  for (const key in converted) {
    const value = converted[key];
    
    // Check if this is a timestamp field
    if (timestampFields.includes(key) && value) {
      const pkt = toPKT(value);
      (converted as Record<string, unknown>)[key] = pkt ?? undefined;
    }
    // Recursively process nested objects
    else if (value && typeof value === 'object' && typeof (value as Date).getTime !== 'function') {
      if (Array.isArray(value)) {
        (converted as Record<string, unknown>)[key] = (value as unknown[]).map((item: unknown) =>
          convertTimestampsToPKT(item as Record<string, any>)
        );
      } else {
        (converted as Record<string, unknown>)[key] = convertTimestampsToPKT(value as Record<string, any>);
      }
    }
  }

  return converted;
}

/**
 * Convert a single timestamp field value to PKT
 */
export function convertTimestampField(value: any): any {
  if (!value) return value;
  
  if (value instanceof Date) {
    return convertUTCToPKT(value);
  }
  
  if (typeof value === 'string') {
    // Try to parse as date
    const date = new Date(value);
    if (!isNaN(date.getTime())) {
      return convertUTCToPKT(date);
    }
  }
  
  return value;
}

