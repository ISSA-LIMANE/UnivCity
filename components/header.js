'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { IconContext } from 'react-icons';
import { useRouter } from 'next/navigation';
import { IoMenu, IoPersonCircle, IoSearch } from 'react-icons/io5';
import NavigationModal from './nav-modal';
import LoginModal from './login-modal';
import Image from 'next/image';
import { BASE_ROUTE } from '@/config/routes';

/**
 * Composant d'en-tête de l'application.
 * Inclut le logo, une barre de recherche, un bouton de profil
 * et gère l'affichage d'une modal de navigation.
 * Stylisé avec Tailwind CSS.
 */
export default function Header() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [userProfile, setUserProfile] = useState(null);

  const router = useRouter();

  let reglement = null;


  const loadUserProfile = () => {
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          setUserProfile(userData);
        } catch (e) {
          console.error('Erreur de parsing JSON du profil utilisateur dans le Header :', e);
          localStorage.removeItem('user');
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          setUserProfile(null);
        }
      } else {
        setUserProfile(null);
      }
    }
  };


  useEffect(() => {
    loadUserProfile();
  }, []);

  const toggleModal = () => {
    setIsModalOpen(!isModalOpen);
  };


  const handleProfileClick = () => {
    if (userProfile) {
      // Si l'utilisateur est connecté, redirige vers la page de profil
      router.push('/profile');
    } else {
      // Sinon, ouvre la modal de connexion
      setIsLoginOpen(true);
    }
  };


  const handleLoginSuccess = () => {
    setIsLoginOpen(false);
    loadUserProfile();
  };

  return (
    <header className="flex justify-between items-center p-4 bg-gray-900 text-white shadow-md z-50 w-full" style={{ position: 'fixed', top: 0, height: 70 }}>

      <div className="flex items-center space-x-2">
        <Link href="/" className="flex items-center space-x-2">

          <Image
            src="/img/un-logo.webp"
            alt="Logo Cité Universitaire"
            width={40}
            height={40}
          />
          <span className="text-lg font-semibold">Cité Univ.</span>
        </Link>
      </div>

      {/**Navigations */}
      <div className='flex items-center gap-4'>
        {/**Zone de navigation pour ecran large */}
        <div className='items-center gap-2 hidden md:block'>
          <ul className="flex gap-4 items-center text-sm text-gray-200 hover:text-blue font-semibold">
            <li className='flex items-center'>
              {/* Lien vers la page des notifications */}
              <Link href={`${BASE_ROUTE}/media/fichiers/QUESTIONNAIRE_N.pdf`} className="block hover:text-blue-500 transition duration-200">
                Voir le reglement
              </Link>
            </li>

            <li className='flex items-center'>
              {/* Lien vers la page des notifications */}
              <Link href="/dossier" className="block hover:text-blue-500 transition duration-200">
                Dossiers acceptés
              </Link>
            </li>
            <li className='flex items-center'>
              {/* Lien vers la page de dashboard */}
              <Link href="/profile" className='hover:text-blue-500'>Dashboard</Link>
            </li>
            <li className='flex items-center'>
              {/* Lien vers la page des messages */}
              <Link href="/" className="block hover:text-blue-500 transition duration-200">
                Messages
              </Link>
            </li>
            <li className='flex items-center'>
              {/* Lien vers la page des notifications */}
              <Link href="/" className="block hover:text-blue-500 transition duration-200">
                Notifications
              </Link>
            </li>
          </ul>
        </div>

        {/**Zone de navigation pour ecran trop petits */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => router.push('/search')}
            className="p-2 bg-transparent hover:bg-gray-600 rounded-full transition duration-200"
            aria-label="Rechercher"
          >
            <IconContext.Provider value={{ size: '24px', color: 'skyblue' }}>
              <IoSearch />
            </IconContext.Provider>
          </button>

          {/* Bouton de profil / Connexion */}
          <button
            onClick={handleProfileClick}
            className="p-2 bg-transparent hover:bg-gray-600 rounded-full transition duration-200 flex items-center"
            aria-label={userProfile ? 'Voir le profil' : 'Se connecter'}
          >
            {userProfile && userProfile.profile ? (
              // Si l'utilisateur est connecté et a une photo de profil
              <div className="w-8 h-8 rounded-full overflow-hidden border border-skyblue flex-shrink-0" style={{ borderWidth: 2, borderColor: 'skyblue' }}>
                <Image
                  src={userProfile.profile}
                  alt="Photo de profil"
                  width={40}
                  height={40}
                  className="object-cover w-full h-full"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/img/default-profile.png';
                  }}
                />
              </div>
            ) : userProfile ? (
              // Si l'utilisateur est connecté mais n'a pas de photo de profil
              <>
                <IconContext.Provider value={{ size: '28px', color: 'skyblue' }}>
                  <IoPersonCircle />
                </IconContext.Provider>
                <span className="text-skyblue text-sm font-medium hidden sm:block">
                  {userProfile.username}
                </span>{' '}
                {/* Affiche le username */}
              </>
            ) : (
              // Si l'utilisateur n'est pas connecté
              <IconContext.Provider value={{ size: '24px', color: 'skyblue' }}>
                <IoPersonCircle />
              </IconContext.Provider>
            )}
          </button>

          {/* Bouton du menu de navigation */}
          <button
            onClick={toggleModal}
            className="p-2 bg-transparent hover:bg-gray-600 rounded-full transition duration-200 block md:hidden"
            aria-label="Ouvrir le menu de navigation"
          >
            <IconContext.Provider value={{ size: '28px', color: 'skyblue' }}>
              <IoMenu />
            </IconContext.Provider>
          </button>
        </div>
      </div>

      {/* Modals */}
      <NavigationModal isOpen={isModalOpen} onClose={toggleModal} router={router} />
      <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} onLoginSuccess={handleLoginSuccess} />
    </header>
  );
}