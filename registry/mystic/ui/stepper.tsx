"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { prefersReducedMotion, shake, springTo } from "@/lib/mystic-motion"
import { Check } from "@/components/mystic/choice"
import { StatusIcon } from "@/components/mystic/status-icon"

type StepperStep<Value extends string = string> = {
  value: Value
  /** What is done there, in one or two words. */
  label: string
  /** A second, quieter line. */
  description?: React.ReactNode
  /** On the current step: it is being checked, or something in it has to be changed. */
  status?: "loading" | "error"
}

type StepperProps<Value extends string> = {
  /** Names the steps for screen readers. */
  label: string
  steps: readonly StepperStep<Value>[]
  /** The step that is open. */
  value: NoInfer<Value>
  /** Makes the steps that are done pressable, to go back to them. */
  onValueChange?: (value: Value) => void
  /** Every step can be opened, in any order. */
  free?: boolean
  /** The last step is done too. */
  complete?: boolean
  /** Below each other, with their content beside them where there is room. */
  orientation?: "horizontal" | "vertical"
  /** What it says where there is no room for all the labels. */
  countText?: (step: number, count: number) => string
  /** Read out after the name of a step that is done. */
  doneText?: string
  /** One StepperContent for each step. */
  children?: React.ReactNode
  /** Applies to the whole, for example its width. */
  className?: string
}

const StepContext = React.createContext<{
  value: string
  steps: readonly StepperStep[]
}>({ value: "", steps: [] })

