import { 
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  where, 
  orderBy, 
  doc, 
  updateDoc, 
  deleteDoc,
  serverTimestamp,
  Timestamp,
  getDoc,
  getDocs,
  limit,
  arrayUnion
} from 'firebase/firestore';
import { db } from './firebase';
import { ShoppingList, ShoppingItem } from '../types';

export const createList = async (name: string, userId: string, userEmail: string) => {
  const listData = {
    name,
    createdBy: userId,
    createdAt: serverTimestamp(),
    members: [userId],
    memberEmails: [userEmail],
    archived: false
  };
  return addDoc(collection(db, 'lists'), listData);
};

export const subscribeToLists = (userId: string, callback: (lists: ShoppingList[]) => void) => {
  const q = query(
    collection(db, 'lists'),
    where('members', 'array-contains', userId),
    where('archived', '==', false),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const lists = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as ShoppingList[];
    callback(lists);
  }, (error) => {
     console.error("Error fetching lists", error);
  });
};

export const subscribeToHistory = (userId: string, callback: (lists: ShoppingList[]) => void) => {
  const q = query(
    collection(db, 'lists'),
    where('members', 'array-contains', userId),
    where('archived', '==', true),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const lists = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as ShoppingList[];
    callback(lists);
  });
};

export const archiveList = async (listId: string) => {
  return updateDoc(doc(db, 'lists', listId), { archived: true });
};

export const addItem = async (listId: string, name: string, userId: string) => {
  const itemData = {
    listId,
    name,
    completed: false,
    addedBy: userId,
    createdAt: serverTimestamp()
  };
  return addDoc(collection(db, `lists/${listId}/items`), itemData);
};

export const subscribeToItems = (listId: string, callback: (items: ShoppingItem[]) => void) => {
  const q = query(
    collection(db, `lists/${listId}/items`),
    orderBy('createdAt', 'asc')
  );

  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as ShoppingItem[];
    callback(items);
  });
};

export const toggleItem = async (listId: string, itemId: string, completed: boolean) => {
  return updateDoc(doc(db, `lists/${listId}/items`, itemId), { completed });
};

export const deleteItem = async (listId: string, itemId: string) => {
  return deleteDoc(doc(db, `lists/${listId}/items`, itemId));
};

export const deleteList = async (listId: string) => {
  return deleteDoc(doc(db, 'lists', listId));
};

export const inviteUserByEmail = async (listId: string, email: string) => {
  const q = query(collection(db, 'users'), where('email', '==', email), limit(1));
  const snapshot = await getDocs(q);
  
  if (snapshot.empty) {
    throw new Error("L'utilisateur n'existe pas encore. Il doit se connecter au moins une fois.");
  }
  
  const targetUserId = snapshot.docs[0].id;
  
  return updateDoc(doc(db, 'lists', listId), {
    members: arrayUnion(targetUserId),
    memberEmails: arrayUnion(email)
  });
};
