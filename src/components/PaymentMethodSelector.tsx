'use client';

import { useState } from 'react';
import { CreditCard, Smartphone } from 'lucide-react';

export type PaymentMethod = 'stripe' | 'pix';

interface PaymentMethodSelectorProps {
  selectedMethod: PaymentMethod;
  onMethodChange: (method: PaymentMethod) => void;
}

export default function PaymentMethodSelector({
  selectedMethod,
  onMethodChange
}: PaymentMethodSelectorProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
        Método de Pagamento
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* PIX Option */}
        <button
          type="button"
          onClick={() => onMethodChange('pix')}
          className={`
            relative flex items-center gap-4 p-4 rounded-lg border-2 transition-all
            ${selectedMethod === 'pix'
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
              : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
            }
          `}
        >
          <div className={`
            flex items-center justify-center w-12 h-12 rounded-lg
            ${selectedMethod === 'pix'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
            }
          `}>
            <Smartphone className="w-6 h-6" />
          </div>

          <div className="flex-1 text-left">
            <div className="font-semibold text-gray-900 dark:text-white">
              PIX
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Pagamento instantâneo
            </div>
          </div>

          {selectedMethod === 'pix' && (
            <div className="absolute top-2 right-2">
              <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
          )}
        </button>

        {/* Stripe (Card) Option */}
        <button
          type="button"
          onClick={() => onMethodChange('stripe')}
          className={`
            relative flex items-center gap-4 p-4 rounded-lg border-2 transition-all
            ${selectedMethod === 'stripe'
              ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
              : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
            }
          `}
        >
          <div className={`
            flex items-center justify-center w-12 h-12 rounded-lg
            ${selectedMethod === 'stripe'
              ? 'bg-purple-500 text-white'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
            }
          `}>
            <CreditCard className="w-6 h-6" />
          </div>

          <div className="flex-1 text-left">
            <div className="font-semibold text-gray-900 dark:text-white">
              Cartão de Crédito/Débito
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Visa, Master, Elo
            </div>
          </div>

          {selectedMethod === 'stripe' && (
            <div className="absolute top-2 right-2">
              <div className="w-5 h-5 rounded-full bg-purple-500 flex items-center justify-center">
                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
          )}
        </button>
      </div>
    </div>
  );
}
