import React, { useEffect, useState } from 'react';
import { FileText, RefreshCw, CreditCard, TruckIcon, Landmark } from 'lucide-react';

const steps = [
  { text: 'Realiza tu solicitud', icon: FileText },
  { text: 'Procesamiento', icon: RefreshCw },
  { text: 'Realización del pago', icon: CreditCard },
  { text: 'Entrega en efectivo a domicilio o vía transferencia', icon: TruckIcon, secondIcon: Landmark }
];

const RemittanceProgress: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="mt-8 w-full max-w-2xl px-4"
      role="status"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">Procesando remesa, por favor espere...</span>

      {/* Horizontal step indicators */}
      <div className="flex items-center justify-center gap-2 mb-6">
        {steps.map((_, index) => (
          <div
            key={index}
            className="flex items-center"
          >
            <div
              className={`w-3 h-3 rounded-full transition-all duration-500 ${
                index === activeStep
                  ? 'bg-[#00B871] scale-125 shadow-lg shadow-[#00B871]/50'
                  : index < activeStep
                  ? 'bg-[#4DD4AC]'
                  : 'bg-gray-300'
              }`}
            />
            {index < steps.length - 1 && (
              <div
                className={`w-8 h-0.5 transition-all duration-500 ${
                  index < activeStep ? 'bg-[#4DD4AC]' : 'bg-gray-300'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Active step display */}
      <div className="relative h-20 overflow-hidden">
        {steps.map((step, index) => (
          <div
            key={index}
            className={`absolute inset-0 flex flex-col items-center justify-center transition-all duration-500 ${
              index === activeStep
                ? 'opacity-100 translate-y-0'
                : index < activeStep
                ? 'opacity-0 -translate-y-4'
                : 'opacity-0 translate-y-4'
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              {step.secondIcon ? (
                <>
                  <step.icon className="w-8 h-8 text-[#00B871] animate-bounce-subtle" />
                  <step.secondIcon className="w-8 h-8 text-[#00B871] animate-bounce-subtle" />
                </>
              ) : (
                <step.icon className="w-8 h-8 text-[#00B871] animate-bounce-subtle" />
              )}
            </div>
            <p className="text-gray-700 font-medium text-center text-sm sm:text-base px-4">
              {step.text}
            </p>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <div className="mt-6 w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-[#00B871] to-[#4DD4AC] transition-all duration-1200 ease-linear rounded-full"
          style={{
            width: `${((activeStep + 1) / steps.length) * 100}%`
          }}
        />
      </div>
    </div>
  );
};

export default RemittanceProgress;
