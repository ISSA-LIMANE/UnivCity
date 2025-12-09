/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['localhost', '127.0.0.1', '192.168.43.21', 'limane.pythonanywhere.com'], // Ajoute les hôtes d'où proviennent tes images
    // Si tes images sont sur un port spécifique (comme 8000), tu dois utiliser remotePatterns
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'localhost',
        port: '8000',
        pathname: '/media/**', // Le chemin de tes images sur le serveur Django
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '8000',
        pathname: '/media/**', // Si tu utilises 127.0.0.1
      },
      // Ajoute d'autres hôtes si tes images sont hébergées ailleurs en production
    ],
  },
};

export default nextConfig;

