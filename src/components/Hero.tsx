import React from 'react';
import { ArrowRight, Smartphone, Send, CheckCircle2 } from 'lucide-react';

const Hero: React.FC = () => {
  const scrollToContact = () => {
    const element = document.getElementById('contacto');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToProcess = () => {
    const element = document.getElementById('proceso');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const steps = [
    {
      number: '1',
      title: 'Proceso Solicitud',
      text: 'Registro de remitente y receptor, selección del método de cobro y generación de enlace de seguimiento.'
    },
    {
      number: '2',
      title: 'Procesamiento y Pago',
      text: 'Validación de la operación y envío de instrucciones de pago al cliente.'
    },
    {
      number: '3',
      title: 'Entrega en Cuba',
      text: 'Entrega del dinero en efectivo a domicilio o mediante transferencia bancaria.'
    }
  ];

  return (
    <>
    <section className="relative pt-20 overflow-hidden pb-0 bg-gradient-to-br from-[#00B871] via-[#00D084] to-[#00E896]">
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-teal-400/30 via-transparent to-emerald-400/30"></div>
      </div>

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-24 z-10 pb-28">
        <div className="flex flex-col items-center text-center">
          <div className="animate-fade-in text-white flex flex-col items-center">
            <div className="inline-block px-4 py-2 border-2 border-white/50 rounded text-white text-base font-medium mb-6 tracking-wider">
              SERVICIO DE ENVÍOS DE REMESAS
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Envía remesas a Cuba
              <br />
              de forma fácil
            </h1>
            <p className="text-lg md:text-xl text-white/90 mb-8 leading-relaxed max-w-3xl">
              Con las mejores tasas de cambio y transferencias confiables. Tu familia en Cuba recibirá el dinero de manera segura y puntual.
            </p>

            <div className="flex flex-col sm:flex-row gap-5">
              <button
                onClick={scrollToProcess}
                className="bg-white text-[#00B871] px-10 py-4 rounded-md hover:bg-gray-100 transition-all duration-300 font-semibold text-lg uppercase tracking-wide shadow-lg"
              >
                ENVIAR REMESA
              </button>
              <button
                onClick={scrollToContact}
                className="bg-white text-[#00B871] px-10 py-4 rounded-md hover:bg-gray-100 transition-all duration-300 font-semibold text-lg uppercase tracking-wide shadow-lg"
              >
                Contactar
              </button>
            </div>
          </div>
        </div>
      </div>

      <svg className="w-full h-auto block -mb-1" viewBox="0 0 1440 120" preserveAspectRatio="none" style={{ display: 'block', verticalAlign: 'bottom' }}>
        <path
          fill="#ffffff"
          fillOpacity="1"
          d="M0,40L48,45C96,50,192,60,288,65C384,70,480,70,576,65C672,60,768,50,864,50C960,50,1056,60,1152,65C1248,70,1344,70,1392,70L1440,70L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z"
        ></path>
      </svg>
    </section>

    <section id="proceso" className="bg-white pt-8 pb-16 -mt-1">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-12">
          {steps.map((step, index) => (
            <div key={index} className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#00B871] to-[#00E896] flex items-center justify-center mb-6 shadow-lg">
                <span className="text-white font-bold text-xl">{step.number}</span>
              </div>
              <h4 className="text-gray-900 font-bold text-lg mb-3">{step.title}</h4>
              <p className="text-gray-600 text-sm px-4 leading-relaxed">{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
    </>
  );
};

export default Hero;