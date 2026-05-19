export interface UserProfile {
  uid: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
}

export interface ShoppingList {
  id: string;
  name: string;
  createdBy: string;
  createdAt: any; // Timestamp
  members: string[];
  memberEmails: string[];
  archived?: boolean;
}

export interface ShoppingItem {
  id: string;
  listId: string;
  name: string;
  completed: boolean;
  addedBy: string;
  createdAt: any; // Timestamp
}
