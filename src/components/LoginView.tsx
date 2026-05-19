import React from 'react';
import { signInWithGoogle } from '../lib/firebase';
import { Button } from './ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card';
import { ShoppingCart } from 'lucide-react';
import { motion } from 'motion/react';

export const LoginView: React.FC = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-apple-background p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <Card className="w-full max-w-sm border-none shadow-2xl rounded-[2.5rem] overflow-hidden bg-apple-card">
          <CardHeader className="text-center pt-12 pb-8">
            <div className="mx-auto w-20 h-20 bg-apple-blue rounded-[1.5rem] flex items-center justify-center mb-8 shadow-xl shadow-apple-blue/20">
              <ShoppingCart className="text-white w-10 h-10" strokeWidth={2.5} />
            </div>
            <CardTitle className="text-3xl font-bold tracking-tight text-apple-text">
              Épure Courses
            </CardTitle>
            <CardDescription className="text-apple-gray mt-2 text-lg font-medium">
              Vos courses, simplifiées.
            </CardDescription>
          </CardHeader>
          <CardContent className="pb-14 pt-4 px-10">
            <Button 
              onClick={signInWithGoogle}
              className="w-full h-16 rounded-[1.25rem] bg-apple-blue hover:opacity-90 text-white font-bold text-lg transition-all active:scale-95 shadow-lg shadow-black/10"
            >
              Continuer avec Google
            </Button>
            <p className="text-center text-[10px] text-apple-gray font-bold uppercase tracking-widest mt-10 px-4 opacity-40">
              SÉCURISÉ PAR GOOGLE
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};
