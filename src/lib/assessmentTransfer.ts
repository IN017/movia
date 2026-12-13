import type { FitnessAssessment } from './fitnessAssessment'

let pendingAssessment: FitnessAssessment | null = null

export function setPendingAssessment(assessment: FitnessAssessment) {
  pendingAssessment = assessment
}

export function getPendingAssessment() {
  return pendingAssessment
}

export function clearPendingAssessment() {
  pendingAssessment = null
}
