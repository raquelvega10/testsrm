import React from 'react';
import { Shield, Clock, Users, Award } from 'lucide-react';

const About: React.FC = () => {
  const features = [
    {
      icon: Shield,
      title: 'Seguridad Garantizada',
      description: 'Todas las transacciones están protegidas con encriptación de nivel bancario.'
    },
    {
      icon: Clock,
      title: 'Entrega Rápida',
      description: 'Entregas en menos de 24 horas. Tu familia recibe el dinero cuando más lo necesita.'
    },
    {
      icon: Users,
      title: 'Atención Personalizada',
      description: 'Nuestro equipo está disponible para ayudarte en cada paso del proceso.'
    },
    {
      icon: Award,
      title: 'Confianza y Experiencia',
      description: 'Años de experiencia ayudando a familias a conectarse a través de remesas seguras.'
    }
  ];

  return (
    <section id="quienes-somos" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            ¿Quiénes <span className="text-[#00B871]">Somos</span>?
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Somos una empresa dedicada a facilitar el envío de remesas a Cuba de manera segura,
            rápida y confiable. Nuestra misión es mantener a las familias conectadas sin importar la distancia.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 group animate-fade-in-delay"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="w-12 h-12 bg-gradient-to-br from-[#00B871] to-green-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                {feature.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        <div className="bg-gradient-to-br from-[#00B871] to-green-600 rounded-2xl p-8 md:p-12 text-white text-center animate-fade-in">
          <h3 className="text-2xl md:text-3xl font-bold mb-4">
            Nuestra Promesa
          </h3>
          <p className="text-lg md:text-xl max-w-3xl mx-auto leading-relaxed">
            Nos comprometemos a ofrecer las mejores tarifas del mercado, el servicio más rápido
            y la atención más personalizada. Tu confianza es nuestro mayor valor, y trabajamos
            cada día para merecerla.
          </p>
        </div>
      </div>
    </section>
  );
};

export default About;
