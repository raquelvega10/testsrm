import React, { useState, useEffect } from 'react';
import { Plus, Minus } from 'lucide-react';
import { getVisibleFAQs, FAQ as FAQType } from '../lib/faq';

const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [faqs, setFaqs] = useState<FAQType[]>([]);

  useEffect(() => {
    const loadFAQs = async () => {
      const fetchedFAQs = await getVisibleFAQs();
      setFaqs(fetchedFAQs);
    };
    loadFAQs();
  }, []);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="py-20 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Preguntas <span className="text-[#00B871]">Frecuentes</span>
          </h2>
          <p className="text-xl text-gray-600">
            Resolvemos las dudas más comunes sobre nuestros servicios de envío.
          </p>
        </div>

        <div className="space-y-6">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 animate-fade-in-delay"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <button
                className="w-full px-6 py-5 text-left flex justify-between items-center focus:outline-none"
                onClick={() => toggleFAQ(index)}
              >
                <h3 className="text-lg font-semibold text-gray-900 pr-4">
                  {faq.pregunta}
                </h3>
                {openIndex === index ? (
                  <Minus className="w-6 h-6 text-[#00B871] flex-shrink-0" />
                ) : (
                  <Plus className="w-6 h-6 text-[#00B871] flex-shrink-0" />
                )}
              </button>
              {openIndex === index && (
                <div className="px-6 pb-5">
                  <p className="text-gray-600 leading-relaxed">
                    {faq.respuesta}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <p className="text-gray-600 mb-6">
            ¿No encontraste lo que buscabas?
          </p>
          <button
            onClick={() => document.getElementById('contacto')?.scrollIntoView({ behavior: 'smooth' })}
            className="bg-[#00B871] text-white px-8 py-3 rounded-lg hover:bg-green-700 transition-colors font-semibold"
          >
            Contáctanos
          </button>
        </div>
      </div>
    </section>
  );
};

export default FAQ;