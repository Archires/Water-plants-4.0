import * as XLSX from 'xlsx';
import { Teacher } from './types';
import { format, addDays } from 'date-fns';

export function parseExcelFile(file: File): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        // Parse as JSON, skipping empty rows
        const json: any[] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        
        // Assume format: Row 0 is header (STT, Họ và tên), Data starts at Row 1
        const names: string[] = [];
        for (let i = 1; i < json.length; i++) {
          const row = json[i];
          if (row && row.length >= 2 && typeof row[1] === 'string') {
            names.push(row[1].trim());
          }
        }
        resolve(names);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsBinaryString(file);
  });
}

export function deduplicateNames(names: string[]): Teacher[] {
  const firstNameCounts: Record<string, number> = {};
  
  // Count first name occurrences
  names.forEach(name => {
    const parts = name.trim().split(' ');
    const firstName = parts[parts.length - 1]; // Vietnamese first name is last word
    if (firstName) {
      firstNameCounts[firstName] = (firstNameCounts[firstName] || 0) + 1;
    }
  });

  return names.map(name => {
    const parts = name.trim().split(' ');
    const firstName = parts[parts.length - 1] || 'Unknown';
    const lastName = parts[0] || '';
    
    let displayName = firstName;
    // If duplicated, prepend the first part of the family name (Họ)
    if (firstNameCounts[firstName] > 1 && parts.length > 1) {
      displayName = `${lastName} ${firstName}`;
    }

    return {
      id: crypto.randomUUID(),
      originalName: name,
      displayName
    };
  });
}

// Generates continuous 2-day pairs from 01/06 to 31/07
export function generateMainDates(): { id: string, dateLabel: string, assignedTeacherId: string | null }[] {
  const slots: { id: string, dateLabel: string, assignedTeacherId: string | null }[] = [];
  const startDate = new Date(2024, 5, 1); // June 1st (month 5 in JS Date)
  const endDate = new Date(2024, 6, 31);   // July 31st (month 6 in JS Date)
  
  let current = startDate;
  let counter = 1;

  while (current <= endDate) {
    const d1 = current;
    const d2 = addDays(current, 1);
    
    if (d1.getMonth() <= 6) { // Ensure we stay in June/July boundary essentially
      const label1 = format(d1, 'dd/MM');
      const label2 = format(d2, 'dd/MM');
      // Even if d2 rolls into August, if d1 is July 31, the pair is 31/07 - 01/08?
      // Since it's exactly up to 31/07, if d1 is 31/07, d2 is 01/08. The prompt says "kết thúc 31/07". Let's cap at 30/07 for pairs, or let it overlap. Standard logic is letting the pair finish. Let's just create pairs.
      if (d1 <= endDate) {
        slots.push({
          id: `main-slot-${counter++}`,
          dateLabel: `${label1} - ${label2}`,
          assignedTeacherId: null
        });
      }
    }
    
    // Jump by 2 days to make continuous exclusive pairs
    current = addDays(current, 2);
  }
  
  return slots;
}

export function generateSpecialDates(): { id: string, dateLabel: string, assignedTeacherId: string | null }[] {
  // Days 14 -> 18 (e.g. 14/06 - 18/06, I will use generic strings with /06 for realism)
  const dates = ['14/06', '15/06', '16/06', '17/06', '18/06'];
  return dates.map((d, index) => ({
    id: `special-slot-${index + 1}`,
    dateLabel: d,
    assignedTeacherId: null
  }));
}
