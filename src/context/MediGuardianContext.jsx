import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  DRAWER_SERVO_MAPPINGS,
  SAMPLE_MEDICINES,
  getServoForDrawer,
} from '../data/dummyData';
import {
  getNotificationPermission,
  playReminderChime,
  requestBrowserNotificationPermission,
  sendBrowserNotification,
  unlockAudio,
} from '../utils/reminderAlert';

const STORAGE_KEY_MEDICINES = 'mediguardian_medicines_v1';
const STORAGE_KEY_USER = 'mediguardian_session_v1';
const STORAGE_KEY_SOUND = 'mediguardian_sound_v1';

const MediGuardianContext = createContext(null);

function loadInitialMedicines() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_MEDICINES);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fall back to sample medicines if storage is unavailable
  }
  return SAMPLE_MEDICINES;
}

function loadInitialUser() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_USER);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function loadInitialSound() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_SOUND);
    if (saved !== null) {
      return saved === 'true';
    }
  } catch {
    // Ignore storage errors
  }
  return true;
}

function getLocalDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getLocalHHMM(date) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function MediGuardianProvider({ children }) {
  const [medicines, setMedicines] = useState(loadInitialMedicines);
  const [currentUser, setCurrentUser] = useState(loadInitialUser);
  const [currentTime, setCurrentTime] = useState(() => new Date());
  const [soundEnabled, setSoundEnabled] = useState(loadInitialSound);
  const [notificationPermission, setNotificationPermission] = useState(
    getNotificationPermission
  );
  const [reminderQueue, setReminderQueue] = useState([]);
  const [snoozedItems, setSnoozedItems] = useState([]);

  const triggeredKeysRef = useRef(new Set());
  const medicinesRef = useRef(medicines);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    medicinesRef.current = medicines;
  }, [medicines]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
    try {
      localStorage.setItem(STORAGE_KEY_SOUND, String(soundEnabled));
    } catch {
      // Ignore storage write errors
    }
  }, [soundEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_MEDICINES, JSON.stringify(medicines));
    } catch {
      // Ignore storage write errors
    }
  }, [medicines]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(STORAGE_KEY_USER);
      }
    } catch {
      // Ignore storage write errors
    }
  }, [currentUser]);

  // Unlock Web Audio cleanly on first user interaction
  useEffect(() => {
    const handleFirstGesture = () => {
      unlockAudio();
    };
    window.addEventListener('pointerdown', handleFirstGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
    };
  }, []);

  const fireAlertForMedicine = useCallback((medicine, isSnoozeWake = false) => {
    setReminderQueue((prev) => {
      if (prev.some((item) => item.id === medicine.id)) {
        return prev;
      }
      return [
        ...prev,
        {
          id: medicine.id,
          medicine,
          triggeredAt: new Date().toISOString(),
          isSnoozeWake,
        },
      ];
    });

    if (soundEnabledRef.current) {
      playReminderChime();
    }
    sendBrowserNotification(medicine);
  }, []);

  // Live 1-second clock & scheduled medicine checker
  useEffect(() => {
    const checkSchedules = () => {
      const now = new Date();
      setCurrentTime(now);

      const dateKey = getLocalDateKey(now);
      const currentHHMM = getLocalHHMM(now);
      const dueMedicines = [];

      medicinesRef.current.forEach((med) => {
        if (med.status !== 'scheduled') return;
        if (med.scheduledTime !== currentHHMM) return;

        const triggerKey = `${med.id}_${dateKey}_${med.scheduledTime}`;
        if (triggeredKeysRef.current.has(triggerKey)) return;

        triggeredKeysRef.current.add(triggerKey);
        dueMedicines.push(med);
      });

      if (dueMedicines.length > 0) {
        const dueIds = new Set(dueMedicines.map((m) => m.id));
        setMedicines((prev) =>
          prev.map((med) =>
            dueIds.has(med.id) && med.status === 'scheduled'
              ? { ...med, status: 'ready' }
              : med
          )
        );
        dueMedicines.forEach((med) => {
          fireAlertForMedicine({ ...med, status: 'ready' });
        });
      }

      // Wake up any snoozed reminders whose snooze timer elapsed
      const nowMs = now.getTime();
      setSnoozedItems((prev) => {
        if (prev.length === 0) return prev;
        const stillWaiting = [];
        prev.forEach((item) => {
          if (item.wakeAt <= nowMs) {
            const latestMed = medicinesRef.current.find(
              (m) => m.id === item.medicineId
            );
            if (latestMed && latestMed.status !== 'dispensed') {
              fireAlertForMedicine(latestMed, true);
            }
          } else {
            stillWaiting.push(item);
          }
        });
        return stillWaiting;
      });
    };

    checkSchedules();
    const intervalId = setInterval(checkSchedules, 1000);
    return () => clearInterval(intervalId);
  }, [fireAlertForMedicine]);

  const sortedMedicines = useMemo(() => {
    return [...medicines].sort((a, b) =>
      a.scheduledTime.localeCompare(b.scheduledTime)
    );
  }, [medicines]);

  const addMedicine = (medicineInput) => {
    const newEntry = {
      id: `med-${Date.now()}`,
      medicineName: medicineInput.medicineName.trim(),
      dosage: medicineInput.dosage.trim(),
      scheduledTime: medicineInput.scheduledTime,
      frequency: medicineInput.frequency,
      drawerNumber: Number(medicineInput.drawerNumber),
      status: medicineInput.status || 'scheduled',
      notes: medicineInput.notes ? medicineInput.notes.trim() : '',
    };
    setMedicines((prev) => [...prev, newEntry]);
    return newEntry;
  };

  const updateMedicine = (id, updates) => {
    setMedicines((prev) =>
      prev.map((med) =>
        med.id === id
          ? {
              ...med,
              ...updates,
              medicineName:
                updates.medicineName !== undefined
                  ? updates.medicineName.trim()
                  : med.medicineName,
              dosage:
                updates.dosage !== undefined ? updates.dosage.trim() : med.dosage,
              drawerNumber:
                updates.drawerNumber !== undefined
                  ? Number(updates.drawerNumber)
                  : med.drawerNumber,
              notes:
                updates.notes !== undefined ? updates.notes.trim() : med.notes,
            }
          : med
      )
    );
  };

  const deleteMedicine = (id) => {
    setMedicines((prev) => prev.filter((med) => med.id !== id));
    setReminderQueue((prev) => prev.filter((item) => item.id !== id));
  };

  const updateMedicineStatus = (id, status) => {
    setMedicines((prev) =>
      prev.map((med) => (med.id === id ? { ...med, status } : med))
    );
    if (status === 'dispensed') {
      setReminderQueue((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const simulateDrawerDispense = (drawerNumber) => {
    const targetDrawer = Number(drawerNumber);
    setMedicines((prev) => {
      const targetIndex = prev.findIndex(
        (m) =>
          m.drawerNumber === targetDrawer &&
          (m.status === 'scheduled' || m.status === 'ready')
      );
      if (targetIndex === -1) return prev;
      return prev.map((med, idx) => {
        if (idx !== targetIndex) return med;
        const nextStatus = med.status === 'scheduled' ? 'ready' : 'dispensed';
        if (nextStatus === 'ready') {
          fireAlertForMedicine({ ...med, status: 'ready' });
        } else {
          setReminderQueue((q) => q.filter((item) => item.id !== med.id));
        }
        return {
          ...med,
          status: nextStatus,
        };
      });
    });
  };

  const dismissReminder = (medicineId) => {
    setReminderQueue((prev) => prev.filter((item) => item.id !== medicineId));
  };

  const snoozeReminder = (medicineId, minutes = 5) => {
    setReminderQueue((prev) => prev.filter((item) => item.id !== medicineId));
    setSnoozedItems((prev) => [
      ...prev.filter((item) => item.medicineId !== medicineId),
      {
        medicineId,
        wakeAt: Date.now() + minutes * 60 * 1000,
      },
    ]);
  };

  const confirmReminderDispensed = (medicineId) => {
    updateMedicineStatus(medicineId, 'dispensed');
  };

  const triggerTestReminder = () => {
    unlockAudio();
    const candidate =
      sortedMedicines.find((m) => m.status === 'ready') ||
      sortedMedicines.find((m) => m.status === 'scheduled') ||
      sortedMedicines[0];
    if (!candidate) return;

    if (candidate.status === 'scheduled') {
      updateMedicineStatus(candidate.id, 'ready');
    }
    fireAlertForMedicine({ ...candidate, status: 'ready' });
  };

  const toggleSound = () => {
    unlockAudio();
    setSoundEnabled((prev) => !prev);
  };

  const enableNotifications = async () => {
    const result = await requestBrowserNotificationPermission();
    setNotificationPermission(result);
    return result;
  };

  const resetDemoData = () => {
    triggeredKeysRef.current.clear();
    setReminderQueue([]);
    setSnoozedItems([]);
    setMedicines(SAMPLE_MEDICINES);
  };

  const login = ({ role, name, email }) => {
    setCurrentUser({
      role,
      name:
        name ||
        (role === 'owner' ? 'Dr. Elena Carter (Caretaker)' : 'Arthur Pendelton'),
      email:
        email ||
        (role === 'owner'
          ? 'caretaker@mediguardian.demo'
          : 'patient@mediguardian.demo'),
    });
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const activeReminder = reminderQueue[0] || null;

  const value = {
    medicines: sortedMedicines,
    drawerMappings: DRAWER_SERVO_MAPPINGS,
    getServoForDrawer,
    currentUser,
    currentTime,
    soundEnabled,
    notificationPermission,
    activeReminder,
    reminderQueueCount: reminderQueue.length,
    snoozedCount: snoozedItems.length,
    addMedicine,
    updateMedicine,
    deleteMedicine,
    updateMedicineStatus,
    simulateDrawerDispense,
    dismissReminder,
    snoozeReminder,
    confirmReminderDispensed,
    triggerTestReminder,
    toggleSound,
    enableNotifications,
    resetDemoData,
    login,
    logout,
  };

  return (
    <MediGuardianContext.Provider value={value}>
      {children}
    </MediGuardianContext.Provider>
  );
}

export function useMediGuardian() {
  const context = useContext(MediGuardianContext);
  if (!context) {
    throw new Error('useMediGuardian must be used within a MediGuardianProvider');
  }
  return context;
}
