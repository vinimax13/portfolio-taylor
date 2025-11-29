'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { Check, Copy, Clock, AlertCircle } from 'lucide-react';

interface PixPaymentData {
  orderId: string;
  pixQrCodeId: string;
  brCode: string;
  brCodeBase64: string;
  expiresAt: string;
  amount: number;
  status: string;
}

function PixPaymentContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [pixData, setPixData] = useState<PixPaymentData | null>(null);
  const [copied, setCopied] = useState(false);
  const [checking, setChecking] = useState(false);
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<string>('');

  useEffect(() => {
    // Get PIX data from URL parameters
    const orderId = searchParams.get('orderId');
    const pixQrCodeId = searchParams.get('pixQrCodeId');
    const brCode = searchParams.get('brCode');
    const brCodeBase64 = searchParams.get('brCodeBase64');
    const expiresAt = searchParams.get('expiresAt');
    const amount = searchParams.get('amount');
    const status = searchParams.get('status');

    if (orderId && pixQrCodeId && brCode && brCodeBase64 && expiresAt && amount && status) {
      setPixData({
        orderId,
        pixQrCodeId,
        brCode,
        brCodeBase64,
        expiresAt,
        amount: parseInt(amount),
        status
      });
    }
  }, [searchParams]);

  // Update time remaining
  useEffect(() => {
    if (!pixData?.expiresAt) return;

    const updateTimer = () => {
      const now = new Date().getTime();
      const expiry = new Date(pixData.expiresAt).getTime();
      const difference = expiry - now;

      if (difference <= 0) {
        setTimeRemaining('Expirado');
        return;
      }

      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeRemaining(`${minutes}:${seconds.toString().padStart(2, '0')}`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [pixData]);

  // Auto-check payment status
  useEffect(() => {
    if (!pixData?.pixQrCodeId || paymentConfirmed) return;

    const checkPaymentStatus = async () => {
      setChecking(true);
      try {
        const response = await fetch(`/api/orders/${pixData.orderId}`);
        if (response.ok) {
          const order = await response.json();
          if (order.paymentStatus === 'PAID') {
            setPaymentConfirmed(true);
            setTimeout(() => {
              router.push(`/success?order_id=${pixData.orderId}`);
            }, 2000);
          }
        }
      } catch (error) {
        console.error('Error checking payment status:', error);
      } finally {
        setChecking(false);
      }
    };

    // Check immediately and then every 5 seconds
    checkPaymentStatus();
    const interval = setInterval(checkPaymentStatus, 5000);

    return () => clearInterval(interval);
  }, [pixData, paymentConfirmed, router]);

  const copyToClipboard = async () => {
    if (!pixData?.brCode) return;

    try {
      await navigator.clipboard.writeText(pixData.brCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  if (!pixData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Carregando...</p>
        </div>
      </div>
    );
  }

  if (paymentConfirmed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-10 h-10 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Pagamento Confirmado!
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Redirecionando...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Pagamento via PIX
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Escaneie o QR Code ou copie o código abaixo
            </p>
          </div>

          {/* Timer */}
          <div className="flex items-center justify-center gap-2 mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span className="text-sm font-medium text-blue-900 dark:text-blue-300">
              Tempo restante: {timeRemaining}
            </span>
          </div>

          {/* QR Code */}
          <div className="flex justify-center mb-8">
            <div className="bg-white p-4 rounded-xl shadow-md">
              <Image
                src={`data:image/png;base64,${pixData.brCodeBase64}`}
                alt="PIX QR Code"
                width={300}
                height={300}
                className="rounded-lg"
              />
            </div>
          </div>

          {/* Amount */}
          <div className="text-center mb-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Valor</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              R$ {(pixData.amount / 100).toFixed(2)}
            </p>
          </div>

          {/* Copy Code Section */}
          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Código PIX (Copia e Cola)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={pixData.brCode}
                readOnly
                className="flex-1 px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600
                         rounded-lg text-sm text-gray-900 dark:text-white font-mono"
              />
              <button
                onClick={copyToClipboard}
                className={`px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-2
                  ${copied
                    ? 'bg-green-500 text-white'
                    : 'bg-blue-500 hover:bg-blue-600 text-white'
                  }`}
              >
                {copied ? (
                  <>
                    <Check className="w-5 h-5" />
                    Copiado!
                  </>
                ) : (
                  <>
                    <Copy className="w-5 h-5" />
                    Copiar
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-blue-500" />
              Como pagar
            </h3>
            <ol className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                  1
                </span>
                <span>Abra o app do seu banco</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                  2
                </span>
                <span>Escolha pagar via PIX</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                  3
                </span>
                <span>Escaneie o QR Code ou cole o código PIX</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                  4
                </span>
                <span>Confirme o pagamento</span>
              </li>
            </ol>
          </div>

          {/* Status Check */}
          {checking && (
            <div className="mt-6 text-center">
              <div className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                Verificando pagamento...
              </div>
            </div>
          )}
        </div>

        {/* Order ID for reference */}
        <p className="text-center text-xs text-gray-500 dark:text-gray-500 mt-4">
          Pedido: {pixData.orderId}
        </p>
      </div>
    </div>
  );
}

export default function PixPaymentPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Carregando...</p>
        </div>
      </div>
    }>
      <PixPaymentContent />
    </Suspense>
  );
}
