'use client'
import React, { useEffect, useState, useMemo } from 'react';
import { IoSearchOutline, IoOptionsOutline } from 'react-icons/io5';
import ReservationModal from './reserv-modal';
import axios from 'axios';
import { BASE_ROUTE } from '@/config/routes';

/**
 * Formate une date au format DD/MM/YYYY
 */
const formatDate = (dateString) => {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-');
  return `${day}/${month}/${year}`;
};

/**
 * Composant Hero. Affiche une barre de recherche, des statistiques 
 * et gère les délais de candidature.
 */

function Hero() {
  const [isReservationModalOpen, setIsReservationModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [delaisData, setDelaisData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /**
   * Charge les données de délais et de statistiques globales depuis l'API.
   */
  const loadDelais = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${BASE_ROUTE}/api/delais/`);

      if (response.status === 200 && response.data?.length > 0) {
        setDelaisData(response.data[0]);
      } else {
        setDelaisData(null);
      }
    } catch (err) {
      console.error("Erreur lors du chargement des délais/statistiques:", err);
      setError("Impossible de charger les données de l'API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDelais();
  }, []);

  // Extraction des données
  const { date_debut, date_fin, statistiques_globales } = delaisData || {};
  const chambresDisponibles = statistiques_globales?.chambres_disponibles || 0;

  /**
   * Vérifie si le délai de candidature est dépassé.
   */
  const isDeadlinePassed = useMemo(() => {
    if (!date_fin) return false;
    const deadlineDate = new Date(date_fin);
    deadlineDate.setDate(deadlineDate.getDate() + 1);
    return new Date() >= deadlineDate;
  }, [date_fin]);

  // --- Handlers ---

  const handleOpenReservationModal = () => {
    if (!isDeadlinePassed) {
      setIsReservationModalOpen(true);
    } else {
      alert("Le délai de candidature est dépassé.");
    }
  };

  const handleCloseReservationModal = () => setIsReservationModalOpen(false);

  const handleToggleFilterModal = () => {
    setIsFilterModalOpen(!isFilterModalOpen);
  };

  const handleSearch = () => {
    console.log("Lancement de la recherche pour:", searchTerm);
  };

  const handleReservationSubmit = ({ engagement, documents }) => {
    console.log("Données de réservation soumises:", { engagement, documents });
    alert("Demande de réservation soumise ! (Voir console pour les données)");
  };

  return (
    <div id='hero' className="text-center z-0 pt-16 pb-20 bg-gray-900 min-h-[300px] bg-fixed">
      <div id='container' className="flex h-full flex-col justify-center items-center px-4 md:px-8 bg-fixed">
        <div className="w-full items-center md:w-10/12 lg:w-8/12">
          <p className="text-gray-900 mb-8 lg:mb-10 text-lg mt-28">
            Réservez votre chambre à la cité universitaire de l'Université de Ngaoundéré en toute simplicité.
          </p>

          {/* BARRE DE RECHERCHE ET FILTRES */}
          <div className="flex w-full max-w-xl mx-auto mb-10 shadow-xl rounded-lg overflow-hidden border-2 border-yellow-500">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher par désignation, capacité, ou bâtiment..."
              className="flex-grow p-4 text-gray-900 border-none focus:ring-0 focus:outline-none"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />

            <button
              onClick={handleToggleFilterModal}
              className="flex items-center justify-center px-4 text-white hover:bg-gray-700 transition duration-200"
              aria-label="Afficher les options de filtre"
            >
              <IoOptionsOutline size={24} />
            </button>

            <button
              onClick={handleSearch}
              className="flex items-center justify-center px-8 bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold transition duration-200"
              aria-label="Lancer la recherche"
            >
              <IoSearchOutline size={24} />
            </button>
          </div>

          {/* STATISTIQUES ET DÉLAIS */}
          <div className="md:flex-row justify-center items-center mb-8">
            {/* Délai de Candidature */}
            <div className={`px-3 pb-4 justify-start flex flex-col items-center rounded-md font-bold shadow-md text-white
                ${isDeadlinePassed ? 'bg-red-700' : 'bg-gray-600'}`
            }>
              {/* Chambres Disponibles */}
              <div className='px-3 py-1 mb-2 rounded-md max-w-[250px] bg-gray-400 text-gray-900 text-xs font-bold shadow-md mt-4'>
                Chambres Disponibles: {chambresDisponibles}
              </div>
              <p className="italic text-gray-300">{loading && "Chargement des délais..."}
                {error && "Erreur API"}
                {!loading && !error && (
                  isDeadlinePassed
                    ? "Délai de candidature DÉPASSÉ"
                    : date_debut && date_fin
                      ? `Du ${formatDate(date_debut)} au ${formatDate(date_fin)}`
                      : "Délai non défini"
                )}</p>
            </div>
          </div>

          {/* Bouton de Demande de Réservation */}
          <button
            onClick={handleOpenReservationModal}
            disabled={isDeadlinePassed}
            className={`font-bold py-3 px-8 rounded-full shadow-lg hover:shadow-xl transition duration-300 ease-in-out border-2 border-yellow-500
              ${isDeadlinePassed
                ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                : 'bg-gray-900 hover:bg-yellow-500 text-white hover:text-gray-900'
              }`
            }
          >
            {isDeadlinePassed ? "Délai Dépassé" : "Soumettre ma reservation"}
          </button>
        </div>
      </div>

      {/* Modals */}
      <ReservationModal
        isOpen={isReservationModalOpen}
        onClose={handleCloseReservationModal}
        onSubmit={handleReservationSubmit}
      />
    </div>
  );
}

export default Hero;