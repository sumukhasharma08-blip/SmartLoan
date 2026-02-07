import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  loanApplications: defineTable({
    userId: v.id("users"),
    age: v.number(),
    gender: v.string(),
    income: v.number(),
    employmentType: v.string(),
    // Support both old and new field names during migration
    creditHistory: v.optional(v.string()),
    creditScore: v.optional(v.number()),
    existingEMIs: v.number(),
    loanAmount: v.number(),
    loanTenure: v.number(),
    propertyArea: v.string(),
    education: v.string(),
    prediction: v.object({
      approved: v.boolean(),
      probability: v.number(),
      riskLevel: v.string(),
      reasons: v.array(v.string()),
      recommendations: v.array(v.string()),
      featureImportance: v.array(v.object({
        feature: v.string(),
        importance: v.number()
      }))
    }),
    timestamp: v.number()
  }).index("by_user", ["userId"]),
  
  modelMetrics: defineTable({
    modelName: v.string(),
    accuracy: v.number(),
    rocAuc: v.number(),
    precision: v.number(),
    recall: v.number(),
    f1Score: v.number(),
    trainedAt: v.number()
  }).index("by_model", ["modelName"])
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
