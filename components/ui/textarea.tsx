import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "min-h-28 w-full resize-y rounded-lg border-[1.5px] border-input bg-card px-3 py-2.5 text-base outline-none placeholder:text-[#627167] focus:border-primary focus:ring-[3px] focus:ring-[#cfe0cc] aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
