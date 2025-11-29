'use client';

interface CustomerInfo {
  name: string;
  email: string;
  phone: string;
}

interface CustomerInfoFormProps {
  customerInfo: CustomerInfo;
  onInfoChange: (info: CustomerInfo) => void;
  showPhoneField?: boolean;
}

export default function CustomerInfoForm({
  customerInfo,
  onInfoChange,
  showPhoneField = true
}: CustomerInfoFormProps) {
  const handleChange = (field: keyof CustomerInfo, value: string) => {
    onInfoChange({
      ...customerInfo,
      [field]: value
    });
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
        Informações do Cliente
      </h3>

      <div className="grid grid-cols-1 gap-4">
        {/* Name */}
        <div>
          <label htmlFor="customerName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Nome Completo *
          </label>
          <input
            type="text"
            id="customerName"
            value={customerInfo.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="Seu nome completo"
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                     bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                     focus:ring-2 focus:ring-blue-500 focus:border-transparent
                     placeholder-gray-400 dark:placeholder-gray-500"
            required
          />
        </div>

        {/* Email */}
        <div>
          <label htmlFor="customerEmail" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            E-mail *
          </label>
          <input
            type="email"
            id="customerEmail"
            value={customerInfo.email}
            onChange={(e) => handleChange('email', e.target.value)}
            placeholder="seu@email.com"
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                     bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                     focus:ring-2 focus:ring-blue-500 focus:border-transparent
                     placeholder-gray-400 dark:placeholder-gray-500"
            required
          />
        </div>

        {/* Phone (only for PIX) */}
        {showPhoneField && (
          <div>
            <label htmlFor="customerPhone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Telefone/Celular *
            </label>
            <input
              type="tel"
              id="customerPhone"
              value={customerInfo.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              placeholder="(11) 99999-9999"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                       bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                       focus:ring-2 focus:ring-blue-500 focus:border-transparent
                       placeholder-gray-400 dark:placeholder-gray-500"
              required
            />
          </div>
        )}
      </div>

      <p className="text-xs text-gray-500 dark:text-gray-400">
        * Campos obrigatórios
      </p>
    </div>
  );
}
