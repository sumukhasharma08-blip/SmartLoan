import React from 'react';
import { LoanApplication, PredictionResult } from './LoanEligibilityChecker';

interface PredictionResultsProps {
  prediction: PredictionResult;
  application: LoanApplication;
  isLoading: boolean;
}

export function PredictionResults({ prediction, application, isLoading }: PredictionResultsProps) {
  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-3/4"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="h-24 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  const calculateEMI = (loanAmount: number, tenureMonths: number): number => {
    if (!loanAmount || !tenureMonths) return 0;
    const rate = 0.08 / 12; // 8% annual rate
    const months = tenureMonths;
    return (loanAmount * rate * Math.pow(1 + rate, months)) / (Math.pow(1 + rate, months) - 1);
  };

  const emi = calculateEMI(application.loanAmount, application.loanTenure);
  const totalInterest = Math.max(Math.round(emi * application.loanTenure - application.loanAmount), 0);

  return (
    <div className="space-y-6">
      {/* Main Result Card */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="text-center mb-6">
          <div className={`inline-flex items-center px-4 py-2 rounded-full text-lg font-semibold ${
            prediction.approved 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {prediction.approved ? '✅ Loan Approved' : '❌ Loan Rejected'}
          </div>
        </div>

        {/* Probability Gauge */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">Approval Probability</span>
            <span className="text-lg font-bold text-gray-900">{Math.round(prediction.probability * 100)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className={`h-3 rounded-full transition-all duration-500 ${
                prediction.probability > 0.7 ? 'bg-green-500' :
                prediction.probability > 0.4 ? 'bg-yellow-500' : 'bg-red-500'
              }`}
              style={{ width: `${prediction.probability * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Risk Level */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <span className="text-sm font-medium text-gray-700">Risk Level</span>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            prediction.riskLevel === 'Low' ? 'bg-green-100 text-green-800' :
            prediction.riskLevel === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
            'bg-red-100 text-red-800'
          }`}>
            {prediction.riskLevel}
          </span>
        </div>
      </div>

      {/* Loan Details */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Loan Details</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Loan Amount:</span>
            <span className="font-medium ml-2">₹{application.loanAmount.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-gray-600">Tenure:</span>
            <span className="font-medium ml-2">{application.loanTenure} months</span>
          </div>
          <div>
            <span className="text-gray-600">Monthly EMI:</span>
            <span className="font-medium ml-2">₹{Math.round(emi).toLocaleString()}</span>
          </div>
          <div>
            <span className="text-gray-600">Total Interest:</span>
            <span className="font-medium ml-2">₹{totalInterest.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Feature Importance */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Key Factors Influencing Decision</h3>
        <div className="space-y-3">
          {prediction.featureImportance.map((feature, index) => (
            <div key={index} className="flex items-center">
              <span className="text-sm text-gray-700 w-32 flex-shrink-0">{feature.feature}</span>
              <div className="flex-1 mx-3">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${feature.importance * 100}%` }}
                  ></div>
                </div>
              </div>
              <span className="text-sm font-medium text-gray-900 w-12 text-right">
                {Math.round(feature.importance * 100)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Reasons */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          {prediction.approved ? 'Reasons for Approval' : 'Reasons for Rejection'}
        </h3>
        <ul className="space-y-2">
          {prediction.reasons.map((reason, index) => (
            <li key={index} className="flex items-start">
              <span className={`w-2 h-2 rounded-full mt-2 mr-3 flex-shrink-0 ${
                prediction.approved ? 'bg-green-500' : 'bg-red-500'
              }`}></span>
              <span className="text-sm text-gray-700">{reason}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Recommendations */}
      {prediction.recommendations.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            {prediction.approved ? 'Recommendations' : 'Improvement Suggestions'}
          </h3>
          <ul className="space-y-2">
            {prediction.recommendations.map((recommendation, index) => (
              <li key={index} className="flex items-start">
                <span className="w-2 h-2 rounded-full bg-blue-500 mt-2 mr-3 flex-shrink-0"></span>
                <span className="text-sm text-gray-700">{recommendation}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
