// The single list of issue types, grouped for the dropdowns.
// `value` is what gets saved in issues.type (VARCHAR(50), so adding a type needs no
// database change). `label` is what people see. The first four values are the
// originals, so older issues keep working.
export const ISSUE_CATEGORIES = [
  {
    category: 'Roads & footpaths',
    types: [
      { value: 'POTHOLE', label: 'Pothole / road damage' },
      { value: 'DAMAGED_FOOTPATH', label: 'Broken footpath' },
      { value: 'OPEN_MANHOLE', label: 'Open or broken manhole' },
      { value: 'ENCROACHMENT', label: 'Road / footpath encroachment' }
    ]
  },
  {
    category: 'Water & drainage',
    types: [
      { value: 'WATER_LEAKAGE', label: 'Water leakage / pipe burst' },
      { value: 'NO_WATER_SUPPLY', label: 'No or dirty water supply' },
      { value: 'BLOCKED_DRAIN', label: 'Blocked drain / sewage overflow' },
      { value: 'WATERLOGGING', label: 'Waterlogging' }
    ]
  },
  {
    category: 'Waste & sanitation',
    types: [
      { value: 'GARBAGE', label: 'Garbage not collected' },
      { value: 'ILLEGAL_DUMPING', label: 'Illegal dumping / debris' },
      { value: 'PUBLIC_TOILET', label: 'Dirty or broken public toilet' },
      { value: 'MOSQUITO_BREEDING', label: 'Mosquito breeding / stagnant water' }
    ]
  },
  {
    category: 'Electrical & traffic',
    types: [
      { value: 'STREET_LIGHT', label: 'Street light not working' },
      { value: 'EXPOSED_WIRES', label: 'Exposed / hanging electric wires' },
      { value: 'TRAFFIC_SIGNAL', label: 'Traffic signal not working' }
    ]
  },
  {
    category: 'Trees, parks & animals',
    types: [
      { value: 'FALLEN_TREE', label: 'Fallen or dangerous tree' },
      { value: 'PARK_MAINTENANCE', label: 'Park / playground damage' },
      { value: 'STRAY_ANIMALS', label: 'Stray animal menace' },
      { value: 'DEAD_ANIMAL', label: 'Dead animal on road' }
    ]
  },
  {
    category: 'Other',
    types: [{ value: 'OTHER', label: 'Something else (describe it)' }]
  }
];

// Flat list, built from the groups: [{ value, label }, ...]
export const ISSUE_TYPES = ISSUE_CATEGORIES.flatMap((group) => group.types);

// What to show for an issue's type. For OTHER we show what the citizen typed.
export function typeLabel(issue) {
  if (issue.type === 'OTHER') {
    return issue.custom_type || 'Other';
  }
  const found = ISSUE_TYPES.find((t) => t.value === issue.type);
  // Unknown value (e.g. added straight in the DB): make it readable anyway
  return found ? found.label : issue.type.replaceAll('_', ' ');
}
