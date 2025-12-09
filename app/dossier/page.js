'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { IoArrowBackOutline, IoDownload, IoPrint, IoCheckmarkCircle, IoClose } from 'react-icons/io5';
import axios from 'axios';
import { BASE_ROUTE } from '@/config/routes';

/**
 * Formate une date au format DD/MM/YYYY
 */
const formatDate = (dateString) => {
  if (!dateString) return '-';
  const [year, month, day] = dateString.split('-');
  return `${day}/${month}/${year}`;
};

function DossierPage() {
  const router = useRouter();
  const [dossiers, setDossiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDossier = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${BASE_ROUTE}/api/dossiers/`);
      if (response.status === 200) {
        setDossiers(response.data);
      }
    } catch (err) {
      console.error("Erreur lors du chargement des dossiers:", err);
      setError("Impossible de charger les dossiers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDossier();
  }, []);

  const handleDownload = () => {
    alert("Téléchargement pas disponible pour le moment");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-900 pb-12">
      {/* En-tête */}
      <header className="bg-gray-800 shadow-lg py-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 justify-start">
          <div className="flex items-center justify-start gap-2">
            <button
              onClick={() => router.back()}
              className="p-2 rounded-full hover:bg-gray-700 transition duration-200"
              aria-label="Retour"
            >
              <IoArrowBackOutline size={24} className="text-white" />
            </button>
            <h1 className="text-2xl font-bold text-white">Candidatures</h1>
          </div>

          <div className="flex gap-3 items-center">
            <button
              title="Télécharger la liste"
              onClick={handleDownload}
              className="flex items-center gap-2 bg-blue-600/40 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition duration-200"
            >
              <IoDownload size={20} />
              <span className="hidden sm:inline">Télécharger</span>
            </button>

            <button
              title="Imprimer la liste"
              onClick={handlePrint}
              className="flex items-center gap-2 bg-green-600/40 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition duration-200"
            >
              <IoPrint size={20} />
              <span className="hidden sm:inline">Imprimer</span>
            </button>
          </div>
        </div>
      </header>

      {/* Contenu principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* États */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            <p className="text-gray-400 mt-4">Chargement des candidatures...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-900 border border-red-700 text-red-100 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {!loading && !error && dossiers.length === 0 && (
          <div className="text-center py-12">
            <IoClose size={48} className="mx-auto text-gray-500 mb-4" />
            <p className="text-gray-400">Aucun dossier accepté pour le moment</p>
          </div>
        )}

        {!loading && !error && dossiers.length > 0 && (
          <div className="bg-gray-800 shadow-xl overflow-hidden">
            {/* Tableau scrollable */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-700 text-white sticky top-0">
                  <tr>
                    <th className="px-6 py-4 text-left font-semibold">N°</th>
                    <th className="px-6 py-4 text-left font-semibold">Nom Complet</th>
                    <th className="px-6 py-4 text-left font-semibold">Sexe</th>
                    <th className="px-6 py-4 text-left font-semibold">Date Naissance</th>
                    <th className="px-6 py-4 text-left font-semibold">Niveau</th>
                    <th className="px-6 py-4 text-left font-semibold">Date Candidature</th>
                    <th className="px-6 py-4 text-left font-semibold">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {dossiers.map((dossier, index) => (
                    <tr
                      key={dossier.id}
                      className="bg-gray-800 hover:bg-gray-750 transition duration-150"
                    >
                      <td className="px-6 py-4 text-gray-300 font-medium">
                        {index + 1}
                      </td>
                      <td className="px-6 py-4 text-white font-medium">
                        {dossier?.user_info?.first_name || ''} {dossier?.user_info?.last_name || ''}
                      </td>
                      <td className="px-6 py-4 text-gray-300">
                        {dossier?.user_info?.sexe || '-'}
                      </td>
                      <td className="px-6 py-4 text-gray-300">
                        {formatDate(dossier?.user_info?.date_naissance)}
                      </td>
                      <td className="px-6 py-4 text-gray-300">
                        {dossier?.user_info?.niveau_etude || '-'}
                      </td>
                      <td className="px-6 py-4 text-gray-300">
                        {formatDate(dossier?.info_dossier?.date_candidature)}
                      </td>
                      <td className="px-6 py-4">
                        {dossier?.info_dossier?.statut ? (
                          <span className="flex items-center gap-2 text-green-400 font-semibold">
                            <IoCheckmarkCircle size={18} />
                            Accepté
                          </span>
                        ) : (
                          <span className="px-3 py-1 bg-yellow-600 text-yellow-100 rounded-full text-xs font-semibold">
                            En attente
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pied de page du tableau */}
            <div className="bg-gray-700 px-6 py-4 text-gray-300 text-sm">
              Total: <span className="font-bold text-white">{dossiers.length}</span> candidature(s)
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DossierPage;