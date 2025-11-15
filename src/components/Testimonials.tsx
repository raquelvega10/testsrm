import React, { useState, useEffect } from 'react';
import { Star, Quote } from 'lucide-react';
import { getVisibleTestimonios, Testimonio } from '../lib/testimonios';

const Testimonials: React.FC = () => {
  const [testimonials, setTestimonials] = useState<Testimonio[]>([]);

  useEffect(() => {
    const loadTestimonios = async () => {
      const fetchedTestimonios = await getVisibleTestimonios();
      setTestimonials(fetchedTestimonios);
    };
    loadTestimonios();
  }, []);

  return (
    <section id="testimonios" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Lo que dicen nuestros <span className="text-[#00B871]">clientes</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Miles de familias confían en nosotros para enviar remesas a Cuba de forma segura.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 relative animate-fade-in-delay"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <Quote className="absolute top-4 right-4 w-8 h-8 text-[#00B871] opacity-20" />
              
              <div className="flex items-center mb-6">
                {testimonial.imagen ? (
                  <img
                    src={testimonial.imagen}
                    alt={testimonial.nombre_cliente}
                    className="w-16 h-16 rounded-full object-cover mr-4"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-[#00B871] text-white flex items-center justify-center mr-4 text-2xl font-bold">
                    {testimonial.nombre_cliente.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <h4 className="font-semibold text-gray-900">{testimonial.nombre_cliente}</h4>
                  <p className="text-gray-600 text-sm">{testimonial.pais || 'Cliente'}</p>
                </div>
              </div>

              <div className="flex mb-4">
                {[...Array(testimonial.valoracion || 5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                ))}
              </div>

              <p className="text-gray-700 italic leading-relaxed">
                "{testimonial.comentario}"
              </p>
            </div>
          ))}
        </div>

        <div className="text-center mt-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-[#00B871] mb-2">10,000+</div>
              <div className="text-gray-600">Remesas enviadas</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-[#00B871] mb-2">98%</div>
              <div className="text-gray-600">Satisfacción</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-[#00B871] mb-2">24</div>
              <div className="text-gray-600">Horas máximo</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-[#00B871] mb-2">24/7</div>
              <div className="text-gray-600">Soporte</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;