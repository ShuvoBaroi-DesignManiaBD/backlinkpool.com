export const PLAN_LIMITS = {
  starter: {
    projects: 3,
    landingPagesPerProject: 5,
    price: 0,
  },
  professional: {
    projects: 10,
    landingPagesPerProject: 15,
    price: 299,
  },
  enterprise: {
    projects: Infinity,
    landingPagesPerProject: Infinity,
    price: 999,
  },
} as const;

export type PlanType = keyof typeof PLAN_LIMITS;
