'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

// importation des composants
import MessageBox from './message-box-mdal';

function ReservationModal({ isOpen, onClose}) {
  const [engagement, setEngagement] = useState('');
  const [documents, setDocuments] = useState(null);

  const [isSuccesMsgBoxOppened, setIsSuccesMsgBoxOppened] = useState(false);
  const [msg, setMsg] = useState("");

  const handleEngagementChange = (e) => {
    setEngagement(e.target.value);
  };

  const handleFileChange = (e) => {
    setDocuments(e.target.files[0]);
  };


  const handleSubmit = async (e) => {
    const storedUser = localStorage.getItem('user');
    try{
      const user = JSON.parse(storedUser);
      const dataToSubmit = new FormData();

      dataToSubmit.append("documents", documents);
      dataToSubmit.append("etudiant_object", user?.id);
      console.log("DONNEES A ENVOYER",  dataToSubmit, "user id", user);
  
      const response = await axios.post("http://127.0.0.1:8000/api/dossiers/", dataToSubmit);

      if(response?.status===201){
        setMsg("Votre candidature a été bien prise en compte...");
      }
      else{
        console.log(response.status);
        alert("Echec de depot de dossier, veuillez réessayer plus tard, merci !");
        setMsg("Echec de depot de dossier, veuillez réessayer plus tard, merci !");
      }
    }
    catch(error){
      console.log("Errorrrrrrrrr "+e);
    }
    finally{

    }
    setIsSuccesMsgBoxOppened(true);
    
    onClose();
    setEngagement('');
    setDocuments(null);
  };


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
            className="bg-white p-6 rounded-lg w-full max-w-lg shadow-xl overflow-y-auto max-h-[90vh]"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold text-blue-300 mb-6 text-center">
              Demande de Réservation de Chambre
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Champ d'engagement */}
              <div>
                <label htmlFor="engagement" className="block text-gray-700 text-sm font-semibold mb-2">
                  Votre engagement à respecter le règlement intérieur de la cité universitaire :
                </label>
                <textarea
                  id="engagement"
                  rows="5"
                  className="w-full p-3 border text-gray-800 border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300"
                  placeholder="J'atteste par la présente formulaire que je m'engage à respecter scrupuleusement l'ensemble des règlements intérieurs de la cité universitaire..."
                  value={engagement}
                  onChange={handleEngagementChange}
                  required
                ></textarea>
              </div>

              {/* Champ de téléchargement de fichiers PDF */}
              <div>
                <label htmlFor="documents" className="block text-gray-700 text-sm font-semibold mb-2">
                  Télécharger vos documents (Acte de naissance, CNI, etc.) au format PDF :
                </label>
                <input
                  type="file"
                  id="documents"
                  className="w-full text-gray-700 bg-gray-50 p-3 border border-gray-300 rounded-md file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-400 hover:file:bg-blue-100"
                  accept=".pdf"
                  onChange={handleFileChange}
                  required
                />
                {documents && documents.length > 0 && (
                  <div className="mt-2 text-sm text-gray-600">
                  </div>
                )}
              </div>

              {/* Boutons d'action */}
              <div className="flex justify-end space-x-4 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 transition duration-200"
                >
                  Annuler
                </button>
                <button
                  onClick={()=>handleSubmit()}
                  type="submit"
                  className="px-6 py-2 bg-blue-300 text-white rounded-md hover:bg-blue-200 transition duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Soumettre la Réservation
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
      {
        isSuccesMsgBoxOppened && <MessageBox isOpen={isSuccesMsgBoxOppened} message={msg}/>
      }
    </AnimatePresence>
  );
}

export default ReservationModal;