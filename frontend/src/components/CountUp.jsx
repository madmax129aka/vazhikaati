import { useEffect, useRef, useState } from 'react'

export default function CountUp({ value = 0, duration = 1200 }) {
  const [display, setDisplay] = useState(0)
  const startTimeRef = useRef(null)
  const frameRef = useRef(null)

  useEffect(() => {
    const target = Number(value) || 0
    startTimeRef.current = null

    function step(timestamp) {
      if (!startTimeRef.current) startTimeRef.current = timestamp
      const progress = Math.min((timestamp - startTimeRef.current) / duration, 1)
      setDisplay(Math.floor(progress * target))
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(step)
      } else {
        setDisplay(target)
      }
    }

    frameRef.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frameRef.current)
  }, [value, duration])

  return <span>{display}</span>
}
