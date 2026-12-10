export const DRAWER_SERVO_MAPPINGS = [
  {
    drawerNumber: 1,
    servoId: 'Servo M1',
    gpioPin: 'GPIO 13',
    compartmentLabel: 'Compartment A1',
    openAngle: '90°',
  },
  {
    drawerNumber: 2,
    servoId: 'Servo M2',
    gpioPin: 'GPIO 12',
    compartmentLabel: 'Compartment A2',
    openAngle: '90°',
  },
  {
    drawerNumber: 3,
    servoId: 'Servo M3',
    gpioPin: 'GPIO 14',
    compartmentLabel: 'Compartment A3',
    openAngle: '90°',
  },
  {
    drawerNumber: 4,
    servoId: 'Servo M4',
    gpioPin: 'GPIO 27',
    compartmentLabel: 'Compartment B1',
    openAngle: '90°',
  },
  {
    drawerNumber: 5,
    servoId: 'Servo M5',
    gpioPin: 'GPIO 26',
    compartmentLabel: 'Compartment B2',
    openAngle: '90°',
  },
  {
    drawerNumber: 6,
    servoId: 'Servo M6',
    gpioPin: 'GPIO 25',
    compartmentLabel: 'Compartment B3',
    openAngle: '90°',
  },
];

export const DOSAGE_OPTIONS = [
  '250 mg (1 Tablet)',
  '500 mg (1 Tablet)',
  '10 mg (1 Tablet)',
  '20 mg (1 Capsule)',
  '2 Tablets',
  '5 ml Syrup',
  '1 Capsule',
];

export const FREQUENCY_OPTIONS = [
  'Once Daily',
  'Twice Daily',
  'Three Times Daily',
  'Every 8 Hours',
  'Every 12 Hours',
  'Weekdays Only',
];

export const STATUS_META = {
  scheduled: {
    key: 'scheduled',
    label: 'Scheduled',
    description: 'Queued for automatic dispensing',
  },
  ready: {
    key: 'ready',
    label: 'Ready',
    description: 'Drawer unlocked & ready to collect',
  },
  dispensed: {
    key: 'dispensed',
    label: 'Dispensed',
    description: 'Successfully dispensed and taken',
  },
  missed: {
    key: 'missed',
    label: 'Missed',
    description: 'Scheduled window passed without collection',
  },
};

export const SAMPLE_MEDICINES = [
  {
    id: 'med-1',
    medicineName: 'Metformin HCl',
    dosage: '500 mg (1 Tablet)',
    scheduledTime: '08:00',
    frequency: 'Twice Daily',
    drawerNumber: 1,
    status: 'dispensed',
    notes: 'Take after breakfast with water',
  },
  {
    id: 'med-2',
    medicineName: 'Amlodipine',
    dosage: '10 mg (1 Tablet)',
    scheduledTime: '09:30',
    frequency: 'Once Daily',
    drawerNumber: 2,
    status: 'missed',
    notes: 'Blood pressure maintenance dose',
  },
  {
    id: 'med-3',
    medicineName: 'Vitamin D3',
    dosage: '1 Capsule',
    scheduledTime: '13:00',
    frequency: 'Once Daily',
    drawerNumber: 3,
    status: 'ready',
    notes: 'Take after lunch',
  },
  {
    id: 'med-4',
    medicineName: 'Atorvastatin',
    dosage: '20 mg (1 Capsule)',
    scheduledTime: '20:00',
    frequency: 'Once Daily',
    drawerNumber: 4,
    status: 'scheduled',
    notes: 'Take before bedtime',
  },
  {
    id: 'med-5',
    medicineName: 'Metformin HCl (Evening)',
    dosage: '500 mg (1 Tablet)',
    scheduledTime: '21:00',
    frequency: 'Twice Daily',
    drawerNumber: 5,
    status: 'scheduled',
    notes: 'Take after dinner',
  },
];

export function getServoForDrawer(drawerNumber) {
  return (
    DRAWER_SERVO_MAPPINGS.find((item) => item.drawerNumber === Number(drawerNumber)) ||
    DRAWER_SERVO_MAPPINGS[0]
  );
}

export function formatTime12h(time24) {
  if (!time24 || !time24.includes(':')) return time24 || '--:--';
  const [hourStr, minuteStr] = time24.split(':');
  const hours = Number(hourStr);
  if (Number.isNaN(hours)) return time24;
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${String(displayHour).padStart(2, '0')}:${minuteStr} ${period}`;
}
