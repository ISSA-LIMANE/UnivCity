'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

import { IconContext } from 'react-icons';
import {
  IoAccessibility,
  IoSaveSharp,
  IoChatboxEllipses,
  IoNotifications,
  IoCheckmarkCircle
} from 'react-icons/io5';


function MessageBox({ isOpen, onClose, message, router}) {
  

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
          <motion.div
            className="bg-white p-6 rounded-lg w-100 shadow-xl"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className='flex justify-center items-center'>
                <IconContext.Provider value={{size:"150px", color:'green'}}>
                  <IoCheckmarkCircle/>
                  <span className='m-2'>{message===""? "Votre compte a été crée avec succes, veuillez vous connecter maintenant":message}</span>
                </IconContext.Provider>
              </div>
              <center>
                <button
                  onClick={onClose}
                  className='bg-gray-500 p-5 w-full rounded-lg hover:bg-gray-400'
                >
                  <span className='font-bold'>Okay</span>
                </button>
              </center>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default MessageBox;
