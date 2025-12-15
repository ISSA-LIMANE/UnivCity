import React from 'react';
import { IoLogoFacebook, IoLogoTwitter, IoLogoInstagram, IoLogoLinkedin } from 'react-icons/io5';
import { IconContext } from 'react-icons';

/**
 * Composant Footer pour le pied de page de l'application.
 * Inclut des informations de copyright, des liens de navigation,
 * des liens de contact et des icônes de réseaux sociaux, stylisé avec Tailwind CSS.
 */


function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-300 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">

          {/* Section 1: À Propos */}
          <div className="mb-6 md:mb-0">
            <h3 className="text-xl font-bold text-white mb-4">À Propos</h3>
            <p className="text-sm">
              Plateforme dédiée à la gestion simplifiée des bâtiments et des réservations de chambres au sein de la cité universitaire
              de l'université de Ngaoundéré
              Facilitez votre séjour.
            </p>
          </div>

          {/* Section 2: Navigation Rapide */}
          <div className="mb-6 md:mb-0">
            <h3 className="text-xl font-bold text-white mb-4">Navigation</h3>
            <ul className="space-y-2">
              <li><a href="/" className="text-gray-300 hover:text-blue-400 transition duration-300 text-sm">Accueil</a></li>
              <li><a href="/" className="text-gray-300 hover:text-blue-400 transition duration-300 text-sm">Réserver ma chambre</a></li>
              <li><a href="/" className="text-gray-300 hover:text-blue-400 transition duration-300 text-sm">Mes dossiers</a></li>
              <li><a href="/" className="text-gray-300 hover:text-blue-400 transition duration-300 text-sm">À Propos de nous</a></li>
              <li><a href="/contact" className="text-gray-300 hover:text-blue-400 transition duration-300 text-sm">Contact</a></li>
              <li><a href="/faq" className="text-gray-300 hover:text-blue-400 transition duration-300 text-sm">FAQ</a></li>
            </ul>
          </div>

          {/* Section 3: Contact */}
          <div className="mb-6 md:mb-0">
            <h3 className="text-xl font-bold text-white mb-4">Contact</h3>
            <ul className="space-y-2 text-sm">
              <li>Adresse : Cité Universitaire de Ngaoundéré, Cameroun</li>
              <li>Téléphone : +237 695.01.11.26</li>
              <li>Email : limaneissaoumar35@gmail.com</li>
            </ul>
          </div>

          {/* Section 4: Suivez-nous */}
          <div>
            <h3 className="text-xl font-bold text-white mb-4">Suivez-nous</h3>
            <div className="flex space-x-4">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><IoLogoFacebook /></a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter"><IoLogoTwitter /></a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><IoLogoInstagram /></a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><IoLogoLinkedin /></a>

            </div>
          </div>

        </div>


        <hr className="border-gray-700 my-8" />


        <div className="text-center text-sm text-gray-500">
          <p>&copy; {currentYear} Cité Universitaire. Tous droits réservés.</p>
          <p className="mt-1">
            <a href="/politique-confidentialite" className="hover:underline">Politique de confidentialité</a> |{' '}
            <a href="/termes-conditions" className="hover:underline">Termes & Conditions</a>
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
