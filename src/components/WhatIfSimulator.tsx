import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { LoanApplication } from './LoanEligibilityChecker';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTrophy, FaChartLine, FaMoneyBillWave, FaClock, FaCheckCircle } from 'react-icons/fa';

interface WhatIfSimulatorProps {
  onSimulate: (application: LoanApplication) => void;
  isLoading: boolean;
  currentApplication: LoanApplication | null;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  unlocked: boolean;
}

export function WhatIfSimulator({ onSimulate, isLoading, currentApplication }: WhatIfSimulatorProps) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<LoanApplication>({
    age: 30,
    gender: 'Male',
    income: 50000,
    employmentType: 'Salaried',
    creditScore: 750,
    existingEMIs: 0,
    loanAmount: 500000,
    loanTenure: 15,
    propertyArea: 'Urban',
    education: 'Graduate'
  });

  const [achievements, setAchievements] = useState<Achievement[]>([
    {
      id: 'low_emi',
      title: 'Budget Master',
      description: 'Keep EMI below 40% of income',
      icon: <FaMoneyBillWave className="text-yellow-500" />,
      unlocked: false
    },
    {
      id: 'high_credit',
      title: 'Credit Champion',
      description: 'Achieve credit score of 800+',
      icon: <FaChartLine className="text-blue-500" />,
      unlocked: false
    },
    {
      id: 'quick_payoff',
      title: 'Early Bird',
      description: 'Set loan tenure under 10 years',
      icon: <FaClock className="text-green-500" />,
      unlocked: false
    }
  ]);
  
  const [showAchievement, setShowAchievement] = useState<Achievement | null>(null);

  // Update form data when currentApplication changes
  useEffect(() => {
    if (currentApplication) {
      setFormData(currentApplication);
    }
  }, [currentApplication]);

  const handleChange = (field: keyof LoanApplication, value: string | number) => {
    const newData = {
      ...formData,
      [field]: value
    };
    setFormData(newData);
    
    // Auto-simulate on change with debounce
    setTimeout(() => {
      onSimulate(newData);
    }, 500);
  };

  const calculateEMI = (loanAmount: number, tenureMonths: number): number => {
    if (!loanAmount || !tenureMonths) return 0;
    const rate = 0.08 / 12; // 8% annual rate
    return (loanAmount * rate * Math.pow(1 + rate, tenureMonths)) / (Math.pow(1 + rate, tenureMonths) - 1);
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

  const emi = calculateEMI(formData.loanAmount, formData.loanTenure);
  const totalEMI = formData.existingEMIs + emi;
  const emiToIncomeRatio = (totalEMI / formData.income) * 100;
  
  // Check and unlock achievements
  const checkAchievements = useCallback(() => {
    const updatedAchievements = [...achievements];
    let newAchievement = null;
    
    // Budget Master - EMI < 40% of income
    if (emiToIncomeRatio < 40 && !achievements[0].unlocked) {
      updatedAchievements[0].unlocked = true;
      newAchievement = updatedAchievements[0];
    }
    
    // Credit Champion - Score >= 800
    if (formData.creditScore >= 800 && !achievements[1].unlocked) {
      updatedAchievements[1].unlocked = true;
      newAchievement = newAchievement || updatedAchievements[1];
    }
    
    // Early Bird - Tenure < 10 years
    if (formData.loanTenure < 10 && !achievements[2].unlocked) {
      updatedAchievements[2].unlocked = true;
      newAchievement = newAchievement || updatedAchievements[2];
    }
    
    setAchievements(updatedAchievements);
    
    if (newAchievement) {
      setShowAchievement(newAchievement);
      setTimeout(() => setShowAchievement(null), 3000);
    }
  }, [emiToIncomeRatio, formData.creditScore, formData.loanTenure, achievements]);

  useEffect(() => {
    checkAchievements();
  }, [checkAchievements]);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-sm h-16 flex justify-between items-center border-b shadow-sm px-6">
        <div className="flex items-center space-x-3">
          <motion.div 
            className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 0.5 }}
          >
            <FaChartLine className="text-white text-lg" />
          </motion.div>
          <h2 className="text-xl font-bold text-gray-900">
            What-If Simulator
          </h2>
        </div>
        <button
          onClick={() => navigate('/')}
          className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-gray-700 flex items-center space-x-2"
        >
          <span>←</span>
          <span>Return to Home</span>
        </button>
      </header>

      <AnimatePresence>
        {showAchievement && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute right-6 top-6 bg-green-50 border border-green-200 text-green-700 px-4 py-2 rounded-lg flex items-center space-x-2"
          >
            <FaCheckCircle className="text-green-500" />
            <span>Unlocked: {showAchievement.title}!</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-6 overflow-x-auto">
        {/* Financial Impact */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-5 shadow-sm border border-blue-100"
        >
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center">
            <FaChartLine className="mr-2 text-blue-500" /> Financial Impact
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <motion.div 
              whileHover={{ scale: 1.03 }}
              className="bg-white p-3 rounded-lg shadow-sm border border-gray-100"
            >
              <div className="text-gray-500 text-xs font-medium mb-1">Monthly EMI</div>
              <div className="font-bold text-xl text-gray-800">₹{Math.round(emi).toLocaleString()}</div>
              <div className="text-xs text-gray-500 mt-1">
                {emi > 0 ? `Over ${formData.loanTenure.toLocaleString()} months` : 'No EMI'}
              </div>
            </motion.div>
            
            <motion.div 
              whileHover={{ scale: 1.03 }}
              className="bg-white p-3 rounded-lg shadow-sm border border-gray-100"
            >
              <div className="text-gray-500 text-xs font-medium mb-1">Total EMI Burden</div>
              <div className="font-bold text-xl text-gray-800">₹{Math.round(totalEMI).toLocaleString()}</div>
              <div className="text-xs text-gray-500 mt-1">
                {totalEMI > 0 ? `${((totalEMI / formData.income) * 100).toFixed(1)}% of income` : 'No existing EMIs'}
              </div>
            </motion.div>
            
            <motion.div 
              whileHover={{ scale: 1.03 }}
              className={`p-3 rounded-lg shadow-sm border ${
                emiToIncomeRatio > 50 ? 'bg-red-50 border-red-100' : 
                emiToIncomeRatio > 40 ? 'bg-yellow-50 border-yellow-100' : 'bg-green-50 border-green-100'
              }`}
            >
              <div className="text-gray-500 text-xs font-medium mb-1">EMI to Income Ratio</div>
              <div className={`font-bold text-xl ${
                emiToIncomeRatio > 50 ? 'text-red-600' : 
                emiToIncomeRatio > 40 ? 'text-yellow-600' : 'text-green-600'
              }`}>
                {emiToIncomeRatio.toFixed(1)}%
              </div>
              <div className="text-xs text-gray-600 mt-1">
                {emiToIncomeRatio > 50 ? 'High risk' : emiToIncomeRatio > 40 ? 'Moderate risk' : 'Healthy ratio'}
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Simulation Controls */}
        <div className="space-y-4">
          {/* Income Slider */}
          <motion.div 
            whileHover={{ scale: 1.01 }}
            className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm"
          >
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Monthly Income: ₹{formData.income.toLocaleString()}
              </label>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => handleChange('income', Math.max(20000, formData.income - 5000))}
                  className="px-2 py-1 text-xs rounded-md border border-gray-200 text-gray-600 hover:bg-gray-100"
                >
                  −
                </button>
                <span className="text-sm font-semibold bg-blue-50 text-blue-700 px-2 py-1 rounded">
                  ₹{formData.income.toLocaleString()}
                </span>
                <button
                  type="button"
                  onClick={() => handleChange('income', Math.min(200000, formData.income + 5000))}
                  className="px-2 py-1 text-xs rounded-md border border-gray-200 text-gray-600 hover:bg-gray-100"
                >
                  +
                </button>
              </div>
            </div>
            <input
              type="range"
              min="20000"
              max="200000"
              step="5000"
              value={formData.income}
              onChange={(e) => handleChange('income', parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none"
              style={{
                backgroundImage: `linear-gradient(to right, #2563eb 0%, #2563eb ${(formData.income - 20000) / 1800}%, #e5e7eb ${(formData.income - 20000) / 1800}%, #e5e7eb 100%)`
              }}
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>₹20K</span>
              <span>₹110K</span>
              <span>₹200K</span>
            </div>
          </motion.div>

          {/* Credit Score Slider */}
          <motion.div 
            whileHover={{ scale: 1.01 }}
            className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm"
          >
            <div className="flex justify-between items-center mb-2">
              <div>
                <span className="block text-sm font-medium text-gray-700">Credit Score: {formData.creditScore}</span>
                <span className={`text-xs ${getCreditScoreColor(formData.creditScore)} font-medium`}>
                  {getCreditScoreLabel(formData.creditScore)}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => handleChange('creditScore', Math.max(300, formData.creditScore - 10))}
                  className="px-2 py-1 text-xs rounded-md border border-gray-200 text-gray-600 hover:bg-gray-100"
                >
                  −
                </button>
                <div className={`px-2 py-1 rounded-full text-xs font-bold ${
                  formData.creditScore >= 750 ? 'bg-green-100 text-green-800' :
                  formData.creditScore >= 650 ? 'bg-blue-100 text-blue-800' :
                  formData.creditScore >= 550 ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
              }`}>
                  {formData.creditScore}
                </div>
                <button
                  type="button"
                  onClick={() => handleChange('creditScore', Math.min(900, formData.creditScore + 10))}
                  className="px-2 py-1 text-xs rounded-md border border-gray-200 text-gray-600 hover:bg-gray-100"
                >
                  +
                </button>
              </div>
            </div>
            <input
              type="range"
              min="300"
              max="900"
              step="10"
              value={formData.creditScore}
              onChange={(e) => handleChange('creditScore', parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none"
              style={{
                backgroundImage: `linear-gradient(to right, 
                  ${formData.creditScore >= 300 ? '#ef4444' : '#e5e7eb'} 0%, 
                  ${formData.creditScore >= 450 ? '#f59e0b' : '#e5e7eb'} 25%, 
                  ${formData.creditScore >= 600 ? '#3b82f6' : '#e5e7eb'} 50%, 
                  ${formData.creditScore >= 750 ? '#10b981' : '#e5e7eb'} 75%, 
                  #e5e7eb 100%`
              }}
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>300</span>
              <span>450</span>
              <span>600</span>
              <span>750</span>
              <span>900</span>
            </div>
          </motion.div>

          {/* Loan Amount */}
          <motion.div 
            whileHover={{ scale: 1.01 }}
            className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm"
          >
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Loan Amount: ₹{formData.loanAmount.toLocaleString()}
              </label>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => handleChange('loanAmount', Math.max(100000, formData.loanAmount - 100000))}
                  className="px-2 py-1 text-xs rounded-md border border-gray-200 text-gray-600 hover:bg-gray-100"
                >
                  −
                </button>
                <span className="text-sm font-semibold bg-purple-50 text-purple-700 px-2 py-1 rounded">
                  ₹{(formData.loanAmount / 100000).toFixed(1)}L
                </span>
                <button
                  type="button"
                  onClick={() => handleChange('loanAmount', Math.min(10000000, formData.loanAmount + 100000))}
                  className="px-2 py-1 text-xs rounded-md border border-gray-200 text-gray-600 hover:bg-gray-100"
                >
                  +
                </button>
              </div>
            </div>
            <input
              type="range"
              min="100000"
              max="10000000"
              step="10000"
              value={formData.loanAmount}
              onChange={(e) => handleChange('loanAmount', parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none"
              style={{
                backgroundImage: `linear-gradient(to right, #8b5cf6 0%, #8b5cf6 ${(formData.loanAmount - 100000) / 9900000 * 100}%, #e5e7eb ${(formData.loanAmount - 100000) / 9900000 * 100}%, #e5e7eb 100%)`
              }}
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>₹1L</span>
              <span>₹25L</span>
              <span>₹50L</span>
              <span>₹75L</span>
              <span>₹1Cr</span>
            </div>
          </motion.div>

          {/* Loan Tenure */}
          <motion.div 
            whileHover={{ scale: 1.01 }}
            className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm"
          >
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Loan Tenure (months)
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="range"
                  min="1"
                  max="360"
                  step="1"
                  value={formData.loanTenure}
                  onChange={(e) => handleChange('loanTenure', parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none"
                />
                <span className="text-sm text-gray-600 w-32">
                  {Math.floor(formData.loanTenure / 12)}y {formData.loanTenure % 12}m
                </span>
                <div className="flex items-center space-x-1">
                  <button
                    type="button"
                    onClick={() => handleChange('loanTenure', Math.max(1, formData.loanTenure - 6))}
                    className="px-2 py-1 text-xs rounded-md border border-gray-200 text-gray-600 hover:bg-gray-100"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChange('loanTenure', Math.min(360, formData.loanTenure + 6))}
                    className="px-2 py-1 text-xs rounded-md border border-gray-200 text-gray-600 hover:bg-gray-100"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>1 month</span>
              <span>120 months</span>
              <span>240 months</span>
              <span>360 months</span>
            </div>
          </motion.div>

          {/* Existing EMIs */}
          <motion.div 
            whileHover={{ scale: 1.01 }}
            className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm"
          >
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Existing EMIs
              </label>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => handleChange('existingEMIs', Math.max(0, formData.existingEMIs - 1000))}
                  className="px-2 py-1 text-xs rounded-md border border-gray-200 text-gray-600 hover:bg-gray-100"
                >
                  −
                </button>
                <span className="text-sm font-semibold bg-pink-50 text-pink-700 px-2 py-1 rounded">
                  ₹{formData.existingEMIs.toLocaleString()}
                </span>
                <button
                  type="button"
                  onClick={() => handleChange('existingEMIs', Math.min(100000, formData.existingEMIs + 1000))}
                  className="px-2 py-1 text-xs rounded-md border border-gray-200 text-gray-600 hover:bg-gray-100"
                >
                  +
                </button>
              </div>
            </div>
            <input
              type="range"
              min="0"
              max="100000"
              step="1000"
              value={formData.existingEMIs}
              onChange={(e) => handleChange('existingEMIs', parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none"
              style={{
                backgroundImage: `linear-gradient(to right, #ec4899 0%, #ec4899 ${formData.existingEMIs / 1000}%, #e5e7eb ${formData.existingEMIs / 1000}%, #e5e7eb 100%)`
              }}
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>₹0</span>
              <span>₹25K</span>
              <span>₹50K</span>
              <span>₹75K</span>
              <span>₹1L</span>
            </div>
          </motion.div>

          {/* Quick Scenarios */}
          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                const optimizedData = {
                  ...formData,
                  creditScore: Math.min(800, formData.creditScore + 50),
                  existingEMIs: Math.max(0, formData.existingEMIs - 5000)
                };
                setFormData(optimizedData);
                onSimulate(optimizedData);
              }}
              className="px-3 py-1.5 bg-green-100 text-green-800 rounded-md hover:bg-green-200 transition-colors text-sm flex items-center"
              disabled={isLoading}
            >
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Optimize for Approval
            </button>
            <button
              type="button"
              onClick={() => {
                const conservativeData = {
                  ...formData,
                  creditScore: 780,
                  loanAmount: Math.min(formData.income * 24, formData.loanAmount),
                  loanTenure: Math.min(15, formData.loanTenure),
                  existingEMIs: 0
                };
                setFormData(conservativeData);
                onSimulate(conservativeData);
              }}
              className="px-3 py-1.5 bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200 transition-colors text-sm flex items-center"
              disabled={isLoading}
            >
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Conservative Approach
            </button>
            <button
              type="button"
              onClick={() => {
                const aggressiveData = {
                  ...formData,
                  loanAmount: formData.income * 60,
                  loanTenure: 30,
                  creditScore: 750
                };
                setFormData(aggressiveData);
                onSimulate(aggressiveData);
              }}
              className="px-3 py-1.5 bg-orange-100 text-orange-800 rounded-md hover:bg-orange-200 transition-colors text-sm flex items-center"
              disabled={isLoading}
            >
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
              Maximum Loan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
