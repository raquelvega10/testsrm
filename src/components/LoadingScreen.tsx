import React from 'react';
import { RefreshCw } from 'lucide-react';

interface LoadingScreenProps {
  message?: string;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ message = 'Actualizando datos...' }) => {
  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col items-center justify-center">
      <div className="flex-1 flex flex-col items-center justify-center w-full">
        <div className="relative flex items-center justify-center">
          <img
            src="/logo png.png"
            alt="RMoney Logo"
            className="w-32 h-32 object-contain z-10"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative w-44 h-44">
              <svg className="w-full h-full animate-spin" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="#E5E7EB"
                  strokeWidth="3"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="url(#gradient)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="70 212"
                />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#00B871" />
                    <stop offset="100%" stopColor="#4DD4AC" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute top-0 right-0 w-6 h-6 bg-gradient-to-br from-[#00B871] to-[#4DD4AC] rounded-full flex items-center justify-center shadow-lg">
                <RefreshCw className="w-3 h-3 text-white" />
              </div>
            </div>
          </div>
        </div>
        <p className="mt-8 text-gray-700 font-medium text-lg">{message}</p>
      </div>
      <div className="pb-8">
        <p className="text-gray-500 text-sm">© 2024 RMoney. Todos los derechos reservados.</p>
      </div>
    </div>
  );
};

export default LoadingScreen;
