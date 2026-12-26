export function calc(text: string, value: number) {
  const input = text.replace(/\s/g, '').replace(/^([+*/-])=/, (_, op: string) => value + op);
  const parts = input.match(/(?:\d+\.?\d*|\.\d+)|[+*/()-]/g);
  if (!parts || parts.join('') !== input) return value;
  let i = 0;
  function number(): number {
    const token = parts![i++];
    if (token === '(') {
      const v = sum();
      return parts![i++] === ')' ? v : NaN;
    }
    if (token === '-' || token === '+') return (token === '-' ? -1 : 1) * number();
    return Number(token);
  }
  function product() {
    let v = number();
    while (['*', '/'].includes(parts![i])) v = parts![i++] === '*' ? v * number() : v / number();
    return v;
  }
  function sum() {
    let v = product();
    while (['+', '-'].includes(parts![i])) v += parts![i++] === '+' ? product() : -product();
    return v;
  }
  const result = sum();
  return i === parts.length && Number.isFinite(result) ? result : value;
}
