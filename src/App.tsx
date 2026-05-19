import React, { useState } from 'react';
import { AuthProvider, useAuth } from './lib/AuthContext';
import { LoginView } from './components/LoginView';
import { HomeView } from './components/HomeView';
import { ListDetailView } from './components/ListDetailView';
import { Toaster } from './components/ui/sonner';
import { motion, AnimatePresence } from 'motion/react';

function AppContent() {
  const { user, loading } = useAuth();
  const [activeListId, setActiveListId] = useState<string | null>(null);
  const [view, setView] = useState<'home' | 'history'>('home');

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-apple-background">
        <div className="w-12 h-12 border-4 border-apple-blue border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <LoginView />;
  }

  return (
    <div className="min-h-screen bg-apple-background pb-20">
      <AnimatePresence mode="wait">
        {activeListId ? (
          <motion.div
            key="detail"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <ListDetailView 
              listId={activeListId} 
              onBack={() => setActiveListId(null)} 
            />
          </motion.div>
        ) : (
          <motion.div
            key="home"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
          >
            <HomeView 
              onSelectList={setActiveListId} 
              view={view}
              setView={setView}
            />
          </motion.div>
        )}
      </AnimatePresence>
      <Toaster position="top-center" />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
