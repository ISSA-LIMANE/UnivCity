'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { IoArrowBackOutline, IoPersonAddOutline, IoSaveOutline } from 'react-icons/io5';
import { IconContext } from 'react-icons';
import MessageBox from '@/components/message-box-mdal';


function RegisterPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    username: '',
    telephone: '',
    email: '',
    first_name: '',
    last_name: '',
    sexe: '',
    date_naissance: '',
    lieu_naissance: '',
    ecole: '',
    niveau_etude: '',
    matricule: '',
    profile: null,
    password: '',
    confirmPassword: '',
  });

  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const [isMessageBoxOpen, setIsMessageBoxOpen] = useState(false);


  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleFileChange = (e) => {
    setFormData((prevData) => ({
      ...prevData,
      profile: e.target.files[0],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (formData.password !== formData.confirmPassword) {
      setMessage({ type: 'error', text: 'Les mots de passe ne correspondent pas.' });
      return;
    }

    setLoading(true);

    const dataToSend = new FormData();


    dataToSend.append('username', formData.username);
    dataToSend.append('telephone', formData.telephone);
    dataToSend.append('email', formData.email);
    dataToSend.append('first_name', formData.first_name)
    dataToSend.append('last_name', formData.last_name)
    dataToSend.append('sexe', formData.sexe);


    if (formData.date_naissance) {
        dataToSend.append('date_naissance', formData.date_naissance);
    } else {
    }
    dataToSend.append('lieu_naissance', formData.lieu_naissance);
    dataToSend.append('ecole', formData.ecole);
    dataToSend.append('niveau_etude', formData.niveau_etude);
    dataToSend.append('matricule', formData.matricule);

    dataToSend.append('password', formData.password);

    
    if (formData.profile) {
      dataToSend.append('profile', formData.profile);
    }


    try {
      const response = await fetch('http://localhost:8000/api/users/', {
        method: 'POST',
        body: dataToSend,
      });

      if (response.ok) {
        const result = await response.json();
        setMessage({ type: 'success', text: 'Compte créé avec succès ! Vous pouvez maintenant vous connecter.' });
        console.log('Inscription réussie :', result);
        setIsMessageBoxOpen(true);
        setFormData({
          username:'',
          telephone:'',
          email: '',
          first_name: '',
          last_name: '',
          sexe: '',
          date_naissance: '',
          lieu_naissance: '',
          ecole: '',
          niveau_etude: '',
          matricule: '',
          profile: null,
          password: '',
          confirmPassword: '',
        });
      } else {
        const errorData = await response.json();
        let errorMessage = 'Erreur lors de la création du compte.';
        if (typeof errorData === 'object' && errorData !== null) {
            if (errorData.detail) {
                errorMessage = errorData.detail;
            } 
            else if (errorData.username) {
                errorMessage = `Nom d'utilisateur: ${errorData.username.join(', ')}`;
            } 
            else if (errorData.email) {
                errorMessage = `Email: ${errorData.email.join(', ')}`;
            } 
            else if (errorData.first_name) {
                errorMessage = `Prénom: ${errorData.first_name.join(', ')}`;
            } 
            else if (errorData.last_name) {
                errorMessage = `Nom: ${errorData.last_name.join(', ')}`;
            } 
            else if (errorData.telephone) {
                errorMessage = `Téléphone: ${errorData.telephone.join(', ')}`;
            } 
            else if (errorData.date_naissance) {
                errorMessage = `Date de naissance: ${errorData.date_naissance.join(', ')}`;
            } 
            else if (errorData.lieu_naissance) {
                errorMessage = `Lieu de Naissance: ${errorData.lieu_naissance.join(', ')}`;
            }
            else if (errorData.ecole) {
                errorMessage = `Ecole: ${errorData.ecole.join(', ')}`;
            } 
            else if (errorData.niveau_etude) {
                errorMessage = `Niveau d'étude: ${errorData.niveau_etude.join(', ')}`;
            }
            else if (errorData.profile) {
                errorMessage = `Photo de profil: ${errorData.profile.join(', ')}`;
            } 
            else if (errorData.password) {
                errorMessage = `Mot de passe: ${errorData.password.join(', ')}`;
            }
            else if (errorData.non_field_errors) {
                errorMessage = errorData.non_field_errors.join('; ');
            }
            else if (Object.keys(errorData).length > 0) {
                errorMessage = Object.entries(errorData).map(([key, value]) =>
                    `${key}: ${Array.isArray(value) ? value.join(', ') : value}`
                ).join('; ');
            }
        }
        setMessage({ type: 'error', text: errorMessage });
        console.error('Erreur d\'inscription (API Response) :', errorData);
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Une erreur réseau est survenue. Veuillez réessayer.' });
      console.error('Erreur réseau lors de l\'inscription :', error);
    } finally {
      setLoading(false);
    }
  };

  const SEX_OPTIONS = [
    { value: '', label: 'Sélectionner le sexe' },
    { value: 'M', label: 'Masculin' },
    { value: 'F', label: 'Féminin' },
    { value: 'A', label: 'Autre' },
  ];

  const STUDY_LEVEL_OPTIONS = [
    { value: '', label: 'Sélectionner le niveau' },
    { value: 'L1', label: 'Licence 1' },
    { value: 'L2', label: 'Licence 2' },
    { value: 'L3', label: 'Licence 3' },
    { value: 'M1', label: 'Master 1' },
    { value: 'M2', label: 'Master 2' },
    { value: 'Doctorat', label: 'Doctorat' },
  ];

  return (
    <div className="min-h-screen bg-gray-100 pb-12">
      <header className="bg-gray-800 shadow-sm py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
          <button
            onClick={() => router.back()}
            className="p-2 mr-4 rounded-full hover:bg-gray-200 transition duration-200"
            aria-label="Retour"
          >
            <IconContext.Provider value={{ size: '1.8em', className: 'text-white' }}>
              <IoArrowBackOutline />
            </IconContext.Provider>
          </button>
          <h1 className="text-2xl font-bold text-white">S'enregistrer</h1>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 relative">

        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 z-50 rounded-lg">
            <div className="flex flex-col items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-t-4 border-blue-500 border-opacity-75 mb-4"></div> {/* Corrigé animate-spin-slow */}
              <p className="text-gray-700 text-lg">Veuillez patienter...</p>
            </div>
          </div>
        )}

        <div className="bg-white p-8 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
            <IconContext.Provider value={{ size: '1.5em', className: 'mr-2 text-blue-300' }}>
              <IoPersonAddOutline />
            </IconContext.Provider>
            Infos personnelles
          </h2>

          {message.text && (
            <div className={`p-3 mb-4 rounded-md ${
              message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-gray-700">Username:</label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  className="mt-1 block w-full text-gray-800 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                  required
                  disabled={loading}
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email:</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="mt-1 block w-full text-gray-800 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                 
                  disabled={loading}
                />
              </div>

              <div>
                <label htmlFor="last_name" className="block text-sm font-medium text-gray-700">Nom:</label>
                <input
                  type="text"
                  id="last_name"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleChange}
                  className="mt-1 block w-full text-gray-800 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                  required
                  disabled={loading}
                />
              </div>
              <div>
                <label htmlFor="first_name" className="block text-sm font-medium text-gray-700">Prénom:</label>
                <input
                  type="text"
                  id="first_name"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  className="mt-1 block w-full text-gray-800 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="telephone" className="block text-sm font-medium text-gray-700">Téléphone:</label>
                <input
                  type="text"
                  id="telephone"
                  name="telephone"
                  value={formData.telephone}
                  onChange={handleChange}
                  className="mt-1 block w-full text-gray-800 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                  required
                  disabled={loading}
                />
              </div>
              <div>
                <label htmlFor="sexe" className="block text-sm font-medium text-gray-700">Sexe:</label>
                <select
                  id="sexe"
                  name="sexe"
                  value={formData.sexe}
                  onChange={handleChange}
                  className="mt-1 block w-full text-gray-800 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                  required
                  disabled={loading}
                >
                  {SEX_OPTIONS.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="date_naissance" className="block text-sm font-medium text-gray-700">Date de Naissance:</label>
                <input
                  type="date"
                  id="date_naissance"
                  name="date_naissance"
                  value={formData.date_naissance}
                  onChange={handleChange}
                  className="mt-1 block w-full text-gray-800 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                  disabled={loading}
                />
              </div>

              <div>
                <label htmlFor="lieu_naissance" className="block text-sm font-medium text-gray-700">Lieu de Naissance:</label>
                <input
                  type="text"
                  id="lieu_naissance"
                  name="lieu_naissance"
                  value={formData.lieu_naissance}
                  onChange={handleChange}
                  className="mt-1 block w-full text-gray-800 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                  required
                  disabled={loading}
                />
              </div>

              <div>
                <label htmlFor="ecole" className="block text-sm font-medium text-gray-700">Ecole:</label>
                <input
                  type="text"
                  id="ecole"
                  name="ecole"
                  value={formData.ecole}
                  onChange={handleChange}
                  className="mt-1 block w-full text-gray-800 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                  required
                  disabled={loading}
                />
              </div>

              <div>
                <label htmlFor="" className="block text-sm font-medium text-gray-700">Niveau:</label>
                <select
                  id="niveau_etude"
                  name="niveau_etude"
                  value={formData.niveau_etude}
                  onChange={handleChange}
                  className="mt-1 block w-full text-gray-800 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                  required
                  disabled={loading}
                >
                  {STUDY_LEVEL_OPTIONS.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div>
              <div>
                <label htmlFor="matricule" className="block text-sm font-medium text-gray-700">Matricule:</label>
                <input
                  type="text"
                  id="matricule"
                  name="matricule"
                  value={formData.matricule}
                  onChange={handleChange}
                  className="mt-1 block w-full text-gray-800 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label htmlFor="profile" className="block text-sm font-medium text-gray-700">Photo de Profil (JPEG/PNG):</label>
              <input
                type="file"
                id="profile"
                name="profile" 
                accept="image/jpeg,image/png"
                onChange={handleFileChange}
                className="mt-1 block w-full text-gray-800 text-gray-700 bg-gray-50 p-2 border border-gray-300 rounded-md file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-400 hover:file:bg-blue-100"
                disabled={loading}
              />
              {formData.profile && (
                <p className="mt-2 text-sm text-gray-600">Fichier sélectionné: {formData.profile.name}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">Mot de passe:</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="mt-1 block w-full text-gray-800 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                  required
                  disabled={loading}
                />
              </div>
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">Confirmer le mot de passe:</label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="mt-1 block w-full text-gray-800 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
                  required
                  disabled={loading}
                />
              </div>
            </div>
            

            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-300 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <IconContext.Provider value={{ size: '1.2em', className: 'mr-2' }}>
                  <IoSaveOutline />
                </IconContext.Provider>
                {loading ? 'Création en cours...' : 'Créer mon compte'}
              </button>
            </div>
          </form>

          <p className="mt-6 text-center text-gray-600">
            Vous avez déjà un compte ?{' '}
            <Link href="/" className="font-medium text-blue-400 hover:text-blue-500">
              Connectez-vous ici
            </Link>
          </p>
        </div>
      </div>
      <MessageBox isOpen={isMessageBoxOpen} onClose={()=>setIsMessageBoxOpen(false)}/>
    </div>
  );
}

export default RegisterPage;