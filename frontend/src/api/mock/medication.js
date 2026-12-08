import dayjs from 'dayjs'
import { mockError, mockResponse } from './utils'

function daysFromToday(days) {
    return dayjs().add(days, 'day').format('YYYY-MM-DD')
}

const medicationPlans = [
    // 长期服用（end_date: null），一天两次 预期  active
    { id: 1, medication_name: '二甲双胍', dosage: '850mg', times: ['08:00', '18:30'], start_date: daysFromToday(-14), end_date: null, note: '餐后服用', },
    // 长期服用，一天一次 预期 active
    { id: 2, medication_name: '格列美脲', dosage: '2mg', times: ['08:00'], start_date: daysFromToday(-14), end_date: null, note: '', },
    // 已停用：调整剂量前的旧计划（之后由 id 1 接续） 预期 STOPPED
    { id: 3, medication_name: '二甲双胍', dosage: '500mg', times: ['08:00', '18:30'], start_date: daysFromToday(-40), end_date: daysFromToday(-15), note: '', },
    // 有结束日期、但还没到（例如开了 14 天的药，还剩 5 天） 预期 active
    { id: 4, medication_name: '阿卡波糖', dosage: '1片', times: ['08:00', '12:00', '18:00'], start_date: daysFromToday(-9), end_date: daysFromToday(4), note: '', },
    // 边界：end_date 刚好是今天，算服用中 预期 active
    { id: 5, medication_name: '西格列汀', dosage: '100mg', times: ['08:00'], start_date: daysFromToday(-13), end_date: daysFromToday(0), note: '餐后服用', },
    // start_date 在未来（医生开了下周才开始吃的药） 预期 upcoming
    { id: 6, medication_name: '甘精胰岛素', dosage: '10 U', times: ['21:30'], start_date: daysFromToday(7), end_date: null, note: '睡前注射', },
    // start_date 在今天 应该算作服用中 预期 active
    { id: 7, medication_name: '达格列净', dosage: '10mg', times: ['08:00'], start_date: daysFromToday(0), end_date: null, note: '', },
]

let nextId = medicationPlans.length + 1

export function mockListMedicationPlans() {
    const sortedPlans = [...medicationPlans].sort(
        (a, b) => new Date(b.start_date) - new Date(a.start_date)
    )
    return mockResponse(sortedPlans)
}

export function mockCreateMedicationPlan(payload) {
    const plan = { ...payload, id: nextId++ }
    medicationPlans.push(plan)
    return mockResponse(plan)
}

export function mockUpdateMedicationPlan(planId, changes) {
    const index = medicationPlans.findIndex(plan => plan.id === planId)
    if (index === -1) return mockError(404, '用药计划不存在')

    medicationPlans[index] = { ...medicationPlans[index], ...changes, id: planId }
    return mockResponse(medicationPlans[index])
}