/** Shows how far someone is, and takes them there: one stone goes from step to step. */
function Stepper<Value extends string>({
  label,
  steps,
  value,
  onValueChange,
  free = false,
  complete = false,
  orientation = "horizontal",
  countText = (step, count) => `Step ${step} of ${count}`,
  doneText = "done",
  children,
  className,
}: StepperProps<Value>) {
  const at = Math.max(
    steps.findIndex((step) => step.value === value),
    0
  )
  const current = steps[at]
  const vertical = orientation === "vertical"
  const last = steps.length - 1
  // How many are behind the stone
  const done = complete ? steps.length : at
  const [before, setBefore] = React.useState(done)
  const [seen, setSeen] = React.useState(done)
  if (seen !== done) {
    setBefore(seen)
    setSeen(done)
  }

  const list = React.useRef<HTMLOListElement>(null)
  useStone(list, at, current?.status)

  return (
    <StepContext value={{ value, steps }}>
      <div
        data-slot="stepper"
        data-orientation={orientation}
        className={cn("@container text-start", className)}
      >
        <div
          className={cn(
            "grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-8",
            vertical &&
              children &&
              "@xl:grid-cols-[minmax(10rem,14rem)_minmax(0,1fr)]"
          )}
        >
          <nav aria-label={label} className="relative">
            <ol
              ref={list}
              style={
                {
                  "--mystic-way": Math.min(done, last),
                  gridTemplateColumns: vertical
                    ? undefined
                    : steps
                        .map((_, i) => (i === 0 || i === last ? "1fr" : "2fr"))
                        .join(" "),
                } as React.CSSProperties
              }
              className={cn(
                "relative grid transition-[--mystic-way] duration-(--mystic-duration) ease-mystic motion-reduce:transition-none",
                vertical && "grid-cols-[minmax(0,1fr)]"
              )}
            >
              {vertical ? null : (
                <li
                  role="presentation"
                  aria-hidden="true"
                  className="absolute inset-x-2.5 top-2.25 h-0.5 bg-mystic-ink/10 forced-colors:bg-[GrayText]"
                >
                  <span
                    style={{
                      scale: `calc(var(--mystic-way) / ${last || 1}) 1`,
                    }}
                    className="block h-full origin-left bg-mystic-ink rtl:origin-right"
                  />
                </li>
              )}
              {steps.map((step, index) => {
                const isDone = index < done
                const isHere = index === at && !complete
                const opens =
                  onValueChange && !isHere && (free || index < at || complete)
                // The check comes, or goes, as the stone passes by
                const way = Math.abs(done - before) || 1
                const reach = Math.abs(index - before) / way
                const face = (
                  <>
                    <span
                      data-mark=""
                      className={cn(
                        "mystic-mark relative grid size-5 shrink-0 place-items-center rounded-full text-[0.6875rem]/none font-semibold text-mystic-mute tabular-nums",
                        isHere && "z-1"
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(isHere && step.status && "invisible")}
                      >
                        {index + 1}
                      </span>
                      <span
                        aria-hidden="true"
                        data-tone="primary"
                        data-done={isDone ? "" : undefined}
                        style={
                          {
                            "--reach": `${Math.round(reach * 190)}ms`,
                          } as React.CSSProperties
                        }
                        className={cn(
                          "mystic-plate absolute inset-0 grid place-items-center rounded-full opacity-0 [transition:opacity_.12s_var(--reach)] data-done:opacity-100 motion-reduce:transition-none",
                          index === before && isDone && "transition-none"
                        )}
                      >
                        <Check drawn={isDone} />
                      </span>
                      {isHere ? (
                        <span
                          data-stone=""
                          data-tone="primary"
                          data-status={
                            step.status === "error" ? "error" : undefined
                          }
                          aria-hidden="true"
                          className="mystic-plate absolute inset-0 grid place-items-center rounded-full"
                        >
                          {step.status === "loading" ? (
                            <StatusIcon
                              status="loading"
                              className="mystic-swap-in size-3.5"
                            />
                          ) : (
                            <span
                              key={step.status}
                              className={cn(
                                "mystic-swap-in",
                                step.status && "text-mystic-error"
                              )}
                            >
                              {step.status ? "!" : index + 1}
                            </span>
                          )}
                        </span>
                      ) : null}
                    </span>
                    <span
                      className={cn(
                        "min-w-0 text-pretty wrap-anywhere",
                        // Where there is no room, the line below says where one is
                        !vertical && "@max-md:sr-only"
                      )}
                    >
                      <span
                        className={cn(
                          "block font-medium transition-colors duration-300",
                          !isHere && !isDone && "text-mystic-mute"
                        )}
                      >
                        {step.label}
                      </span>
                      {step.description ? (
                        <>
                          <span className="sr-only">, </span>
                          <span className="block text-[0.8125rem]/5 text-mystic-mute">
                            {step.description}
                          </span>
                        </>
                      ) : null}
                      {isDone ? (
                        <span className="sr-only">, {doneText}</span>
                      ) : null}
                    </span>
                  </>
                )
                const place = cn(
                  "relative flex text-start text-sm/5",
                  vertical
                    ? "items-start gap-3"
                    : "flex-col gap-2 @md:max-w-full",
                  !vertical &&
                    index > 0 &&
                    index < last &&
                    "items-center text-center",
                  !vertical &&
                    index === last &&
                    last > 0 &&
                    "items-end text-end"
                )
                return (
                  <li
                    key={step.value}
                    aria-current={isHere ? "step" : undefined}
                    className={cn(
                      "relative flex min-w-0",
                      vertical
                        ? "pb-6 last:pb-0"
                        : index === 0
                          ? "justify-start pe-2"
                          : index === last
                            ? "justify-end ps-2"
                            : "justify-center px-2"
                    )}
                  >
                    {vertical && index < last ? (
                      <span
                        aria-hidden="true"
                        className="absolute start-2.25 top-2.5 -bottom-2.5 w-0.5 bg-mystic-ink/10 forced-colors:bg-[GrayText]"
                      >
                        <span
                          style={{
                            scale: `1 clamp(0, var(--mystic-way) - ${index}, 1)`,
                          }}
                          className="block h-full origin-top bg-mystic-ink"
                        />
                      </span>
                    ) : null}
                    {opens ? (
                      <button
                        type="button"
                        onClick={() => onValueChange(step.value)}
                        className={cn(
                          place,
                          "cursor-pointer rounded-(--mystic-radius-key) outline-0 outline-offset-4 outline-(--mystic-ring) [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-3"
                        )}
                      >
                        {face}
                      </button>
                    ) : (
                      <span className={place}>{face}</span>
                    )}
                  </li>
                )
              })}
            </ol>
            {vertical || !current ? null : (
              <p
                aria-hidden="true"
                className="flex justify-between gap-4 pt-3 text-sm/5 @md:hidden"
              >
                <span
                  key={current.value}
                  className="min-w-0 truncate font-medium mystic-swap-in"
                >
                  {current.label}
                </span>
                <span className="shrink-0 text-mystic-mute tabular-nums">
                  {countText(at + 1, steps.length)}
                </span>
              </p>
            )}
          </nav>
          {children ? <Room at={at}>{children}</Room> : null}
        </div>
      </div>
    </StepContext>
  )
}

/** There is one stone. It goes to the next hole from wherever it is, also halfway. */
function useStone(
  list: React.RefObject<HTMLOListElement | null>,
  at: number,
  status: StepperStep["status"]
) {
  const last = React.useRef(at)
  const flight = React.useRef<{ motion: Animation; x: number; y: number }>(null)

  React.useLayoutEffect(() => {
    const from = last.current
    last.current = at
    const marks = list.current?.querySelectorAll("[data-mark]")
    const stone = list.current?.querySelector("[data-stone]")
    if (from === at || !marks?.[from] || !stone || prefersReducedMotion()) {
      return
    }
    const old = marks[from].getBoundingClientRect()
    const here = marks[at].getBoundingClientRect()
    // What it still had to go when it was sent on
    const { motion, x, y } = flight.current ?? { motion: null, x: 0, y: 0 }
    const left = 1 - (motion?.effect?.getComputedTiming().progress ?? 1)
    const way = {
      x: old.x - here.x + x * left,
      y: old.y - here.y + y * left,
    }
    flight.current = {
      ...way,
      motion: springTo(stone, {
        translate: [`${way.x}px ${way.y}px`, "0px 0px"],
      }),
    }
  }, [list, at])

  React.useEffect(() => {
    const stone = list.current?.querySelector("[data-stone]")
    if (status === "error" && stone && !prefersReducedMotion()) shake(stone)
  }, [list, status])
}

/** The contents lie in one place. The height goes from the old one to the new one, and nothing typed is lost. */
function Room({ at, children }: { at: number; children: React.ReactNode }) {
  const room = React.useRef<HTMLDivElement>(null)
  const last = React.useRef({ at, height: 0 })

  React.useEffect(() => {
    const element = room.current
    if (!element) return
    const observer = new ResizeObserver(() => {
      last.current.height = element.offsetHeight
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  React.useLayoutEffect(() => {
    const element = room.current
    const from = last.current
    if (!element || from.at === at) return
    last.current = { at, height: from.height }
    const contents = [
      ...element.querySelectorAll<HTMLElement>(
        ":scope > [data-slot=stepper-content]"
      ),
    ]
    const coming = contents.find((content) => !content.inert)
    const going = contents.find((content) => content.hasAttribute("data-was"))
    if (!coming) return
    const lost =
      document.activeElement === document.body ||
      going?.contains(document.activeElement)
    if (going && lost) coming.focus({ preventScroll: true })
    if (prefersReducedMotion()) return

    for (const animation of element.getAnimations()) animation.cancel()
    const side = at > from.at ? 1 : -1
    const way = getComputedStyle(element).direction === "rtl" ? -side : side
    springTo(element, {
      height: [`${from.height}px`, `${element.offsetHeight}px`],
      overflow: ["clip", "clip"],
      overflowClipMargin: ["4px", "4px"],
    })
    springTo(coming, { translate: [`${way * 16}px 0`, "0 0"] })
    coming.animate(
      { opacity: [0, 1] },
      { duration: 260, delay: 40, fill: "backwards", easing: "ease" }
    )
    going?.animate(
      {
        opacity: [1, 0],
        translate: ["0 0", `${way * -16}px 0`],
        height: ["auto", "auto"],
        visibility: ["visible", "visible"],
      },
      { duration: 160, easing: "ease-out" }
    )
  }, [at])

  return (
    <div
      ref={room}
      className="grid min-w-0 grid-cols-[minmax(0,1fr)] items-start"
    >
      {children}
    </div>
  )
}

type StepperContentProps = React.ComponentProps<"div"> & {
  /** The step it belongs to. */
  value: string
}

function StepperContent({ value, className, ...props }: StepperContentProps) {
  const step = React.useContext(StepContext)
  const here = step.value === value
  // The one that was open just now
  const [now, setNow] = React.useState(step.value)
  const [was, setWas] = React.useState(false)
  if (now !== step.value) {
    setNow(step.value)
    setWas(now === value)
  }

  return (
    <div
      data-slot="stepper-content"
      role="group"
      aria-label={step.steps.find((step) => step.value === value)?.label}
      tabIndex={-1}
      inert={!here}
      data-was={was && !here ? "" : undefined}
      className={cn(
        "col-start-1 row-start-1 min-w-0 outline-none",
        !here && "invisible h-0 overflow-clip",
        className
      )}
      {...props}
    />
  )
}

export {
  Stepper,
  StepperContent,
  type StepperContentProps,
  type StepperProps,
  type StepperStep,
}
