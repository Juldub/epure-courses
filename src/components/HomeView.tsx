import React, { useEffect, useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { subscribeToLists, subscribeToHistory, createList, archiveList, deleteList } from '../lib/listService';
import { ShoppingList } from '../types';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Plus, Clock, List as ListIcon, ChevronRight, LogOut, Trash2, Archive } from 'lucide-react';
import { auth } from '../lib/firebase';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';

interface HomeViewProps {
  onSelectList: (id: string) => void;
  view: 'home' | 'history';
  setView: (view: 'home' | 'history') => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onSelectList, view, setView }) => {
  const { user } = useAuth();
  const [lists, setLists] = useState<ShoppingList[]>([]);
  const [newListName, setNewListName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (!user) return;
    
    const unsubscribe = view === 'home' 
      ? subscribeToLists(user.uid, setLists)
      : subscribeToHistory(user.uid, setLists);
      
    return () => unsubscribe();
  }, [user, view]);

  const handleCreateList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim() || !user) return;

    try {
      await createList(newListName.trim(), user.uid, user.email || '');
      setNewListName('');
      setIsCreating(false);
      toast.success('Liste créée !');
    } catch (err) {
      toast.error('Erreur lors de la création');
    }
  };

  const handleArchive = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await archiveList(id);
      toast.success('Liste archivée');
    } catch (err) {
      toast.error("Erreur")
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('Supprimer définitivement cette liste ?')) {
      try {
        await deleteList(id);
        toast.success('Liste supprimée');
      } catch (err) {
        toast.error("Erreur")
      }
    }
  };

  const userInitials = user?.displayName 
    ? user.displayName.split(' ').map(n => n[0]).join('').toUpperCase()
    : user?.email?.substring(0, 2).toUpperCase() || 'JD';

  return (
    <div className="max-w-2xl mx-auto p-8">
      <header className="flex justify-between items-center mb-10 pt-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-apple-text">
            Courses
          </h1>
          <p className="text-apple-gray text-xs font-semibold uppercase tracking-wider mt-1">
            {view === 'home' ? 'Listes actives' : 'Historique'}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => setView(view === 'home' ? 'history' : 'home')}
            className={`rounded-full h-10 w-10 transition-colors ${view === 'history' ? 'bg-apple-blue text-white hover:bg-apple-blue/90' : 'bg-apple-card hover:bg-apple-card/80 shadow-sm border border-apple-light-gray/20'}`}
          >
            {view === 'home' ? <Clock size={18} /> : <ListIcon size={18} />}
          </Button>
          <div 
            onClick={() => auth.signOut()}
            className="w-10 h-10 rounded-full bg-apple-blue flex items-center justify-center text-white text-xs font-bold shadow-md shadow-apple-blue/20 cursor-pointer hover:scale-105 transition-transform"
            title="Se déconnecter"
          >
            {userInitials}
          </div>
        </div>
      </header>

      {view === 'home' && (
        <div className="mb-10">
          {!isCreating ? (
            <Button 
              onClick={() => setIsCreating(true)}
              className="w-full bg-apple-blue text-white py-4 px-6 rounded-xl font-semibold flex items-center justify-center gap-2 shadow-sm shadow-apple-blue/20 transition-all hover:bg-apple-blue/90 active:scale-[0.98]"
            >
              <Plus className="w-5 h-5" />
              Nouvelle liste
            </Button>
          ) : (
            <motion.form 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              onSubmit={handleCreateList} 
              className="bg-apple-card p-6 rounded-2xl shadow-sm border border-apple-light-gray"
            >
              <Input
                autoFocus
                placeholder="Nom de la liste..."
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                className="text-lg h-12 border-apple-light-gray rounded-xl focus-visible:ring-apple-blue/20 mb-4"
              />
              <div className="flex gap-2 justify-end">
                <Button 
                  type="button" 
                  variant="ghost" 
                  onClick={() => setIsCreating(false)}
                  className="rounded-xl font-medium"
                >
                  Annuler
                </Button>
                <Button 
                  type="submit" 
                  className="bg-apple-blue hover:bg-apple-blue/90 rounded-xl px-6 font-semibold"
                >
                  Créer
                </Button>
              </div>
            </motion.form>
          )}
        </div>
      )}

      <div className="space-y-3">
        <AnimatePresence initial={false}>
          {lists.length > 0 ? (
            lists.map((list) => (
              <motion.div
                key={list.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <Card 
                  onClick={() => onSelectList(list.id)}
                  className="p-4 rounded-2xl border border-apple-light-gray/20 bg-apple-card shadow-sm hover:shadow-md transition-all cursor-pointer group flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-apple-background rounded-xl flex items-center justify-center text-apple-gray group-hover:bg-apple-blue/10 group-hover:text-apple-blue transition-colors">
                      <ListIcon size={20} />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-apple-text leading-tight">{list.name}</h3>
                      <p className="text-[11px] text-apple-gray font-medium uppercase tracking-tight mt-0.5">
                        {list.members.length} membre{list.members.length > 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {view === 'home' ? (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => handleArchive(e, list.id)}
                        className="opacity-0 group-hover:opacity-100 rounded-lg hover:bg-apple-background text-apple-gray hover:text-apple-text transition-all h-8 w-8"
                      >
                        <Archive size={16} />
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => handleDelete(e, list.id)}
                        className="opacity-0 group-hover:opacity-100 rounded-lg hover:bg-apple-red/10 text-apple-red transition-all h-8 w-8"
                      >
                        <Trash2 size={16} />
                      </Button>
                    )}
                    <ChevronRight size={16} className="text-apple-light-gray" />
                  </div>
                </Card>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-20">
              <div className="w-20 h-20 bg-apple-card rounded-full flex items-center justify-center mx-auto mb-4 text-slate-200">
                <ShoppingCart size={40} className="stroke-[1.5]" />
              </div>
              <p className="text-slate-400 font-medium">Aucune liste pour le moment</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

import { ShoppingCart } from 'lucide-react';
