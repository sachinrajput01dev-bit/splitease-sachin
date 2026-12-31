
import { useEffect, useState, type CSSProperties } from 'react'
import { ArrowDownLeft, ArrowRight, Split } from 'lucide-react'
import { cn } from 'cn'
import './split-loader.css'

const ANIMATION_MS = 6400
const STATUS_INTERVAL_MS = 1600

const STATUS_STEPS = [
  'Checking your session',
  'Splitting the bill between friends',
  'Tallying who owes what',
  'Settling up',
]

const RECIPIENTS = [
  { initials: 'YS', name: 'You', note: 'Your share', amount: 'INR 400' },
  { initials: 'RV', name: 'Rahul', note: 'Settled up', amount: 'INR 400' },
  { initials: 'KP', name: 'Karan', note: 'Settled up', amount: 'INR 400' },
]

type SplitLoaderProps = {
  /** Called once the loader has finished fading out. */
  onFinished?: () => void
  className?: string
}

export function SplitLoader({ onFinished, className }: SplitLoaderProps) {
  const [exiting, setExiting] = useState(false)
  const [statusIndex, setStatusIndex] = useState(0)

  useEffect(() => {
    const statusTimer = window.setInterval(() => {
      setStatusIndex((index) => (index + 1) % STATUS_STEPS.length)
    }, STATUS_INTERVAL_MS)
    const fadeTimer = window.setTimeout(() => setExiting(true), ANIMATION_MS)
    const finishTimer = window.setTimeout(() => onFinished?.(), ANIMATION_MS + 260)
    return () => {
      window.clearInterval(statusTimer)
      window.clearTimeout(fadeTimer)
      window.clearTimeout(finishTimer)
    }
  }, [onFinished])

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy={!exiting}
      className={cn('split-loader fixed inset-0 z-[100]', exiting && 'is-done', className)}
    >
      <div className="split-loader__motion" aria-hidden="true">
        <div className="split-loader__scene">
          <div className="split-loader__card">
            <span className="split-loader__eyebrow">Trip night out</span>
            <span className="split-loader__amount-plate">
              <span className="split-loader__amount split-loader__amount--total">INR 1,200</span>
              <span className="split-loader__amount split-loader__amount--share">INR 400 each</span>
            </span>
            <span className="split-loader__caption">One bill, three friends</span>
            <span className="split-loader__pill">
              <Split />
              3-way split
            </span>
          </div>

          <div className="split-loader__flow" />

          <div className="split-loader__rows">
            {RECIPIENTS.map((person, index) => (
              <div key={person.initials} className="split-loader__row" style={{ '--i': index } as CSSProperties}>
                <span className="split-loader__avatar">{person.initials}</span>
                <span className="split-loader__who">
                  <span className="split-loader__name">{person.name}</span>
                  <span className="split-loader__sub">{person.note}</span>
                </span>
                <span className="split-loader__value">{person.amount}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="split-loader__status">
          <span className="split-loader__pulse">
            <i />
            <i />
            <i />
          </span>
          <span>{STATUS_STEPS[statusIndex]}</span>
        </div>

        <span className="split-loader__bar">
          <span className="split-loader__bar-fill" />
        </span>

        <span className="split-loader__brand">
          <span className="brand-mark">
            <ArrowRight />
            <ArrowDownLeft />
          </span>
          <span>
            Split<span className="text-primary">Easy</span>
          </span>
        </span>
      </div>

      <span className="sr-only">
        Checking your session and splitting expenses. This only takes a moment.
      </span>
    </div>
  )
}