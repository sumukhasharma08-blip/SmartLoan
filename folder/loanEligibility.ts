import { query, mutation, action } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

type QueryCtx = {
  db: any;
};

export const submitLoanApplication = mutation({
  args: {
    age: v.number(),
    gender: v.string(),
    income: v.number(),
    employmentType: v.string(),
    creditScore: v.number(),
    existingEMIs: v.number(),
    loanAmount: v.number(),
    loanTenure: v.number(),
    propertyArea: v.string(),
    education: v.string()
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("User must be authenticated");
    }

    // For now, we'll call the prediction directly in the mutation
    // In a real app, you'd use the scheduler for heavy ML computations
    
    // Get prediction synchronously for demo purposes
    const features = preprocessFeatures(args);
    const prediction = await runMLModel(features);
    
    // Store the application
    const applicationId = await ctx.db.insert("loanApplications", {
      userId,
      ...args,
      prediction,
      timestamp: Date.now()
    });

    return applicationId;
  }
});

export const predictLoanEligibility = action({
  args: {
    age: v.number(),
    gender: v.string(),
    income: v.number(),
    employmentType: v.string(),
    creditScore: v.number(),
    existingEMIs: v.number(),
    loanAmount: v.number(),
    loanTenure: v.number(),
    propertyArea: v.string(),
    education: v.string()
  },
  handler: async (ctx, args) => {
    // Simulate ML model prediction with realistic logic
    const features = preprocessFeatures(args);
    const prediction = await runMLModel(features);
    
    return prediction;
  }
});

export const getUserApplications = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    return await ctx.db
      .query("loanApplications")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(10);
  }
});

export const getModelMetrics = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("modelMetrics").collect();
  }
});

// Helper functions for ML simulation
function preprocessFeatures(data: any) {
  // Encode categorical variables
  const genderEncoded = data.gender === "Male" ? 1 : 0;
  const employmentEncoded = ((): number => {
    const mapping: Record<string, number> = {
      "Salaried": 1,
      "Self-Employed": 2,
      "Business": 3,
      "Unemployed": 0
    };
    return mapping[data.employmentType] || 0;
  })();
  
  // Normalize credit score (300-850 range to 0-1)
  const creditScoreNormalized = (data.creditScore - 300) / 550;
  
  const propertyAreaEncoded = ((): number => {
    const mapping: Record<string, number> = {
      "Urban": 2,
      "Semiurban": 1,
      "Rural": 0
    };
    return mapping[data.propertyArea] || 0;
  })();
  
  const educationEncoded = data.education === "Graduate" ? 1 : 0;
  
  // Calculate derived features
  const loanToIncomeRatio = data.loanAmount / (data.income * 12);
  const emiToIncomeRatio = (data.existingEMIs + calculateEMI(data.loanAmount, data.loanTenure)) / data.income;
  
  return {
    age: data.age,
    gender: genderEncoded,
    income: data.income,
    employment: employmentEncoded,
    creditScore: data.creditScore,
    creditScoreNormalized,
    existingEMIs: data.existingEMIs,
    loanAmount: data.loanAmount,
    loanTenure: data.loanTenure,
    propertyArea: propertyAreaEncoded,
    education: educationEncoded,
    loanToIncomeRatio,
    emiToIncomeRatio
  };
}

function calculateEMI(loanAmount: number, tenure: number): number {
  const rate = 0.08 / 12; // 8% annual rate
  const months = tenure * 12;
  return (loanAmount * rate * Math.pow(1 + rate, months)) / (Math.pow(1 + rate, months) - 1);
}

async function runMLModel(features: any) {
  // Simulate ensemble model prediction
  const logisticScore = predictLogistic(features);
  const randomForestScore = predictRandomForest(features);
  const gradientBoostingScore = predictGradientBoosting(features);
  
  // Ensemble prediction (weighted average)
  const probability = (logisticScore * 0.3 + randomForestScore * 0.4 + gradientBoostingScore * 0.3);
  const approved = probability > 0.5;
  
  // Determine risk level
  let riskLevel = "High";
  if (probability > 0.7) riskLevel = "Low";
  else if (probability > 0.4) riskLevel = "Medium";
  
  // Generate feature importance
  const featureImportance = [
    { feature: "Credit Score", importance: 0.30 },
    { feature: "Income", importance: 0.20 },
    { feature: "Loan to Income Ratio", importance: 0.18 },
    { feature: "EMI to Income Ratio", importance: 0.15 },
    { feature: "Employment Type", importance: 0.12 },
    { feature: "Loan Amount", importance: 0.05 }
  ];
  
  // Generate reasons and recommendations
  const reasons = generateReasons(features, approved);
  const recommendations = generateRecommendations(features, approved);
  
  return {
    approved,
    probability: Math.round(probability * 100) / 100,
    riskLevel,
    reasons,
    recommendations,
    featureImportance
  };
}

