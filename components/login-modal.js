'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { IoLogInOutline } from 'react-icons/io5';
import { IconContext } from 'react-icons';
import { BASE_ROUTE } from '@/config/routes';

function LoginModal({ isOpen, onClose, onLoginSuccess }) {
  const router = useRouter();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('accessToken');
      setIsAuthenticated(!!token);
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'phoneNumber') {
      setPhoneNumber(value);
    } else if (name === 'password') {
      setPassword(value);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch(BASE_ROUTE + '/api/login/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: phoneNumber, password }),
      });

      if (response.ok) {
        const data = await response.json();
        if (typeof window !== 'undefined') {

          // Sauvegarde des tokens
          localStorage.setItem('accessToken', data.access);
          localStorage.setItem('refreshToken', data.refresh);

          // Sauvegarde des données utilisateur
          localStorage.setItem('user', JSON.stringify(data.user));
        }
        setIsAuthenticated(true);
        onClose();
        if (onLoginSuccess) {
          onLoginSuccess();
        }

        router.push('/profile');
      } else {
        const errorData = await response.json();
        let errorMessage = 'Erreur de connexion. Veuillez vérifier vos identifiants.';
        if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.non_field_errors) {
          errorMessage = errorData.non_field_errors.join('');
        } else if (Object.keys(errorData).length > 0) {
          errorMessage = Object.entries(errorData)
            .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
            .join('; ');
        }
        setError(errorMessage);
        if (typeof window !== 'undefined') {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
        }
        setIsAuthenticated(false);
      }
    } catch (err) {
      setError('Une erreur réseau est survenue. Impossible de se connecter.');
      console.error('Erreur de connexion:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && isOpen) {
      onClose();
    }
  }, [isAuthenticated, isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && !isAuthenticated && (
        <motion.div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          {/* Contenu de la modal */}
          <motion.div
            className="bg-white p-6 rounded-lg w-full max-w-sm shadow-xl relative"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Overlay de chargement */}
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 z-50 rounded-lg">
                <div className="flex flex-col items-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
                  <p className="text-gray-700 text-lg">Connexion en cours...</p>
                </div>
              </div>
            )}

            <h2 className="text-2xl font-bold text-blue-300 mb-6 text-center flex items-center justify-center">
              <IconContext.Provider value={{ size: '1.2em', className: 'mr-2' }}>
                <IoLogInOutline />
              </IconContext.Provider>
              Connexion
            </h2>

            {/* Affichage des erreurs de connexion */}
            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
                <strong className="font-bold">Erreur:</strong>
                <span className="block sm:inline"> {error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Champ Numéro de Téléphone */}
              <div>
                <label htmlFor="phoneNumber" className="block text-gray-700 text-sm font-semibold mb-2">
                  Numéro de Téléphone:
                </label>
                <input
                  type="text"
                  id="phoneNumber"
                  name="phoneNumber"
                  value={phoneNumber}
                  onChange={handleChange}
                  className="w-full text-gray-500 p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300"
                  placeholder="Ex: +237 678 90 12 34"
                  required
                  disabled={loading}
                />
              </div>

              {/* Champ Mot de Passe */}
              <div>
                <label htmlFor="password" className="block text-gray-700 text-sm font-semibold mb-2">
                  Mot de Passe:
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={password}
                  onChange={handleChange}
                  className="w-full p-3 border text-gray-500 border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300"
                  placeholder="Votre mot de passe"
                  required
                  disabled={loading}
                />
              </div>

              {/* Boutons d'action */}
              <div className="flex justify-end space-x-4 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 transition duration-200 disabled:opacity-50"
                  disabled={loading}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-300 text-white rounded-md hover:bg-blue-200 transition duration-200 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={loading}
                >
                  {loading ? 'Connexion...' : 'Se Connecter'}
                </button>
              </div>
            </form>

            <p className="mt-6 text-center text-gray-600">
              Pas encore de compte ?{' '}
              <Link href="/register" className="font-medium text-blue-600 hover:text-blue-500" onClick={onClose}>
                S'inscrire ici
              </Link>
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default LoginModal;