// Learning levels, from primary school to professional training. Stored as ids in teacher_profiles.levels.
export const LEVELS = [
  { id: 'PRIMARY', label: 'Primary school', hint: 'Class 1–6' },
  { id: 'SECONDARY', label: 'Secondary school', hint: 'Form 1–5 · GCE O-Level' },
  { id: 'HIGH_SCHOOL', label: 'High school / A-Level', hint: 'Lower & Upper Sixth' },
  { id: 'UNIVERSITY', label: 'University / College', hint: 'Undergraduate' },
  { id: 'POSTGRAD', label: 'Postgraduate', hint: 'Masters & PhD' },
  { id: 'PROFESSIONAL', label: 'Adults & professionals', hint: 'Skills, careers, languages' },
];
export const levelLabel = (id) => LEVELS.find((l) => l.id === id)?.label || id;
