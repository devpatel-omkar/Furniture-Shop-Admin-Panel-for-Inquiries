
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Inquiry, InquiryStatus, WorkStatus, Notification, Payment, Estimate } from '../types';
import { db, auth } from './firebase';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  onSnapshot, 
  orderBy, 
  query, 
  arrayUnion,
  deleteField
} from 'firebase/firestore';
import { 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';

interface AppContextType {
  inquiries: Inquiry[];
  notifications: Notification[];
  addInquiry: (data: Partial<Inquiry>) => Promise<void>;
  updateInquiry: (id: string, data: Partial<Inquiry> | any) => Promise<void>;
  deleteInquiry: (id: string) => Promise<void>;
  confirmInquiry: (id: string) => Promise<void>;
  addPayment: (inquiryId: string, payment: Omit<Payment, 'id'>) => Promise<void>;
  updateEstimate: (inquiryId: string, estimate: Estimate) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  getFinancials: () => { totalRevenue: number; pendingPayments: number };
  isAuthenticated: boolean;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  requestNotificationPermission: () => void;
  loading: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // --- Auth Listener ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsAuthenticated(!!user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // --- Real-time Data Sync ---
  useEffect(() => {
    if (!isAuthenticated) {
      setInquiries([]);
      setNotifications([]);
      return;
    }

    // 1. Listen to Inquiries
    const inquiriesQuery = query(collection(db, 'inquiries'), orderBy('updatedAt', 'desc'));
    const unsubInquiries = onSnapshot(inquiriesQuery, (snapshot) => {
      const inqList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Inquiry[];
      setInquiries(inqList);
    }, (error) => {
      console.error("Firestore Error (Inquiries):", error);
    });

    // 2. Listen to Notifications
    const notificationsQuery = query(collection(db, 'notifications'), orderBy('timestamp', 'desc'));
    const unsubNotif = onSnapshot(notificationsQuery, (snapshot) => {
      const notifList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Notification[];
      setNotifications(notifList);
    }, (error) => {
      console.error("Firestore Error (Notifications):", error);
    });

    requestNotificationPermission();

    return () => {
      unsubInquiries();
      unsubNotif();
    };
  }, [isAuthenticated]);


  // --- Actions ---

  const login = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const logout = async () => {
    await signOut(auth);
  };

  const requestNotificationPermission = () => {
    if ('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
      Notification.requestPermission();
    }
  };

  const triggerSystemNotification = async (title: string, body: string) => {
     // Save to Firestore
     try {
       await addDoc(collection(db, 'notifications'), {
          title,
          description: body,
          read: false,
          timestamp: new Date().toISOString(),
          type: 'info'
       });
     } catch(e) { console.error("Notif Error", e); }

     // Browser Push
     if ('Notification' in window && Notification.permission === 'granted') {
        try {
            new Notification(title, { 
                body, 
                icon: 'https://i.imgur.com/1wJ5M5r.jpeg',
                badge: 'https://i.imgur.com/1wJ5M5r.jpeg'
            });
        } catch (e) { console.error(e); }
     }
  };

  const addInquiry = async (data: Partial<Inquiry>) => {
    try {
      const newInquiry = {
        firstName: data.firstName,
        surname: data.surname,
        mobile: data.mobile,
        budget: data.budget,
        details: data.details,
        location: data.location,
        inquiryDate: new Date().toISOString().split('T')[0],
        status: InquiryStatus.PENDING,
        updatedAt: new Date().toISOString(),
        payments: [], // Initialize empty array
        estimate: null
      };

      await addDoc(collection(db, 'inquiries'), newInquiry);
      triggerSystemNotification('New Inquiry', `Received from ${data.firstName} ${data.surname}`);
    } catch (e) {
      console.error("Add Inquiry Error", e);
      alert("Failed to add inquiry");
    }
  };

  const updateInquiry = async (id: string, data: Partial<Inquiry> | any) => {
    try {
      const updatePayload: any = { ...data, updatedAt: new Date().toISOString() };
      
      if (data.workStatus === WorkStatus.COMPLETED) {
         updatePayload.status = InquiryStatus.COMPLETED;
         updatePayload.completionDate = new Date().toISOString().split('T')[0];
         triggerSystemNotification('Project Completed', `Project ${id} marked as completed.`);
      }

      // Handle Deletion of Fields (e.g. removing completionDate on revert)
      if (data.completionDate === null) {
        updatePayload.completionDate = deleteField();
      }

      await updateDoc(doc(db, 'inquiries', id), updatePayload);
    } catch (e) {
      console.error("Update Error", e);
    }
  };

  const deleteInquiry = async (id: string) => {
    if(!window.confirm("Are you sure you want to delete this record?")) return;
    try {
      await deleteDoc(doc(db, 'inquiries', id));
      triggerSystemNotification('Deleted', 'Record deleted successfully.');
    } catch (e) {
      console.error("Delete Error", e);
    }
  };

  const confirmInquiry = async (id: string) => {
    await updateInquiry(id, { 
      status: InquiryStatus.CONFIRMED, 
      workStatus: WorkStatus.NOT_STARTED 
    });
    triggerSystemNotification('Inquiry Confirmed', 'Project moved to Active list.');
  };

  const addPayment = async (inquiryId: string, payment: Omit<Payment, 'id'>) => {
    try {
      const paymentWithId = {
        id: Math.random().toString(36).substr(2, 9), // Simple ID gen
        ...payment
      };

      // Firestore Array Union
      const ref = doc(db, 'inquiries', inquiryId);
      await updateDoc(ref, {
        payments: arrayUnion(paymentWithId),
        updatedAt: new Date().toISOString()
      });

      triggerSystemNotification('Payment Added', `Received ₹${payment.amount}`);
    } catch (e) { console.error(e); }
  };

  const updateEstimate = async (inquiryId: string, estimate: Estimate) => {
    try {
      await updateDoc(doc(db, 'inquiries', inquiryId), {
        estimate: estimate,
        updatedAt: new Date().toISOString()
      });
      triggerSystemNotification('Estimate Updated', 'Project financials updated.');
    } catch (e) { console.error(e); }
  };

  const markNotificationRead = async (id: string) => {
    try {
      await updateDoc(doc(db, 'notifications', id), { read: true });
    } catch(e) { console.error(e); }
  };

  const getFinancials = () => {
    let totalRevenue = 0;
    let pendingPayments = 0;

    inquiries.forEach(inq => {
      // Calculate Revenue
      const paid = inq.payments?.reduce((sum, p) => sum + p.amount, 0) || 0;
      totalRevenue += paid;
      
      // Calculate Pending
      if (inq.status === InquiryStatus.CONFIRMED || inq.status === InquiryStatus.COMPLETED) {
         if (inq.estimate) {
            const subtotal = (inq.estimate.materialCost || 0) + (inq.estimate.labourCost || 0) + (inq.estimate.transportCost || 0) + (inq.estimate.extraCharges || 0);
            const totalEst = subtotal + (subtotal * ((inq.estimate.taxPercent || 0) / 100));
            pendingPayments += Math.max(0, totalEst - paid);
         }
      }
    });

    return { totalRevenue, pendingPayments };
  };

  return (
    <AppContext.Provider value={{
      inquiries,
      notifications,
      addInquiry,
      updateInquiry,
      deleteInquiry,
      confirmInquiry,
      addPayment,
      updateEstimate,
      markNotificationRead,
      getFinancials,
      isAuthenticated,
      login,
      logout,
      requestNotificationPermission,
      loading
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useDB = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useDB must be used within AppProvider");
  return context;
};
