import { db, isFirebaseConfigured } from '../firebase';
import { 
  collection, 
  doc, 
  getDocs, 
  getDoc,
  setDoc, 
  deleteDoc,
  writeBatch
} from 'firebase/firestore';

export const initFirestoreData = async (initialData: {
  currentUser: any;
  property: any;
  rooms: any[];
  tenants: any[];
  contracts: any[];
  readings: any[];
  invoices: any[];
  tickets: any[];
  transactions: any[];
}) => {
  if (!isFirebaseConfigured) return;

  try {
    const propCol = collection(db, 'properties');
    const snapshot = await getDocs(propCol);
    if (!snapshot.empty) {
      console.log("Firestore database has already been initialized.");
      return;
    }

    console.log("Initializing Firestore database with initial mock datasets...");
    const batch = writeBatch(db);

    // Save property settings
    const propDocRef = doc(db, 'properties', 'prop-001');
    batch.set(propDocRef, initialData.property);

    // Save admin profile
    const adminDocRef = doc(db, 'adminProfile', 'admin-001');
    batch.set(adminDocRef, initialData.currentUser);

    // Save rooms
    initialData.rooms.forEach((r) => {
      batch.set(doc(db, 'rooms', r.id), r);
    });

    // Save tenants
    initialData.tenants.forEach((t) => {
      batch.set(doc(db, 'tenants', t.id), t);
    });

    // Save contracts
    initialData.contracts.forEach((c) => {
      batch.set(doc(db, 'contracts', c.id), c);
    });

    // Save readings
    initialData.readings.forEach((rd) => {
      batch.set(doc(db, 'readings', rd.id), rd);
    });

    // Save invoices
    initialData.invoices.forEach((inv) => {
      batch.set(doc(db, 'invoices', inv.id), inv);
    });

    // Save tickets
    initialData.tickets.forEach((tk) => {
      batch.set(doc(db, 'tickets', tk.id), tk);
    });

    // Save transactions
    initialData.transactions.forEach((tx) => {
      batch.set(doc(db, 'transactions', tx.id), tx);
    });

    await batch.commit();
    console.log("Firestore initialization complete.");
  } catch (error) {
    console.error("Error running batch init to Firestore: ", error);
    throw error;
  }
};

export const saveDocToFirestore = async (collectionName: string, docId: string, data: any) => {
  if (!isFirebaseConfigured) return;
  
  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new Error("การเชื่อมต่อฐานข้อมูลล่าช้า (Timeout 4s) กรุณาตรวจสอบสิทธิ์การเขียนใน Firebase Console")), 4000)
  );

  await Promise.race([
    setDoc(doc(db, collectionName, docId), data),
    timeoutPromise
  ]);
};

export const deleteDocFromFirestore = async (collectionName: string, docId: string) => {
  if (!isFirebaseConfigured) return;
  try {
    await deleteDoc(doc(db, collectionName, docId));
  } catch (error) {
    console.error(`Error deleting document from collection ${collectionName}/${docId}:`, error);
  }
};

// Generic fetcher to load complete collection
export const fetchCollection = async (collectionName: string) => {
  if (!isFirebaseConfigured) return [];
  const colRef = collection(db, collectionName);
  const snapshot = await getDocs(colRef);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data()
  }));
};

export const fetchDocFromFirestore = async (collectionName: string, docId: string) => {
  if (!isFirebaseConfigured) return null;
  const docRef = doc(db, collectionName, docId);
  try {
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
  } catch (err) {
    console.error(`Error fetching document ${collectionName}/${docId}:`, err);
  }
  return null;
};
