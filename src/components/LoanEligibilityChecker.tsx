import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LoanForm } from './LoanForm';
import { PredictionResults } from './PredictionResults';
import { ApplicationHistory } from './ApplicationHistory';
import { WhatIfSimulator } from './WhatIfSimulator';

export interface LoanApplication {
  age: number;
  gender: string;
  income: number;
  employmentType: string;
  creditScore: number;
  existingEMIs: number;
  loanAmount: number;
  loanTenure: number; // in months
  propertyArea: string;
  education: string;
  submittedAt?: number;
}

export interface PredictionResult {
  approved: boolean;
  probability: number;
  riskLevel: string;
  reasons: string[];
  recommendations: string[];
  featureImportance: Array<{
    feature: string;
    importance: number;
  }>;
}

export function LoanEligibilityChecker() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'check' | 'history' | 'simulate'>('check');
  const [currentApplication, setCurrentApplication] = useState<LoanApplication>({
    age: 0,
    gender: 'Unknown',
    income: 0,
    employmentType: 'Unknown',
    creditScore: 0,
    existingEMIs: 0,
    loanAmount: 0,
    loanTenure: 1, // 1 month minimum
    propertyArea: 'Unknown',
    education: 'Unknown'
  });
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [applications, setApplications] = useState<LoanApplication[]>([]);

  useEffect(() => {
    // Load saved applications from localStorage on component mount
    const savedApplications = localStorage.getItem('loanApplications');
    if (savedApplications) {
      setApplications(JSON.parse(savedApplications));
    }
  }, []);

  useEffect(() => {
    if (!user) {
      setApplications([]);
      localStorage.removeItem('loanApplications');
    }
  }, [user]);

  const handleSubmitApplication = async (application: LoanApplication) => {
    setIsLoading(true);
    const applicationWithTimestamp = {
      ...application,
      submittedAt: Date.now()
    };
    setCurrentApplication(applicationWithTimestamp);
    
    try {
      // Simulate API call with timeout
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Generate mock prediction
      const mockResult: PredictionResult = {
        approved: application.income > 40000 && application.creditScore >= 650,
        probability: Math.min(0.95, Math.max(0.1, (application.income / 100000) * 0.8 * (application.creditScore / 850))),
        riskLevel: application.income > 60000 && application.creditScore >= 700 ? 'Low' : 'Medium',
        reasons: ['Income analysis', 'Credit score assessment'],
        recommendations: ['Consider insurance'],
        featureImportance: [
          { feature: 'Income', importance: 0.3 },
          { feature: 'Credit Score', importance: 0.25 },
          { feature: 'Loan Amount', importance: 0.2 },
          { feature: 'Employment Type', importance: 0.15 },
          { feature: 'Loan Tenure', importance: 0.1 }
        ]
      };
      
      // Save application to local storage
      const updatedApplications = [...applications, applicationWithTimestamp];
      setApplications(updatedApplications);
      localStorage.setItem('loanApplications', JSON.stringify(updatedApplications));
      
      setPrediction(mockResult);
      setActiveTab('check');
    } catch (error) {
      console.error('Error processing application:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSimulation = async (application: LoanApplication) => {
    setIsLoading(true);
    try {
      // Mock simulation result
      const mockResult: PredictionResult = {
        approved: application.income > 40000 && application.creditScore >= 650,
        probability: Math.min(0.95, Math.max(0.1, (application.income / 100000) * 0.8 * (application.creditScore / 850))),
        riskLevel: application.income > 60000 && application.creditScore >= 700 ? 'Low' : 'Medium',
        reasons: ['Simulation analysis'],
        recommendations: ['Adjust parameters'],
        featureImportance: [
          { feature: 'Income', importance: 0.3 },
          { feature: 'Credit Score', importance: 0.25 }
        ]
      };
      setPrediction(mockResult);
      setCurrentApplication(application);
    } catch (error) {
      console.error('Error running simulation:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">
          {activeTab === 'check' ? 'Check Eligibility' : activeTab === 'simulate' ? 'What-If Simulator' : 'Application History'}
        </h1>
        <button
          onClick={() => navigate('/')}
          className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-gray-700 flex items-center space-x-2"
        >
          <span>←</span>
          <span>Return to Home</span>
        </button>
      </div>
      <div className="flex space-x-2 overflow-x-auto pb-2">
        <button
          onClick={() => setActiveTab('check')}
          className={`px-4 py-2 rounded-lg whitespace-nowrap ${
            activeTab === 'check'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          Check Eligibility
        </button>
        <button
          className={`px-6 py-3 font-medium text-sm rounded-t-lg transition-colors ${
            activeTab === 'simulate' 
              ? 'text-white bg-blue-600 shadow-md' 
              : 'text-gray-600 hover:bg-gray-50'
          }`}
          onClick={() => setActiveTab('simulate')}
        >
          What-If Simulator
        </button>
        <button
          className={`px-6 py-3 font-medium text-sm rounded-t-lg transition-colors ${
            activeTab === 'history' 
              ? 'text-white bg-blue-600 shadow-md' 
              : 'text-gray-600 hover:bg-gray-50'
          }`}
          onClick={() => setActiveTab('history')}
        >
          Application History
        </button>
      </div>

      <div className="mt-6 bg-white rounded-xl shadow-sm p-6">
        {activeTab === 'check' && (
          <div className="space-y-6">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
              <h3 className="text-lg font-medium text-blue-800 mb-2">Check Your Eligibility</h3>
              <p className="text-blue-700">
                Fill in your details to check if you qualify for a loan and see your approval chances.
              </p>
            </div>
            <LoanForm 
              onSubmit={handleSubmitApplication} 
              isLoading={isLoading}
              title="Loan Application"
              initialData={currentApplication}
            />
            {prediction && (
              <PredictionResults 
                prediction={prediction}
                application={currentApplication}
                isLoading={isLoading}
              />
            )}
          </div>
        )}

        {activeTab === 'simulate' && (
          <div className="space-y-6">
            <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
              <h3 className="text-lg font-medium text-indigo-800 mb-2">What-If Simulator</h3>
              <p className="text-indigo-700">
                Adjust the sliders to see how different loan scenarios affect your monthly payments and eligibility.
              </p>
            </div>
            <WhatIfSimulator 
              onSimulate={handleSimulation}
              isLoading={isLoading}
              currentApplication={currentApplication}
            />
            {prediction && (
              <PredictionResults
                prediction={prediction}
                application={currentApplication}
                isLoading={isLoading}
              />
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-6">
            <div className="bg-green-50 p-4 rounded-lg border border-green-100">
              <h3 className="text-lg font-medium text-green-800 mb-2">Application History</h3>
              <p className="text-green-700">
                Review your previous loan applications and their outcomes.
              </p>
            </div>
            <ApplicationHistory 
              applications={applications} 
              onSelect={(app) => {
                setCurrentApplication(app);
                setActiveTab('check');
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
