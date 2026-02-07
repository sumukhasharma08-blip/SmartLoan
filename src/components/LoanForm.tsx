import React, { useState, useEffect } from 'react';
import { LoanApplication } from './LoanEligibilityChecker';

interface LoanFormProps {
  onSubmit: (application: LoanApplication) => void;
  isLoading: boolean;
  title: string;
  initialData?: Partial<LoanApplication>;
}

export function LoanForm({ onSubmit, isLoading, title, initialData }: LoanFormProps) {
  const [formData, setFormData] = useState<LoanApplication>({
    age: 0,
    gender: 'Unknown',
    income: 0,
    employmentType: 'Unknown',
    creditScore: 0,
    existingEMIs: 0,
    loanAmount: 0,
    loanTenure: 1, // Minimum 1 month
    propertyArea: 'Unknown',
    education: 'Unknown'
  });
  const [error, setError] = useState<string | null>(null);

  // Handle initial data and prevent re-renders
  useEffect(() => {
    if (initialData) {
      setFormData(prev => ({
        ...prev,
        ...Object.fromEntries(
          Object.entries(initialData)
            .filter(([_, v]) => v !== undefined)
            .map(([k, v]) => [k, v || ''])
        )
      }));
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const hasEmptyField =
      !formData.age ||
      !formData.income ||
      !formData.creditScore ||
      !formData.loanAmount ||
      !formData.loanTenure ||
      formData.gender === 'Unknown' ||
      formData.employmentType === 'Unknown' ||
      formData.propertyArea === 'Unknown' ||
      formData.education === 'Unknown';

    if (hasEmptyField) {
      setError('Please fill all the fields');
      return;
    }

    setError(null);
    onSubmit(formData);
  };

  const handleChange = (field: keyof LoanApplication, value: string | number) => {
    // For numeric fields, convert empty string to 0
    const numericFields = ['age', 'income', 'creditScore', 'existingEMIs', 'loanAmount', 'loanTenure'];
    const newValue = numericFields.includes(field) 
      ? value === '' ? 0 : Number(value)
      : value;
      
    setFormData(prev => ({
      ...prev,
      [field]: newValue
    }));
  };

  const getCreditScoreColor = (score: number) => {
    if (score >= 750) return 'text-green-600';
    if (score >= 650) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getCreditScoreLabel = (score: number) => {
    if (score >= 750) return 'Excellent';
    if (score >= 700) return 'Good';
    if (score >= 650) return 'Fair';
    if (score >= 600) return 'Poor';
    return 'Very Poor';
  };

  const calculateEMI = (loanAmount: number, tenureMonths: number): number => {
    if (!loanAmount || !tenureMonths) return 0;
    const rate = 0.08 / 12; // 8% annual rate
    return (loanAmount * rate * Math.pow(1 + rate, tenureMonths)) / (Math.pow(1 + rate, tenureMonths) - 1);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">{title}</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="rounded-md bg-red-50 p-3 text-sm text-red-700 border border-red-100">
            {error}
          </div>
        )}
        {/* Personal Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Age
            </label>
            <input
              type="number"
              min="18"
              max="100"
              value={formData.age || ''}
              onChange={(e) => handleChange('age', parseInt(e.target.value) || 0)}
              className="int-input w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Gender
            </label>
            <select
              value={formData.gender}
              onChange={(e) => handleChange('gender', e.target.value)}
              className="unknown-input w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 bg-white"
              required
            >
              <option value="Unknown">Unknown</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        {/* Financial Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Monthly Income (₹)
            </label>
            <input
              type="number"
              min="0"
              value={formData.income || ''}
              onChange={(e) => handleChange('income', parseInt(e.target.value) || 0)}
              className="int-input w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Employment Type
            </label>
            <select
              value={formData.employmentType}
              onChange={(e) => handleChange('employmentType', e.target.value)}
              className="unknown-input w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 bg-white"
              required
            >
              <option value="Unknown">Unknown</option>
              <option value="Salaried">Salaried</option>
              <option value="Self-Employed">Self-Employed</option>
              <option value="Business">Business</option>
              <option value="Unemployed">Unemployed</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Credit Score
            </label>
            <input
              type="number"
              min="300"
              max="900"
              value={formData.creditScore || ''}
              onChange={(e) => handleChange('creditScore', parseInt(e.target.value) || 300)}
              className="int-input w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              required
            />
            <div className="mt-1 text-xs">
              <span className={`font-medium ${getCreditScoreColor(formData.creditScore)}`}>
                {getCreditScoreLabel(formData.creditScore)}
              </span>
              <span className="text-gray-500 ml-2">(300-850 range)</span>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Existing EMIs (₹)
            </label>
            <input
              type="number"
              min="0"
              value={formData.existingEMIs}
              onChange={(e) => handleChange('existingEMIs', e.target.value)}
              className="int-input w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              placeholder="0 (if none)"
            />
          </div>
        </div>

        {/* Loan Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Loan Amount (₹)
            </label>
            <input
              type="number"
              min="0"
              value={formData.loanAmount || ''}
              onChange={(e) => handleChange('loanAmount', parseInt(e.target.value) || 0)}
              className="int-input w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Loan Tenure (months)
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                min="1"
                max="360"
                value={formData.loanTenure || ''}
                onChange={(e) => handleChange('loanTenure', Math.max(1, Math.min(360, parseInt(e.target.value) || 1)))}
                className="int-input w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <span className="whitespace-nowrap">
                ({Math.floor(formData.loanTenure / 12)} years {formData.loanTenure % 12} months)
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Property Area
            </label>
            <select
              value={formData.propertyArea}
              onChange={(e) => handleChange('propertyArea', e.target.value)}
              className="unknown-input w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 bg-white"
              required
            >
              <option value="Unknown">Unknown</option>
              <option value="Urban">Urban</option>
              <option value="Semiurban">Semi-urban</option>
              <option value="Rural">Rural</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Education Level
            </label>
            <select
              value={formData.education}
              onChange={(e) => handleChange('education', e.target.value)}
              className="unknown-input w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 bg-white"
              required
            >
              <option value="Unknown">Unknown</option>
              <option value="Graduate">Graduate</option>
              <option value="Not Graduate">Not Graduate</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-4 rounded-md font-medium hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {isLoading ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              Processing...
            </div>
          ) : (
            'Check Eligibility'
          )}
        </button>
      </form>
    </div>
  );
}
