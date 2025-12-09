'use client';

import React, { useState } from 'react';
import { IoSend } from 'react-icons/io5';
import { IconContext } from 'react-icons';


function MessageBox({ onMessageSent }) {
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);


    if (typeof window === 'undefined') {
      setError("Impossible d'envoyer le message : environnement non supporté (localStorage non disponible).");
      setLoading(false);
      return;
    }

    const accessToken = localStorage.getItem('accessToken');
    const storedUser = localStorage.getItem('user');

 
    if (!accessToken || !storedUser) {
      setError("Vous devez être connecté(e) pour envoyer un message.");
      setLoading(false);
      return;
    }

    let userId = null;
    try {
      const userData = JSON.parse(storedUser);
      userId = userData.id;
      if (!userId) {
        throw new Error("ID utilisateur non trouvé dans les données de l'utilisateur stockées.");
      }
    } catch (e) {
      setError("Erreur lors de la lecture de vos informations utilisateur. Veuillez vous reconnecter.");
      console.error("Erreur de parsing des données utilisateur :", e);
      setLoading(false);
      return;
    }

    const messageData = {
      sender: userId,
      subject: subject,
      content: content,
    };

    try {
      const response = await fetch('http://127.0.0.1:8000/messages/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify(messageData),
      });

      if (response.ok) {
        const result = await response.json();
        setSuccess("Votre message a été envoyé avec succès !");
        setSubject(''); 
        setContent('');
        if (onMessageSent) {
          onMessageSent(result);
        }
      } else {
        const errorData = await response.json();
        let errorMessage = "Échec de l'envoi du message.";
        if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (Object.keys(errorData).length > 0) {
          errorMessage = Object.entries(errorData)
            .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
            .join('; ');
        }
        setError(errorMessage);
        console.error("Erreur API lors de l'envoi du message :", errorData);
      }
    } catch (err) {
    
      setError("Une erreur réseau est survenue. Veuillez vérifier votre connexion.");
      console.error("Erreur réseau/générale lors de l'envoi du message :", err);
    } finally {
      setLoading(false);
    }
  };

  return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">Contactez-nous</h2>
        <p className="text-lg text-gray-600 mb-10 text-center">
          Envoyez-nous un message et nous vous répondrons dans les plus brefs délais.
        </p>

        <div className="bg-white p-6 rounded-lg shadow-xl">
          
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
              <strong className="font-bold">Erreur :</strong>
              <span className="block sm:inline"> {error}</span>
            </div>
          )}

          {success && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4" role="alert">
              <strong className="font-bold">Succès :</strong>
              <span className="block sm:inline"> {success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
                Objet :
              </label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3"
                placeholder="Ex: Problème de connexion, Suggestion..."
                required
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1">
                Contenu :
              </label>
              <textarea
                id="content"
                name="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows="7"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3"
                placeholder="Décrivez votre message en détail..."
                required
                disabled={loading}
              ></textarea>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Envoi en cours...
                  </span>
                ) : (
                  <>
                    <IconContext.Provider value={{ size: '1.2em', className: 'mr-2' }}>
                      <IoSend />
                    </IconContext.Provider>
                    Envoyer le message
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
  );
}

export default MessageBox