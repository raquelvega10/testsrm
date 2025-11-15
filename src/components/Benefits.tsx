import React from 'react';
import { Zap, DollarSign, HeadphonesIcon, ArrowRight } from 'lucide-react';

const Benefits: React.FC = () => {
  const benefits = [
    {
      icon: Zap,
      title: 'RÁPIDO Y CONFIABLE',
      description: 'Transferencias inmediatas con la máxima seguridad y confiabilidad.'
    },
    {
      icon: DollarSign,
      title: 'MEJORES TARIFAS',
      description: 'Las mejores tasas de cambio del mercado. Sin comisiones ocultas ni sorpresas.'
    },
    {
      icon: HeadphonesIcon,
      title: 'ATENCIÓN PERSONALIZADA',
      description: 'Soporte 24/7 en español. Te acompañamos en todo el proceso.'
    }
  ];

  return (
    <section id="proceso" className="py-24 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-3 gap-16 mb-24">
          {benefits.map((benefit, index) => (
            <div
              key={index}
              className="text-center animate-fade-in-delay"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="w-20 h-20 bg-gradient-to-br from-[#00B871] to-[#008C56] rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                <benefit.icon className="w-9 h-9 text-white" />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-3 tracking-wider">
                {benefit.title}
              </h3>
              <p className="text-gray-500 leading-relaxed text-sm mb-4">
                {benefit.description}
              </p>
              <button className="text-[#00B871] font-semibold text-sm hover:text-[#008C56] transition-colors inline-flex items-center gap-1 uppercase tracking-wide">
                VER MÁS <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Benefits;