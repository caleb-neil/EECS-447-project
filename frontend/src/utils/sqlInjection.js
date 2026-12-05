// Flags user input that looks like a SQL injection attempt.
//
// NOTE: this is a first line of defense / user feedback only. Anyone can
// bypass frontend checks by calling the backend directly, so the backend
// must still use parameterized queries (prepared statements) for every query.

const SQL_INJECTION_PATTERNS = [
  // Comment sequences used to cut off the rest of a query
  /--/,
  /\/\*/,
  /\*\//,
  /#/,
  // Statement terminator used to chain a second query
  /;/,
  // Quote followed by a boolean operator: ' OR ...  " AND ...
  /['"`]\s*(or|and)\b/i,
  // Tautologies: OR 1=1, OR 'a'='a'
  /\b(or|and)\s+['"]?\w+['"]?\s*=\s*['"]?\w+['"]?/i,
  // Common injected statements
  /\bunion\b[\s\S]*\bselect\b/i,
  /\bselect\b[\s\S]*\bfrom\b/i,
  /\binsert\s+into\b/i,
  /\bdelete\s+from\b/i,
  /\bupdate\b[\s\S]*\bset\b/i,
  /\b(drop|alter|create|truncate)\s+(table|database|schema|view|index)\b/i,
  /\b(exec|execute)\b\s*\(?/i,
  // Time-based / blind injection functions
  /\b(sleep|benchmark|waitfor\s+delay|pg_sleep)\b/i,
];

// Returns true if the input matches any known SQL injection pattern.
export function containsSqlInjection(input) {
  if (typeof input !== "string") return false;
  return SQL_INJECTION_PATTERNS.some((pattern) => pattern.test(input));
}
