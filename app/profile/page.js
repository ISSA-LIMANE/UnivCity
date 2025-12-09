'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  IoArrowBackOutline,
  IoDocumentTextOutline,
  IoPencilOutline,
  IoSaveOutline,
  IoLogInOutline,
  IoLogOutOutline,
  IoCloudUploadOutline,
} from 'react-icons/io5';
import { IconContext } from 'react-icons';
import LoginModal from '@/components/login-modal';
import axios from 'axios';
import { BASE_ROUTE } from '@/config/routes';
function ProfilePage() {
  const router = useRouter();

  const [userProfile, setUserProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState(null);

  const [dossierStatus, setDossierStatus] = useState(null);
  const [loadingDossier, setLoadingDossier] = useState(true);
  const [dossierError, setDossierError] = useState(null);
  const [isEditingDossier, setIsEditingDossier] = useState(false);
  const [editableDossierData, setEditableDossierData] = useState(null);
  const [dossierFile, setDossierFile] = useState(null); // State for the new file upload

  const [isEditing, setIsEditing] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Function to load user profile from localStorage
  const loadUserProfile = () => {
    setLoadingProfile(true);
    setProfileError(null);
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          setUserProfile({
            id: userData.id,
            firstName: userData.first_name || '',
            lastName: userData.last_name || '',
            email: userData.email || '',
            telephone: userData.telephone || '',
            bio: userData.bio || 'Non renseigné',
            username: userData.username || '',
            sexe: userData.sexe || '',
            date_naissance: userData.date_naissance || '',
            ecole: userData.ecole || '',
            niveau_etude: userData.niveau_etude || '',
            matricule: userData.matricule || '',
            profileImage: userData.profile || '/img/default-profile.png', // Fallback for profile image
          });
          setIsLoginModalOpen(false);
        } catch (e) {
          console.error('Erreur de parsing JSON du profil utilisateur :', e);
          setProfileError(
            'Erreur de chargement du profil. Veuillez vous reconnecter.'
          );
          localStorage.removeItem('user');
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          setUserProfile(null);
        }
      } else {
        setUserProfile(null);
        setProfileError("Vous n'êtes pas connecté.");
      }
    }
    setLoadingProfile(false);
  };

  // Function to load dossier data from the backend
  const loadDossier = async () => {
    setLoadingDossier(true);
    setDossierError(null);
    if (typeof window !== 'undefined' && userProfile && userProfile.id) {
      try {
        const accessToken = localStorage.getItem('accessToken');
        if (!accessToken) {
          setDossierError("Vous n'êtes pas authentifié pour voir le dossier.");
          setLoadingDossier(false);
          return;
        }

        const response = await axios.get(
          BASE_ROUTE + `/api/users/${userProfile.id}/dossier/`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

        if (response.status === 200) {
          setDossierStatus(response.data);
          setEditableDossierData(response.data); // Initialize editable data
          console.log("DOSSIER DATA : ", response.data);
        }
      } catch (error) {
        console.error('Erreur lors du chargement du dossier :', error);
        if (error.response) {
          if (error.response.status === 404) {
            setDossierError(
              error.response.data.detail ||
              'Aucun dossier trouvé pour cet utilisateur.'
            );
            setDossierStatus(null); // Ensure dossier status is null if not found
          } else if (error.response.status === 401 || error.response.status === 403) {
            setDossierError("Accès non autorisé au dossier. Veuillez vous reconnecter.");
            localStorage.removeItem('user');
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            setUserProfile(null);
          } else {
            setDossierError(
              error.response.data.detail ||
              'Erreur du serveur lors du chargement du dossier.'
            );
          }
        } else {
          setDossierError(
            'Erreur réseau lors du chargement du dossier. Veuillez vérifier votre connexion.'
          );
        }
      } finally {
        setLoadingDossier(false);
      }
    } else if (!userProfile) {
      setLoadingDossier(false);
      setDossierStatus(null);
    }
  };

  // Effect hook to load profile on component mount
  useEffect(() => {
    loadUserProfile();
  }, []);

  // Effect hook to load dossier when userProfile is available or changes
  useEffect(() => {
    if (userProfile && userProfile.id) {
      loadDossier();
    } else {
      setLoadingDossier(false);
      setDossierStatus(null);
      setEditableDossierData(null);
    }
  }, [userProfile?.id]);

  // Handler for profile changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setUserProfile((prevProfile) => ({
      ...prevProfile,
      [name]: value,
    }));
  };

  // Handler for dossier changes (for editable fields)
  const handleDossierChange = (e) => {
    const { name, value } = e.target;
    setEditableDossierData((prevDossier) => ({
      ...prevDossier,
      [name]: value,
    }));
  };

  // Handler for file input change
  const handleFileChange = (e) => {
    setDossierFile(e.target.files[0]);
  };

  // Function to save profile updates
  const handleSaveProfile = async () => {
    setLoadingProfile(true);
    setProfileError(null);
    try {
      const accessToken = localStorage.getItem('accessToken');
      if (!accessToken) {
        setProfileError("Vous n'êtes pas connecté. Veuillez vous reconnecter.");
        setLoadingProfile(false);
        return;
      }

      const userId = userProfile.id;

      const updatedData = {
        first_name: userProfile.firstName,
        last_name: userProfile.lastName,
        email: userProfile.email,
        telephone: userProfile.telephone,
        bio: userProfile.bio,
        sexe: userProfile.sexe,
        date_naissance: userProfile.date_naissance,
        // lieu_naissance: userProfile.lieu_naissance, // Uncomment if present in your userProfile
        ecole: userProfile.ecole,
        matricule: userProfile.matricule,
        niveau_etude: userProfile.niveau_etude,
      };

      const response = await fetch(BASE_ROUTE + `/api/users/${userId}/`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify(updatedData),
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('user', JSON.stringify(data));
        setUserProfile({
          id: data.id,
          firstName: data.first_name || '',
          lastName: data.last_name || '',
          email: data.email || '',
          telephone: data.telephone || '',
          bio: data.bio || 'Non renseigné',
          username: data.username || '',
          sexe: data.sexe || '',
          date_naissance: data.date_naissance || '',
          matricule: data.matricule || '',
          profileImage: data.profile || '/img/default-profile.png',
          niveau_etude: data.niveau_etude || '',
        });
        setIsEditing(false);
        alert('Profil mis à jour avec succès !');
      } else {
        const errorData = await response.json();
        let errorMessage = 'Erreur lors de la mise à jour du profil.';
        if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (Object.keys(errorData).length > 0) {
          errorMessage = Object.entries(errorData).map(([key, value]) =>
            `${key}: ${Array.isArray(value) ? value.join(', ') : value}`
          ).join('; ');
        }
        setProfileError(errorMessage);
        alert(`Erreur: ${errorMessage}`);
      }
    } catch (err) {
      setProfileError('Une erreur réseau est survenue. Impossible de mettre à jour le profil.');
      console.error('Erreur de mise à jour du profil:', err);
      alert('Une erreur réseau est survenue. Impossible de mettre à jour le profil.');
    } finally {
      setLoadingProfile(false);
    }
  };

  // Function to save dossier updates
  const handleSaveDossier = async () => {
    setLoadingDossier(true); // Indicate that saving is in progress for dossier
    setDossierError(null); // Clear any previous dossier errors
    try {
      const accessToken = localStorage.getItem('accessToken');
      if (!accessToken) {
        setDossierError("Vous n'êtes pas connecté. Veuillez vous reconnecter.");
        setLoadingDossier(false);
        return;
      }

      if (!dossierStatus || !dossierStatus.id) {
        setDossierError("Impossible de mettre à jour un dossier non existant.");
        setLoadingDossier(false);
        return;
      }

      const dossierId = dossierStatus.id;
      const formData = new FormData();


      if (dossierFile) {
        formData.append('documents', dossierFile);
      } else {
      }

      const response = await axios.put(
        BASE_ROUTE + `/api/dossiers/${dossierId}/`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.status === 200) {
        setDossierStatus(response.data); // Update the main dossier state with new data
        setEditableDossierData(response.data); // Update editable data too
        setIsEditingDossier(false); // Exit editing mode
        setDossierFile(null); // Clear the file input state
        alert('Dossier mis à jour avec succès !');
      } else {
        // This block might not be hit directly with axios for non-2xx statuses,
        // as axios throws errors for them. Error handling is in the catch block.
      }
    } catch (err) {
      console.error('Erreur de mise à jour du dossier:', err);
      if (err.response) {
        let errorMessage = 'Erreur lors de la mise à jour du dossier.';
        if (err.response.data.detail) {
          errorMessage = err.response.data.detail;
        } else if (Object.keys(err.response.data).length > 0) {
          errorMessage = Object.entries(err.response.data).map(([key, value]) =>
            `${key}: ${Array.isArray(value) ? value.join(', ') : value}`
          ).join('; ');
        }
        setDossierError(errorMessage);
        alert(`Erreur: ${errorMessage}`);
      } else {
        setDossierError('Une erreur réseau est survenue. Impossible de mettre à jour le dossier.');
        alert('Une erreur réseau est survenue. Impossible de mettre à jour le dossier.');
      }
    } finally {
      setLoadingDossier(false);
    }
  };

  const handleLoginSuccess = () => {
    setIsLoginModalOpen(false);
    loadUserProfile();
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setUserProfile(null);
    setDossierStatus(null);
    setDossierError(null);
    alert('Vous avez été déconnecté.');
    router.push('/');
  };

  // --- Render Logic for Loading/Not Logged In ---
  if (loadingProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
        <p className="ml-4 text-lg text-gray-700">Chargement du profil...</p>
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-4">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Accès Refusé</h1>
        <p className="text-lg text-gray-600 text-center mb-8">
          {profileError || 'Vous devez être connecté pour accéder à cette page.'}
        </p>
        <button
          onClick={() => setIsLoginModalOpen(true)}
          className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-200"
        >
          <IconContext.Provider value={{ size: '1.5em', className: 'mr-2' }}>
            <IoLogInOutline />
          </IconContext.Provider>
          Se connecter
        </button>
        <LoginModal
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      </div>
    );
  }

  // --- Main Profile Page Render ---
  return (
    <div className="min-h-screen bg-gray-100 pb-12">
      <header className="bg-gray-800 shadow-sm py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center">
            <button
              onClick={() => router.push('/')}
              className="p-2 mr-4 rounded-full hover:bg-gray-700 transition duration-200"
              aria-label="Retour à l'accueil"
            >
              <IconContext.Provider value={{ size: '1.8em', className: 'text-white' }}>
                <IoArrowBackOutline />
              </IconContext.Provider>
            </button>
            <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          </div>
          {userProfile && (
            <button
              onClick={handleLogout}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition duration-200"
            >
              <IconContext.Provider value={{ size: '1.2em', className: 'mr-2' }}>
                <IoLogOutOutline />
              </IconContext.Provider>
              Déconnexion
            </button>
          )}
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* User Profile Section */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
              <img
                src={userProfile.profileImage}
                alt="Photo de profil"
                className="w-12 h-12 rounded-full object-cover mr-3 border-2 border-blue-300"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/img/default-profile.png';
                }}
              />
              {userProfile.username || 'Mon Profil'}
            </h2>
            {profileError && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
                <strong className="font-bold">Erreur :</strong>
                <span className="block sm:inline"> {profileError}</span>
              </div>
            )}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Nom Complet:</label>
                {isEditing ? (
                  <div className="flex space-x-2 mt-1">
                    <input
                      type="text"
                      name="firstName"
                      value={userProfile.firstName}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                      placeholder="Prénom"
                    />
                    <input
                      type="text"
                      name="lastName"
                      value={userProfile.lastName}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                      placeholder="Nom"
                    />
                  </div>
                ) : (
                  <p className="mt-1 text-gray-900">{userProfile.firstName} {userProfile.lastName}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Email:</label>
                {isEditing ? (
                  <input
                    type="email"
                    name="email"
                    value={userProfile.email}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                  />
                ) : (
                  <p className="mt-1 text-gray-900">{userProfile.email}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Téléphone:</label>
                {isEditing ? (
                  <input
                    type="tel"
                    name="telephone"
                    value={userProfile.telephone}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                  />
                ) : (
                  <p className="mt-1 text-gray-900">{userProfile.telephone}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Nom d'utilisateur:</label>
                <p className="mt-1 text-gray-900">{userProfile.username}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Sexe:</label>
                {isEditing ? (
                  <select
                    name="sexe"
                    value={userProfile.sexe}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                  >
                    <option value="">Sélectionner</option>
                    <option value="M">Masculin</option>
                    <option value="F">Féminin</option>
                  </select>
                ) : (
                  <p className="mt-1 text-gray-900">
                    {userProfile.sexe === 'M'
                      ? 'Masculin'
                      : userProfile.sexe === 'F'
                        ? 'Féminin'
                        : 'Non renseigné'}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Date de Naissance:</label>
                {isEditing ? (
                  <input
                    type="date"
                    name="date_naissance"
                    value={userProfile.date_naissance}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                  />
                ) : (
                  <p className="mt-1 text-gray-900">
                    {userProfile.date_naissance || 'Non renseignée'}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Matricule:</label>
                <p className="mt-1 text-gray-900">{userProfile.matricule || 'Non renseigné'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Niveau d'étude:</label>
                {isEditing ? (
                  <input
                    type="text"
                    name="niveau_etude"
                    value={userProfile.niveau_etude}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                  />
                ) : (
                  <p className="mt-1 text-gray-900">{userProfile.niveau_etude || 'Non renseigné'}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Bio:</label>
                {isEditing ? (
                  <textarea
                    name="bio"
                    value={userProfile.bio}
                    onChange={handleChange}
                    rows="3"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                  ></textarea>
                ) : (
                  <p className="mt-1 text-gray-900">{userProfile.bio || 'Non renseigné'}</p>
                )}
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              {isEditing ? (
                <button
                  onClick={handleSaveProfile}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-gray-800 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition duration-200"
                >
                  <IconContext.Provider value={{ size: '1.2em', className: 'mr-2' }}>
                    <IoSaveOutline />
                  </IconContext.Provider>
                  Sauvegarder
                </button>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-gray-800 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-200"
                >
                  <IconContext.Provider value={{ size: '1.2em', className: 'mr-2' }}>
                    <IoPencilOutline />
                  </IconContext.Provider>
                  Modifier le profil
                </button>
              )}
            </div>
          </div>

          {/* Section État du Dossier de Réservation */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
              <IconContext.Provider value={{ size: '1.2em', className: 'mr-2 text-gray-800' }}>
                <IoDocumentTextOutline />
              </IconContext.Provider>
              Mon dossier de réservation
            </h2>
            {loadingDossier ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                <p className="ml-4 text-gray-700">Chargement du dossier...</p>
              </div>
            ) : dossierError ? (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
                <strong className="font-bold">Erreur :</strong>
                <span className="block sm:inline"> {dossierError}</span>
              </div>
            ) : !dossierStatus ? (
              <div className="space-y-3">
                <p className="text-gray-700">
                  <span className="font-medium">Statut :</span>{' '}
                  <span className="font-bold text-gray-500">
                    Non soumise
                  </span>
                </p>
                <p className="text-gray-700">
                  <span className="font-medium">Détails :</span> Aucun dossier de réservation trouvé.
                </p>
                <div className="mt-6">
                  <Link href="/reserver" className="inline-block px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-200">
                    Soumettre une nouvelle réservation
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Editable/Display fields for Dossier */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">Statut:</label>
                  <p className="mt-1 text-gray-900">
                    <span className={`font-bold ${dossierStatus.statut === true ? 'text-green-600' :
                      dossierStatus.statut === false ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                      {dossierStatus.statut === false ? 'En cours de traitement' : 'Dossier pris en compte'}
                    </span>
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Numéro de chambre:</label>
                  <p className="mt-1 text-gray-900">{dossierStatus.room_number || 'Non attribuée'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Bloc attribué:</label>
                  <p className="mt-1 text-gray-900">{dossierStatus.bloc_name || 'Non attribué'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Date de soumission:</label>
                  <p className="mt-1 text-gray-900">{dossierStatus.date_candidature || 'Non disponible'}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Document joint:</label>
                  {isEditingDossier ? (
                    <>
                      <input
                        type="file"
                        name="documents"
                        onChange={handleFileChange}
                        className="mt-1 block w-full text-sm text-gray-500
                                file:mr-4 file:py-2 file:px-4
                                file:rounded-md file:border-0
                                file:text-sm file:font-semibold
                                file:bg-blue-50 file:text-blue-700
                                hover:file:bg-blue-100"
                      />
                      {dossierStatus.documents && (
                        <p className="text-xs text-gray-500 mt-1">Fichier actuel: <a href={`http://127.0.0.1:8000/${dossierStatus.documents}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Ouvrir</a></p>
                      )}
                    </>
                  ) : (
                    <p className="mt-1 text-gray-900">
                      {dossierStatus.documents ? (
                        <a href={`http://127.0.0.1:8000${dossierStatus.documents}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline inline-flex items-center">
                          <IconContext.Provider value={{ size: '1.2em', className: 'mr-1' }}>
                            <IoDocumentTextOutline />
                          </IconContext.Provider>
                          Ouvrir le document
                        </a>
                      ) : (
                        'Aucun document joint'
                      )}
                    </p>
                  )}
                </div>

                {/* Edit/Save buttons for Dossier */}
                <div className="mt-6 flex justify-end">
                  {isEditingDossier ? (
                    <button
                      onClick={handleSaveDossier}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-gray-800 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition duration-200"
                    >
                      <IconContext.Provider value={{ size: '1.2em', className: 'mr-2' }}>
                        <IoSaveOutline />
                      </IconContext.Provider>
                      Sauvegarder le dossier
                    </button>
                  ) : (
                    <button
                      onClick={() => setIsEditingDossier(true)}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-gray-800 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-200"
                    >
                      <IconContext.Provider value={{ size: '1.2em', className: 'mr-2' }}>
                        <IoPencilOutline />
                      </IconContext.Provider>
                      Modifier le dossier
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;