function predictLogistic(features: any): number {
  // Simplified logistic regression simulation with credit score emphasis
  let score = 0.3;
  
  // Credit score is now the most important factor
  if (features.creditScore >= 750) score += 0.4;
  else if (features.creditScore >= 700) score += 0.3;
  else if (features.creditScore >= 650) score += 0.15;
  else if (features.creditScore >= 600) score += 0.05;
  else score -= 0.2;
  
  if (features.income > 50000) score += 0.2;
  if (features.emiToIncomeRatio < 0.4) score += 0.15;
  if (features.employment >= 1) score += 0.1;
  if (features.age >= 25 && features.age <= 60) score += 0.05;
  
  if (features.loanToIncomeRatio > 5) score -= 0.2;
  if (features.existingEMIs > features.income * 0.3) score -= 0.15;
  
  return Math.max(0, Math.min(1, score));
}

function predictRandomForest(features: any): number {
  // Simplified random forest simulation
  let score = 0.3;
  
  // Tree 1: Credit Score and Income focused
  if (features.creditScore >= 750 && features.income > 40000) score += 0.5;
  else if (features.creditScore >= 700) score += 0.3;
  else if (features.creditScore >= 650) score += 0.15;
  else if (features.income > 60000) score += 0.1;
  
  // Tree 2: EMI and Loan focused
  if (features.emiToIncomeRatio < 0.3) score += 0.3;
  else if (features.emiToIncomeRatio < 0.5) score += 0.1;
  
  if (features.loanToIncomeRatio < 3) score += 0.2;
  
  return Math.max(0, Math.min(1, score));
}

function predictGradientBoosting(features: any): number {
  // Simplified gradient boosting simulation
  let score = 0.2;
  
  // Boost 1: Primary factors (credit score emphasis)
  if (features.creditScore >= 750) score += 0.4;
  else if (features.creditScore >= 700) score += 0.3;
  else if (features.creditScore >= 650) score += 0.15;
  
  if (features.income > 45000) score += 0.25;
  
  // Boost 2: Risk factors
  if (features.emiToIncomeRatio < 0.35) score += 0.2;
  if (features.employment >= 1) score += 0.15;
  
  // Boost 3: Fine-tuning
  if (features.age >= 30 && features.age <= 55) score += 0.1;
  if (features.propertyArea >= 1) score += 0.05;
  
  // Penalties
  if (features.loanToIncomeRatio > 4) score -= 0.25;
  if (features.existingEMIs > features.income * 0.4) score -= 0.2;
  if (features.creditScore < 600) score -= 0.3;
  
  return Math.max(0, Math.min(1, score));
}

function generateReasons(features: any, approved: boolean): string[] {
  const reasons = [];
  
  if (approved) {
    if (features.creditScore >= 750) reasons.push("Excellent credit score");
    else if (features.creditScore >= 700) reasons.push("Good credit score");
    if (features.income > 50000) reasons.push("Strong income profile");
    if (features.emiToIncomeRatio < 0.4) reasons.push("Manageable debt-to-income ratio");
    if (features.employment >= 1) reasons.push("Stable employment status");
  } else {
    if (features.creditScore < 650) reasons.push("Credit score below recommended threshold");
    if (features.income < 30000) reasons.push("Insufficient income");
    if (features.emiToIncomeRatio > 0.5) reasons.push("High existing debt burden");
    if (features.loanToIncomeRatio > 5) reasons.push("Loan amount too high relative to income");
  }
  
  return reasons;
}

function generateRecommendations(features: any, approved: boolean): string[] {
  const recommendations = [];
  
  if (!approved) {
    if (features.creditScore < 700) {
      recommendations.push(`Improve credit score to at least 700 (current: ${features.creditScore})`);
    }
    if (features.loanToIncomeRatio > 4) {
      recommendations.push("Consider reducing loan amount by " + Math.round((features.loanToIncomeRatio - 3) * features.income * 12 / 100000) * 100000);
    }
    if (features.emiToIncomeRatio > 0.4) {
      recommendations.push("Pay down existing debts to reduce EMI burden");
    }
    if (features.income < 40000) {
      recommendations.push("Increase income or add a co-applicant");
    }
  } else {
    recommendations.push("Consider loan insurance for added security");
    recommendations.push("Set up automatic EMI payments");
    if (features.creditScore >= 750) {
      recommendations.push("You may qualify for better interest rates");
    }
  }
  
  return recommendations;
}
