// 日期选择器中禁用今天之后的日期（只限制日期，不限制时间）
export function isFutureDate(date) {
    return date > new Date()
}