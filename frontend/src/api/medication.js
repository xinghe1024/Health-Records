import http from './http'
import { USE_MOCK } from './config'

import {
    mockCreateMedicationPlan,
    mockListMedicationPlans,
    mockUpdateMedicationPlan,
} from "./mock/medication"

export function listMedicationPlans() {
    if (USE_MOCK) return mockListMedicationPlans()
    return http.get('/medication-plans')
}

export function createMedicationPlan(payload) {
    if (USE_MOCK) return mockCreateMedicationPlan(payload)
    return http.post('/medication-plans', payload)
}

export function updateMedicationPlan(planId, changes) {
    if (USE_MOCK) return mockUpdateMedicationPlan(planId, changes)
    return http.patch(`/medication-plans/${planId}`, changes)
}