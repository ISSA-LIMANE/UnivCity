'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link'; 

import { IconContext } from 'react-icons';
import {
  IoAccessibility,
  IoSaveSharp,
  IoChatboxEllipses,
  IoNotifications
} from 'react-icons/io5';

function NavigationModal({ isOpen, onClose, router}) {
  

  const goToProfile = ()=>{
    router?.push('profile/');
  }

  const goToRegister = ()=>{
    router?.push('/register');
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          {/* Contenu de la modal de navigation entre les pags*/}
          <motion.div
            className="bg-white p-6 rounded-lg w-100 shadow-xl"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}

            transition={{ type: "spring", stiffness: 200, damping: 20 }}

            onClick={(e) => e.stopPropagation()}
          >
            {/* Liste des liens de navigation */}
            <ul className="space-y-4 text-lg text-gray-800 hover:text-blue font-semibold">
              
              <IconContext.Provider value={{ size: "28px", color: "skyblue" }}>
              
              <li className='flex items-center'>
                {/* Lien vers la page des notifications */}
                <IoNotifications className='mr-2'/>
                <Link href="/dossier" className="block hover:text-blue-500 transition duration-200" onClick={onClose}>
                  Dossiers acceptés
                </Link>
              </li>
              <li className='flex items-center'>
                {/* Lien vers la page de dashboard */}
                <IoAccessibility className='mr-2'/>
                <Link href="/profile" className='hover:text-blue-500'>Dashboard</Link>
              </li>
              <li className='flex items-center'>
                {/* Lien vers la page des messages */}
                <IoChatboxEllipses className='mr-2'/>
                <Link href="/" className="block hover:text-blue-500 transition duration-200" onClick={onClose}>
                  Messages
                </Link>
              </li>
              <li className='flex items-center'>
                {/* Lien vers la page des notifications */}
                <IoNotifications className='mr-2'/>
                <Link href="/" className="block hover:text-blue-500 transition duration-200" onClick={onClose}>
                  Notifications
                </Link>
              </li>
            </IconContext.Provider>
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default NavigationModal;
