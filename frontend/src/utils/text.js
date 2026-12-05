// 文字超过 maxLength 个字符时截断并加上省略号（省略号不计入长度，emoji 算 1 个字符）；未超过时原样回传
export function truncateText(text, maxLength) {
    const chars = Array.from(text)
    if (chars.length <= maxLength) return text
    return chars.slice(0, maxLength).join('') + '…'
}