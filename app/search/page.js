'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { IoArrowBackOutline, IoSearch } from 'react-icons/io5';
import { IconContext } from 'react-icons';



function SearchPage() {
  const router = useRouter();

  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchInitiated, setSearchInitiated] = useState(false);

  
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };


  const performSearch = async () => {
    if (searchTerm.trim() === '') {
      setSearchResults([]);
      setSearchInitiated(false);
      return;
    }

    setLoading(true);
    setSearchInitiated(true);

    
    await new Promise(resolve => setTimeout(resolve, 800));

    const mockData = [
      { id: 1, type: 'Chambre', name: 'Chambre Standard (Bâtiment A)', description: 'Chambre confortable avec vue sur le jardin.', tags: ['standard', 'jardin', 'A'] },
      { id: 2, type: 'Bloc', name: 'Bloc Universitaire B', description: 'Bâtiment moderne avec salles d\'étude et dortoirs.', tags: ['B', 'moderne', 'dortoir'] },
      { id: 3, type: 'Service', name: 'Service de Blanchisserie', description: 'Blanchisserie rapide et efficace pour les étudiants.', tags: ['service', 'linge', 'lavage'] },
      { id: 4, type: 'Chambre', name: 'Chambre Premium (Bâtiment C)', description: 'Chambre spacieuse avec salle de bain privée et climatisation.', tags: ['premium', 'clim', 'C'] },
    ];


    const filteredResults = mockData.filter(item =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    setSearchResults(filteredResults);
    setLoading(false);
  };


  const handleFormSubmit = (e) => {
    e.preventDefault();
    performSearch();
  };

  return (
    <div className="min-h-screen bg-gray-100 pb-12">
      {/* En-tête de la page*/}
      <header className="bg-gray-800 shadow-sm py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
          {/* Icône de flèche de retour */}
          <button
            onClick={() => router.back()}
            className="p-2 mr-4 rounded-full hover:bg-gray-200 transition duration-200"
            aria-label="Retour"
          >
            <IconContext.Provider value={{ size: '1.8em', className: 'text-white' }}>
              <IoArrowBackOutline />
            </IconContext.Provider>
          </button>

          {/* Champ de recherche */}
          <form onSubmit={handleFormSubmit} className="flex flex-grow items-center relative">
            <input
              type="text"
              placeholder="Rechercher une chambre, un bloc, un service..."
              value={searchTerm}
              onChange={handleSearchChange}
              className="flex-grow p-3 pl-10 pr-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300 text-white"
            />
           
            <div className="absolute left-3 top-1/2 -translate-y-1/2">
              <IconContext.Provider value={{ size: '1.2em', className: 'text-gray-500' }}>
                <IoSearch />
              </IconContext.Provider>
            </div>
            <button
              type="submit"
              className="ml-2 p-4 bg-gray-500 text-white rounded-lg hover:bg-gray-700 transition duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Lancer la recherche"
              disabled={loading}
            >
              {loading ? (
                 <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <IconContext.Provider value={{ size: '1.2em' }}>
                  <IoSearch />
                </IconContext.Provider>
              )}
            </button>
          </form>
        </div>
      </header>

      {/* Zone d'affichage des résultats */}
      <div className="max-w-7xl h-full mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="p-6  h-full flex flex-col items-center justify-center">
          {loading ? (
            <div className="flex flex-col items-center text-gray-700">
              <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-500 border-solid mb-4"></div>
              <p className="text-xl font-semibold">Recherche en cours...</p>
            </div>
          ) : (
            <>
              {searchInitiated && searchResults.length === 0 ? (
                // Message si aucune recherche n'a abouti
                <div className="text-center text-gray-600">
                  <p className="text-xl font-semibold mb-2">Aucun résultat trouvé pour "{searchTerm}".</p>
                  <p>Veuillez essayer un autre terme de recherche.</p>
                </div>
              ) : !searchInitiated ? (
                // Message par défaut avant la première recherche
                <div className="text-center text-gray-600">
                  <p className="text-xl font-semibold mb-2">Commencez votre recherche !</p>
                  <p>Entrez un terme dans la barre de recherche ci-dessus pour trouver des chambres, blocs ou services.</p>
                </div>
              ) : (
                // Affichage des résultats
                <div className="w-full">
                  <h2 className="text-2xl font-semibold text-gray-800 mb-4">Résultats de recherche ({searchResults.length})</h2>
                  <div className="space-y-4">
                    {searchResults.map(item => (
                      <div key={item.id} className="bg-gray-50 p-4 rounded-md border border-gray-200">
                        <h3 className="text-lg font-bold text-blue-700">{item.name}</h3>
                        <p className="text-sm text-gray-600">Type: {item.type}</p>
                        <p className="mt-1 text-gray-800">{item.description}</p>
                        {item.tags && item.tags.length > 0 && (
                          <div className="mt-2 text-sm text-gray-500">
                            Tags: {item.tags.map(tag => (
                              <span key={tag} className="inline-block bg-gray-200 rounded-full px-3 py-1 text-sm font-semibold text-gray-700 mr-2 mb-2">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}

                        <button
                          onClick={() => alert(`Voir détails de: ${item.name}`)}
                          className="mt-3 px-4 py-2 text-sm bg-blue-500 text-white rounded-md hover:bg-blue-600 transition duration-200"
                        >
                          Voir détails
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default SearchPage;