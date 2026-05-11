import * as React from "react"
import { cn } from "@/lib/utils"

const Stepper = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn("space-y-4", className)} {...props} />,
)
Stepper.displayName = "Stepper"

const StepperHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn("flex items-center", className)} {...props} />,
)
StepperHeader.displayName = "StepperHeader"

interface StepperStepProps extends React.HTMLAttributes<HTMLDivElement> {
  step: number
  active?: boolean
  completed?: boolean
}

const StepperStep = React.forwardRef<HTMLDivElement, StepperStepProps>(
  ({ className, step, active, completed, ...props }, ref) => (
    <div ref={ref} className={cn("group flex flex-1 flex-col items-center", className)} {...props}>
      <div className="flex items-center">
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-medium",
            active
              ? "border-primary bg-primary text-primary-foreground"
              : completed
                ? "border-primary bg-primary text-primary-foreground"
                : "border-muted-foreground/20 bg-background text-muted-foreground",
          )}
        >
          {step}
        </div>
        <div className="mx-2 h-0.5 w-full flex-1 bg-muted-foreground/20 group-last:hidden" />
      </div>
    </div>
  ),
)
StepperStep.displayName = "StepperStep"

const StepperTitle = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => <h3 ref={ref} className={cn("mt-2 text-sm font-medium", className)} {...props} />,
)
StepperTitle.displayName = "StepperTitle"

const StepperDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p ref={ref} className={cn("text-xs text-muted-foreground", className)} {...props} />
  ),
)
StepperDescription.displayName = "StepperDescription"

const StepperContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn("", className)} {...props} />,
)
StepperContent.displayName = "StepperContent"

const StepperFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn("", className)} {...props} />,
)
StepperFooter.displayName = "StepperFooter"

export { Stepper, StepperHeader, StepperStep, StepperTitle, StepperDescription, StepperContent, StepperFooter }

