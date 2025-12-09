'use client';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  IoChevronDown, IoChevronUp, IoBedOutline, IoHomeOutline, IoPeopleOutline,
  IoPricetagsOutline, IoCloseOutline, IoImagesOutline,
  IoEye,
  IoEyeOff
} from 'react-icons/io5';
import Image from 'next/image';
// NOTE: Assurez-vous que le chemin vers BASE_ROUTE est correct dans votre projet.
import { BASE_ROUTE } from '@/config/routes';

// ----------------------------------------------------------------------
// --- COMPOSANT : Modale d'Affichage d'Image en Plein Écran (Zoom) ---
// ----------------------------------------------------------------------
function ImageModal({ isOpen, imageUrl, onClose, altText }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black bg-opacity-90 flex justify-center items-center p-4"
      onClick={onClose}
    >
      <div
        className="relative bg-white p-2 rounded-lg max-w-4xl max-h-[90%] w-full h-full md:w-4/5 md:h-4/5 overflow-hidden shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-gray-800 text-white rounded-full p-2 hover:bg-red-600 transition duration-200"
          aria-label="Fermer"
        >
          <IoCloseOutline size={24} />
        </button>

        <div className="relative w-full h-full">
          <Image
            src={imageUrl}
            alt={altText || "Image en plein écran"}
            layout="fill"
            objectFit="contain"
            className="rounded-md"
            // 💡 IMPORTANT: Pour les images externes, le domaine doit être configuré dans next.config.js
            unoptimized={true} // Peut être utilisé pour ignorer les optimisations si l'API est locale
          />
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------
// --- COMPOSANT : Item d'une Chambre ---
// ----------------------------------------------------------------------
function ChambreItem({ chambre, onOpenImageModal }) {
  const isAvailable = !chambre.statut;
  // 💡 Vérification que l'URL existe et n'est pas vide
  const isImageExist = chambre.image_url && chambre.image_url.length > 0;

  // Utiliser directement l'URL complète fournie par Django
  const chambreImageUrl = isImageExist
    ? chambre.image_url
    : '/img/default_chambre.jpg';

  const handleOpenChambreImage = (e) => {
    if (!isImageExist) return; // Ne fait rien si l'image n'existe pas
    e.stopPropagation();
    onOpenImageModal(chambreImageUrl, `Chambre ${chambre.designation}`);
  };

  return (
    <div className={`relative p-3 rounded-lg flex justify-between items-center ${isAvailable ? 'bg-blue-100 border-blue-300' : 'bg-yellow-100 border-yellow-300'}`}>
      <div className="flex space-x-3">

        {/* 🖼️ MINIATURE DE L'IMAGE DE LA CHAMBRE */}
        <div
          className={`relative w-16 h-12 rounded-md overflow-hidden flex-shrink-0 
                        ${isImageExist ? 'cursor-pointer' : ''}`}
          onClick={handleOpenChambreImage}
          title={isImageExist ? "Voir l'image en grand" : "Pas d'image"}
        >
          <Image
            src={chambreImageUrl}
            alt={`Photo de la chambre ${chambre.designation}`}
            layout="fill"
            objectFit="cover"
            className="object-cover"
            unoptimized={true}
          />
          {/* Icône de zoom si l'image existe */}
          {isImageExist && (
            <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
              <IoImagesOutline size={18} className="text-white" />
            </div>
          )}
        </div>
        {/* FIN MINIATURE */}

        <div>
          <div className=''>
            <p className="font-medium text-gray-800">{chambre.designation}</p>
            <p className="text-xs text-gray-500 flex items-center">
              <IoPricetagsOutline className="mr-1" /> {chambre.prix} F CFA
              <IoPeopleOutline className="ml-3 mr-1" /> Capacité: {chambre.capacite}
            </p>
          </div>
          <p className='text-xs text-gray-600'>{chambre.details}</p>
        </div>
      </div>

      <span
        className={`text-xs absolute top-2 right-2 font-semibold py-1 px-2 rounded-full ${isAvailable ? 'bg-blue-600 text-white' : 'bg-yellow-600 text-gray-900'}`}
      >
        {isAvailable ? 'DISPONIBLE' : 'OCCUPÉE'}
      </span>
    </div>
  );
}

// ----------------------------------------------------------------------
// --- COMPOSANT : Carte d'un Bâtiment ---
// ----------------------------------------------------------------------

function BatimentCard({ batiment, isOpen, toggleBatiment, loadChambres, onOpenImageModal }) {
  const [chambres, setChambres] = useState([]);
  const [chambresLoading, setChambresLoading] = useState(false);
  const chambresDisponibles = batiment.chambres_disponibles;

  // 💡 Utiliser directement l'URL complète fournie par Django
  const imageUrl = batiment.image_batiment
    ? batiment.image_batiment
    : '/img/img-cite-un.jpeg'; // Image par défaut

  useEffect(() => {
    if (isOpen && chambres.length === 0 && !chambresLoading) {
      setChambresLoading(true);
      loadChambres(batiment.id).then(data => {
        setChambres(data);
        setChambresLoading(false);
      });
    }
  }, [isOpen, batiment.id, loadChambres]);

  const handleToggle = () => {
    toggleBatiment(batiment.id);
  };

  const sortedChambres = chambres.sort((a, b) => {
    return a.statut - b.statut; // Disponible (False/0) avant Occupé (True/1)
  });

  const hasAvailableRooms = chambresDisponibles > 0;

  const cardClass = hasAvailableRooms
    ? 'border-green-500 bg-white hover:shadow-lg transition'
    : 'border-yellow-500 bg-gray-50';

  // Ouvre le modal de zoom pour l'image du bâtiment
  const handleOpenBuildingImage = () => {
    onOpenImageModal(imageUrl, `Bâtiment ${batiment.nom_batiment}`);
  };

  return (
    <div className={`border-l-4 rounded-lg shadow-xl ${cardClass} overflow-hidden`}>

      {/* 🖼️ IMAGE DE COUVERTURE (cliquable) */}
      <div
        className="relative w-full h-[350px] cursor-pointer"
        onClick={handleOpenBuildingImage}
      >
        <Image
          src={imageUrl}
          alt={`Photo du bâtiment ${batiment.nom_batiment}`}
          layout="fill"
          objectFit="cover"
          priority={true}
          className="object-cover"
          unoptimized={true}
        />
      </div>
      {/* FIN IMAGE DE COUVERTURE */}

      {/* Tête du Bâtiment (Bouton d'Accordéon) */}
      <button
        onClick={handleToggle}
        className="w-full text-left p-4 focus:outline-none"
      >
        <div className='flex justify-between items-center'>
          <div>
            <h3 className="text-xl font-semibold text-gray-800 flex items-center">
              <IoHomeOutline className="mr-3 text-blue-600" size={20} />
              {batiment.nom_batiment}
            </h3>
          </div>

          {/* Statistiques rapides */}
          <div className="flex items-center space-x-4">
            <span
              className={`font-bold py-1 px-3 rounded-full text-xs ${hasAvailableRooms ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
            >
              {chambresDisponibles} / {batiment.total_chambres} Chambres
            </span>
            {isOpen ? <IoEye size={24} className="text-gray-500" /> : <IoEyeOff size={24} className="text-gray-500" />}
          </div>
        </div>
        <div className=''>
          <p className="text-sm text-gray-600">{batiment.description_batiment}</p>
        </div>
      </button>

      {/* Contenu de l'Accordéon (Liste des Chambres) */}
      {isOpen && (
        <div className="p-4 border-t border-gray-300 bg-gray-50">
          {chambresLoading ? (
            <p className="text-center text-gray-500">Chargement des chambres...</p>
          ) : sortedChambres.length === 0 ? (
            hasAvailableRooms ? (
              <p className="text-center text-yellow-600">Problème de chargement des chambres disponibles.</p>
            ) : (
              <p className="text-center text-gray-500">Ce bâtiment est actuellement complet.</p>
            )
          ) : (
            <div className="space-y-3">
              {sortedChambres.map(chambre => (
                <ChambreItem
                  key={chambre.id}
                  chambre={chambre}
                  onOpenImageModal={onOpenImageModal}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------------------------
// --- COMPOSANT PRINCIPAL : BatimentList ---
// ----------------------------------------------------------------------

function BatimentList() {
  const [batiments, setBatiments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openBatimentId, setOpenBatimentId] = useState(null);

  // États pour la Modale d'Image
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [currentImageUrl, setCurrentImageUrl] = useState('');
  const [currentImageAlt, setCurrentImageAlt] = useState('');

  /**
   * Charge les données des bâtiments depuis l'API. (Inclus logique de timeout et error)
   */
  const loadBatiments = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(BASE_ROUTE + '/api/batiments/', { timeout: 10000 });

      if (response.status === 200) {
        setBatiments(response.data);
      } else {
        setError(`Réponse API inattendue (Code: ${response.status})`);
      }
    } catch (err) {
      console.error("Erreur lors du chargement des bâtiments:", err.message);

      let errorMessage = "Impossible de se connecter à l'API. Vérifiez l'adresse ou le serveur Django.";
      if (err.code === 'ECONNABORTED') {
        errorMessage = "La connexion a expiré (Timeout).";
      } else if (err.response) {
        errorMessage = `Erreur API ${err.response.status}: ${err.response.statusText}`;
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBatiments();
  }, []);

  const toggleBatiment = (batimentId) => { setOpenBatimentId(openBatimentId === batimentId ? null : batimentId); };

  // Cette fonction ne devrait pas avoir de problème si BASE_ROUTE est bon
  const loadChambresForBatiment = async (batimentId) => {
    try {
      const response = await axios.get(BASE_ROUTE + `/api/chambres/?batiment_id=${batimentId}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors du chargement des chambres pour le bâtiment ${batimentId}:`, error);
      return [];
    }
  };

  // Fonctions de gestion de la modale d'image
  const openImageModal = (url, alt) => {
    setCurrentImageUrl(url);
    setCurrentImageAlt(alt);
    setIsImageModalOpen(true);
  };

  const closeImageModal = () => {
    setIsImageModalOpen(false);
    setCurrentImageUrl('');
  };


  if (loading) {
    return <div className="text-center py-10 text-gray-600">Chargement des bâtiments...</div>;
  }

  if (error) {
    return <div className="text-center py-10 text-red-600 font-bold">Erreur : {error}</div>;
  }

  return (
    <section className="container mx-auto p-4 md:p-8 bg-gray-200">
      <div className="space-y-6">
        {batiments.map((batiment) => (
          <BatimentCard
            key={batiment.id}
            batiment={batiment}
            isOpen={openBatimentId === batiment.id}
            toggleBatiment={toggleBatiment}
            loadChambres={loadChambresForBatiment}
            onOpenImageModal={openImageModal}
          />
        ))}
      </div>

      {/* Modale de Zoom d'Image */}
      <ImageModal
        isOpen={isImageModalOpen}
        imageUrl={currentImageUrl}
        altText={currentImageAlt}
        onClose={closeImageModal}
      />
    </section>
  );
}

export default BatimentList;