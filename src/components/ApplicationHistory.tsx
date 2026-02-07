import React from 'react';
import { LoanApplication } from './LoanEligibilityChecker';

interface ApplicationHistoryProps {
  applications: LoanApplication[];
  onSelect: (app: LoanApplication) => void;
}

export function ApplicationHistory({ applications, onSelect }: ApplicationHistoryProps) {
  if (applications.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 text-center text-gray-500">
        No previous applications found.
      </div>
    );
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-medium text-gray-900">Application History</h3>
      </div>
      <div className="divide-y divide-gray-200">
        {applications.map((app, index) => {
          const probability = Math.min(0.95, Math.max(0.1, 
            (app.income / 100000) * 0.8 * (app.creditScore / 850)
          ));
          const isApproved = app.income > 40000 && app.creditScore >= 650;
          
          return (
            <div 
              key={index} 
              className="p-6 hover:bg-gray-50 cursor-pointer"
              onClick={() => onSelect(app)}
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {app.loanAmount ? `₹${app.loanAmount.toLocaleString('en-IN')}` : 'N/A'}
                  </p>
                  <p className="text-sm text-gray-500">
                    {app.loanTenure} months • {app.propertyArea}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm">
                    <span className={isApproved ? 'text-green-600' : 'text-red-600'}>
                      {isApproved ? 'Approved' : 'Rejected'}
                    </span>
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatDate(app.submittedAt ?? Date.now())}
                  </p>
                </div>
              </div>
              <div className="mt-2 text-sm text-gray-500">
                <span>Probability: </span>
                <span className="font-medium">
                  {Math.round(probability * 100)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
