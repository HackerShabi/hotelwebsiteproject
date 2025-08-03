import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  getDoc,
  Timestamp,
  onSnapshot,
  writeBatch
} from 'firebase/firestore';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  User
} from 'firebase/auth';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { auth, db, storage } from './firebase';

// Types
export interface Room {
  id?: string;
  name: string;
  type: string;
  price: number;
  maxOccupancy: number;
  size: number;
  amenities: string[];
  images: string[];
  description: string;
  available: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Booking {
  id?: string;
  roomId: string;
  roomName: string;
  roomType: string;
  roomPrice: number;
  guestInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  checkIn: string;
  checkOut: string;
  guests: number;
  adults: number;
  children: number;
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  specialRequests?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Contact {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  inquiryType: string;
  read: boolean;
  createdAt?: Timestamp;
}

export interface Stats {
  totalBookings: number;
  totalRevenue: number;
  occupancyRate: number;
  totalRooms: number;
  pendingBookings: number;
  unreadContacts: number;
}

// Authentication Services
export const adminLogin = async (email: string, password: string) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    throw error;
  }
};

export const adminLogout = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    throw error;
  }
};

// Room Services
export const getRooms = async (): Promise<Room[]> => {
  try {
    const roomsRef = collection(db, 'rooms');
    const q = query(roomsRef, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Room[];
  } catch (error) {
    console.error('Error fetching rooms:', error);
    throw error;
  }
};

export const getRoom = async (roomId: string): Promise<Room | null> => {
  try {
    // Handle string or number IDs
    const normalizedRoomId = roomId.toString();
    console.log('Looking for room with normalized ID:', normalizedRoomId);
    
    // First try to get from Firebase
    try {
      const roomRef = doc(db, 'rooms', normalizedRoomId);
      const roomSnapshot = await getDoc(roomRef);
      
      if (roomSnapshot.exists()) {
        const roomData = roomSnapshot.data();
        return {
          id: roomSnapshot.id,
          ...roomData,
          createdAt: roomData.createdAt?.toDate(),
          updatedAt: roomData.updatedAt?.toDate()
        } as Room;
      }
    } catch (firebaseError) {
      console.warn(`Firebase error getting room ${normalizedRoomId}:`, firebaseError);
      // Continue to fallback
    }
    
    // Fallback to static data if Firebase fails or room not found
    const staticRooms = [
      {
        id: '1',
        name: 'Deluxe Suite',
        type: 'suite',
        price: 299,
        maxOccupancy: 2,
        size: 45,
        description: 'Luxurious suite with panoramic city views and premium amenities.',
        amenities: ['King Bed', 'City View', 'WiFi', 'Mini Bar', 'Air Conditioning', 'Room Service'],
        images: ['https://images.unsplash.com/photo-1611892440504-42a792e24d32?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'],
        available: true
      },
      {
        id: '2',
        name: 'Executive Suite',
        type: 'suite',
        price: 599,
        maxOccupancy: 4,
        size: 65,
        description: 'Spacious suite for executives with work area.',
        amenities: ['King Bed', 'Work Desk', 'WiFi', 'Mini Bar', 'Air Conditioning', 'Room Service'],
        images: ['https://images.unsplash.com/photo-1590490360182-c33d57733427?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'],
        available: true
      },
      {
        id: '3',
        name: 'Standard Double Room',
        type: 'standard',
        price: 199,
        maxOccupancy: 2,
        size: 30,
        description: 'Comfortable double room for couples.',
        amenities: ['Double Bed', 'WiFi', 'Air Conditioning', 'Room Service'],
        images: ['https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'],
        available: true
      },
      {
        id: '4',
        name: 'Presidential Suite',
        type: 'presidential',
        price: 1299,
        maxOccupancy: 6,
        size: 120,
        description: 'Luxury suite with multiple rooms.',
        amenities: ['King Bed', 'Living Room', 'WiFi', 'Mini Bar', 'Air Conditioning', 'Butler Service'],
        images: ['https://images.unsplash.com/photo-1571896349842-33c89424de2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'],
        available: true
      },
      {
        id: '5',
        name: 'Family Room',
        type: 'family',
        price: 399,
        maxOccupancy: 4,
        size: 50,
        description: 'Room suitable for families with children.',
        amenities: ['Two Double Beds', 'WiFi', 'Air Conditioning', 'Room Service', 'Mini Fridge'],
        images: ['https://images.unsplash.com/photo-1566665797739-1674de7a421a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'],
        available: true
      },
      {
        id: '6',
        name: 'Business Class Room',
        type: 'business',
        price: 349,
        maxOccupancy: 2,
        size: 40,
        description: 'Room designed for business travelers.',
        amenities: ['King Bed', 'Work Desk', 'WiFi', 'Mini Bar', 'Air Conditioning', 'Room Service'],
        images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'],
        available: true
      }
    ];
    
    const staticRoom = staticRooms.find(room => room.id.toString() === normalizedRoomId);
    if (staticRoom) {
      console.log(`Using static data for room ${normalizedRoomId}`);
      return staticRoom as Room;
    }
    
    console.log(`Room with ID ${normalizedRoomId} not found in Firebase or static data`);
    return null;
  } catch (error) {
    console.error(`Error getting room with ID ${roomId}:`, error);
    return null; // Return null instead of throwing to prevent app crashes
  }
};

export const getAvailableRooms = async (checkInDate: string, checkOutDate: string, guests: number): Promise<Room[]> => {
  try {
    const roomsRef = collection(db, 'rooms');
    // Query available rooms with guest capacity (now supported by composite index)
    const q = query(
      roomsRef,
      where('available', '==', true),
      where('maxOccupancy', '>=', guests)
    );
    const querySnapshot = await getDocs(q);
    
    const suitableRooms = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Room[];

    // Check for conflicting bookings
    const availableRooms = [];
    for (const room of suitableRooms) {
      const bookingsRef = collection(db, 'bookings');
      const bookingQuery = query(
        bookingsRef,
        where('roomId', '==', room.id),
        where('status', 'in', ['confirmed', 'pending'])
      );
      const bookingSnapshot = await getDocs(bookingQuery);
      
      const hasConflict = bookingSnapshot.docs.some(doc => {
        const booking = doc.data();
        const bookingCheckIn = new Date(booking.checkIn);
        const bookingCheckOut = new Date(booking.checkOut);
        const requestCheckIn = new Date(checkInDate);
        const requestCheckOut = new Date(checkOutDate);
        
        return (
          (requestCheckIn >= bookingCheckIn && requestCheckIn < bookingCheckOut) ||
          (requestCheckOut > bookingCheckIn && requestCheckOut <= bookingCheckOut) ||
          (requestCheckIn <= bookingCheckIn && requestCheckOut >= bookingCheckOut)
        );
      });
      
      if (!hasConflict) {
        availableRooms.push(room);
      }
    }
    
    return availableRooms;
  } catch (error) {
    console.error('Error fetching available rooms:', error);
    throw error;
  }
};

export const addRoom = async (room: Omit<Room, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  try {
    const roomsRef = collection(db, 'rooms');
    const docRef = await addDoc(roomsRef, {
      ...room,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });
    return docRef.id;
  } catch (error) {
    console.error('Error adding room:', error);
    throw error;
  }
};

export const updateRoom = async (roomId: string, updates: Partial<Room>): Promise<void> => {
  try {
    const roomRef = doc(db, 'rooms', roomId);
    await updateDoc(roomRef, {
      ...updates,
      updatedAt: Timestamp.now()
    });
  } catch (error) {
    console.error('Error updating room:', error);
    throw error;
  }
};

export const deleteRoom = async (roomId: string): Promise<void> => {
  try {
    const roomRef = doc(db, 'rooms', roomId);
    await deleteDoc(roomRef);
  } catch (error) {
    console.error('Error deleting room:', error);
    throw error;
  }
};

// Booking Services
export const getBookings = async (): Promise<Booking[]> => {
  try {
    const bookingsRef = collection(db, 'bookings');
    const q = query(bookingsRef, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Booking[];
  } catch (error) {
    console.error('Error fetching bookings:', error);
    throw error;
  }
};

export const addBooking = async (booking: Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  try {
    const bookingsRef = collection(db, 'bookings');
    const docRef = await addDoc(bookingsRef, {
      ...booking,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });
    return docRef.id;
  } catch (error) {
    console.error('Error adding booking:', error);
    throw error;
  }
};

export const updateBooking = async (bookingId: string, updates: Partial<Booking>): Promise<void> => {
  try {
    const bookingRef = doc(db, 'bookings', bookingId);
    await updateDoc(bookingRef, {
      ...updates,
      updatedAt: Timestamp.now()
    });
  } catch (error) {
    console.error('Error updating booking:', error);
    throw error;
  }
};

export const deleteBooking = async (bookingId: string): Promise<void> => {
  try {
    const bookingRef = doc(db, 'bookings', bookingId);
    await deleteDoc(bookingRef);
  } catch (error) {
    console.error('Error deleting booking:', error);
    throw error;
  }
};

// Contact Services
export const getContacts = async (): Promise<Contact[]> => {
  try {
    const contactsRef = collection(db, 'contacts');
    const q = query(contactsRef, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Contact[];
  } catch (error) {
    console.error('Error fetching contacts:', error);
    throw error;
  }
};

export const addContact = async (contact: Omit<Contact, 'id' | 'createdAt'>): Promise<string> => {
  try {
    const contactsRef = collection(db, 'contacts');
    const docRef = await addDoc(contactsRef, {
      ...contact,
      createdAt: Timestamp.now()
    });
    return docRef.id;
  } catch (error) {
    console.error('Error adding contact:', error);
    throw error;
  }
};

export const markContactAsRead = async (contactId: string): Promise<void> => {
  try {
    const contactRef = doc(db, 'contacts', contactId);
    await updateDoc(contactRef, {
      read: true
    });
  } catch (error) {
    console.error('Error marking contact as read:', error);
    throw error;
  }
};

export const deleteContact = async (contactId: string): Promise<void> => {
  try {
    const contactRef = doc(db, 'contacts', contactId);
    await deleteDoc(contactRef);
  } catch (error) {
    console.error('Error deleting contact:', error);
    throw error;
  }
};

// Stats Services
export const getStats = async (): Promise<Stats> => {
  try {
    const [bookings, rooms, contacts] = await Promise.all([
      getBookings(),
      getRooms(),
      getContacts()
    ]);

    const totalBookings = bookings.length;
    const totalRevenue = bookings
      .filter(booking => booking.paymentStatus === 'paid')
      .reduce((sum, booking) => sum + booking.totalAmount, 0);
    const totalRooms = rooms.length;
    const pendingBookings = bookings.filter(booking => booking.status === 'pending').length;
    const unreadContacts = contacts.filter(contact => !contact.read).length;
    
    // Calculate occupancy rate (simplified)
    const confirmedBookings = bookings.filter(booking => 
      booking.status === 'confirmed' || booking.status === 'completed'
    ).length;
    const occupancyRate = totalRooms > 0 ? Math.round((confirmedBookings / totalRooms) * 100) : 0;

    return {
      totalBookings,
      totalRevenue,
      occupancyRate,
      totalRooms,
      pendingBookings,
      unreadContacts
    };
  } catch (error) {
    console.error('Error fetching stats:', error);
    throw error;
  }
};

// Image Upload Service
export const uploadImage = async (file: File, path: string): Promise<string> => {
  try {
    const imageRef = ref(storage, path);
    const snapshot = await uploadBytes(imageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
};

export const deleteImage = async (path: string): Promise<void> => {
  try {
    const imageRef = ref(storage, path);
    await deleteObject(imageRef);
  } catch (error) {
    console.error('Error deleting image:', error);
    throw error;
  }
};

// Real-time listeners
export const subscribeToBookings = (callback: (bookings: Booking[]) => void) => {
  const bookingsRef = collection(db, 'bookings');
  const q = query(bookingsRef, orderBy('createdAt', 'desc'));
  
  return onSnapshot(q, (querySnapshot) => {
    const bookings = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Booking[];
    callback(bookings);
  });
};

export const subscribeToContacts = (callback: (contacts: Contact[]) => void) => {
  const contactsRef = collection(db, 'contacts');
  const q = query(contactsRef, orderBy('createdAt', 'desc'));
  
  return onSnapshot(q, (querySnapshot) => {
    const contacts = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Contact[];
    callback(contacts);
  });
};