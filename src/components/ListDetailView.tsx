import React, { useEffect, useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { 
  subscribeToItems, 
  addItem, 
  toggleItem, 
  deleteItem,
  inviteUserByEmail 
} from '../lib/listService';
import { ShoppingItem } from '../types';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Checkbox } from './ui/checkbox';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import { 
  ChevronLeft, 
  Plus, 
  Trash2, 
  UserPlus, 
  MoreVertical,
  X,
  Users
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface ListDetailViewProps {
  listId: string;
  onBack: () => void;
}

export const ListDetailView: React.FC<ListDetailViewProps> = ({ listId, onBack }) => {
  const { user } = useAuth();
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [newItemName, setNewItemName] = useState('');
  const [listName, setListName] = useState('');
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [isInviting, setIsInviting] = useState(false);
  const [memberEmails, setMemberEmails] = useState<string[]>([]);

  useEffect(() => {
    const unsubscribeList = onSnapshot(doc(db, 'lists', listId), (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setListName(data.name);
        setMemberEmails(data.memberEmails || []);
      }
      setLoading(false);
    });

    const unsubscribeItems = subscribeToItems(listId, setItems);

    return () => {
      unsubscribeList();
      unsubscribeItems();
    };
  }, [listId]);

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim() || !user) return;

    try {
      await addItem(listId, newItemName.trim(), user.uid);
      setNewItemName('');
    } catch (err) {
      toast.error("Erreur lors de l'ajout");
    }
  };

  const completedCount = items.filter(i => i.completed).length;

  if (loading) return null;

  return (
    <div className="flex flex-col h-screen max-w-2xl mx-auto">
      <header className="h-20 px-8 flex items-center justify-between bg-apple-card/80 backdrop-blur-md sticky top-0 z-10 border-b border-apple-light-gray/20">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onBack}
            className="rounded-full h-8 w-8 hover:bg-apple-background text-apple-blue"
          >
            <ChevronLeft size={24} />
          </Button>
          <div>
            <h2 className="text-xl font-semibold text-apple-text">{listName}</h2>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-apple-green"></div>
              <span className="text-[11px] text-apple-gray font-bold uppercase tracking-tight">
                {completedCount} / {items.length} articles
              </span>
            </div>
          </div>
        </div>
        <Dialog open={isInviting} onOpenChange={setIsInviting}>
          <DialogTrigger asChild>
            <Button 
              variant="ghost" 
              size="icon"
              className="rounded-full h-10 w-10 text-apple-blue hover:bg-apple-blue/10"
            >
              <UserPlus size={20} />
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-3xl border-none shadow-2xl p-6 bg-apple-card sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">Partager la liste</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-apple-gray ml-1">Email de l'invité</label>
                <div className="flex gap-2">
                  <Input 
                    placeholder="exemple@email.com" 
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    className="flex-1 rounded-xl bg-apple-background border-none h-11"
                  />
                  <Button 
                    onClick={async () => {
                      if (!inviteEmail.trim()) return;
                      try {
                        await inviteUserByEmail(listId, inviteEmail.trim());
                        toast.success("Utilisateur ajouté !");
                        setInviteEmail('');
                        setIsInviting(false);
                      } catch (err: any) {
                        toast.error(err.message || "Erreur lors de l'ajout");
                      }
                    }}
                    className="bg-apple-blue hover:bg-apple-blue/90 rounded-xl px-4"
                  >
                    Ajouter
                  </Button>
                </div>
              </div>
              
              <div className="pt-4">
                <p className="text-sm font-bold text-apple-text mb-3 flex items-center gap-2">
                  <Users size={16} /> Membres actuels
                </p>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                  {memberEmails.map((email) => (
                    <div key={email} className="flex justify-between items-center bg-apple-background p-3 rounded-xl">
                      <span className="text-sm font-medium text-apple-gray truncate">{email}</span>
                      {email === user?.email && <span className="text-[10px] font-bold text-apple-blue bg-apple-blue/10 px-2 py-0.5 rounded-full">VOUS</span>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </header>

      <div className="flex-1 overflow-y-auto p-8 pb-32">
        <div className="space-y-4 max-w-2xl mx-auto">
          <AnimatePresence initial={false}>
            {items.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className={`group flex items-center gap-4 bg-apple-card p-5 rounded-2xl shadow-sm border border-apple-light-gray/10 transition-all ${item.completed ? 'opacity-60' : ''}`}
              >
                <div 
                  className={`w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all cursor-pointer ${item.completed ? 'bg-apple-blue border-apple-blue' : 'border-apple-light-gray'}`}
                  onClick={() => toggleItem(listId, item.id, !item.completed)}
                >
                  {item.completed && <motion.svg initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"/></motion.svg>}
                </div>
                <span className={`text-lg flex-1 transition-all ${item.completed ? 'line-through text-apple-gray decoration-2' : 'text-apple-text'}`}>
                  {item.name}
                </span>
                <button
                  onClick={() => deleteItem(listId, item.id)}
                  className="opacity-0 group-hover:opacity-100 text-apple-red transition-opacity p-2 hover:bg-apple-red/10 rounded-full"
                >
                  <X size={20} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {items.length === 0 && (
            <div className="text-center py-20 px-10">
              <div className="w-16 h-16 bg-apple-card rounded-full flex items-center justify-center mx-auto mb-4 text-apple-light-gray/30 shadow-sm">
                <Plus size={32} />
              </div>
              <p className="text-apple-gray font-medium">Votre liste est vide</p>
            </div>
          )}
        </div>
      </div>

      <div className="p-8 bg-apple-card/40 backdrop-blur-lg border-t border-apple-light-gray/20 fixed bottom-0 left-0 right-0 z-20">
        <form onSubmit={handleAddItem} className="max-w-2xl mx-auto relative group">
          <input
            type="text"
            placeholder="Ajouter un article..."
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            className="w-full bg-apple-card/70 border border-apple-light-gray/50 py-4 px-6 pr-16 rounded-2xl text-lg focus:outline-none focus:ring-4 focus:ring-apple-blue/10 transition-all shadow-inner placeholder:text-apple-gray/50"
          />
          <button 
            type="submit"
            disabled={!newItemName.trim()}
            className="absolute right-3 top-3 w-10 h-10 bg-apple-blue text-white rounded-xl flex items-center justify-center shadow-lg shadow-apple-blue/20 transition-all hover:bg-apple-blue/90 disabled:opacity-50 disabled:scale-95"
          >
            <Plus size={24} strokeWidth={2.5} />
          </button>
        </form>
      </div>
    </div>
  );
};
