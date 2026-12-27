// 只在显式启动本地复测时留存一局事件，绝不发出网络请求。
export type Trace = (event: string, info?: Record<string, string | number | boolean>) => void
export function testTrace(seconds: () => number): Trace | undefined {
  if (typeof window === 'undefined' || !['localhost', '127.0.0.1', '[::1]', ''].includes(location.hostname))
    return
  if (new URLSearchParams(location.search).get('trace') !== '1') return
  const start = performance.now()
  const events: Array<Record<string, string | number | boolean>> = []
  Object.assign(window, { baguaEvents: events })
  return (event, info) => {
    if (events.length >= 15000) events.splice(0, 1000)
    events.push({
      event,
      time: +seconds().toFixed(3),
      wall: +((performance.now() - start) / 1000).toFixed(3),
      ...info,
    })
  }
}
