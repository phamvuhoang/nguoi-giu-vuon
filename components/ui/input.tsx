import * as React from "react"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "min-h-12 w-full min-w-0 rounded-lg border-[1.5px] border-input bg-card px-3 py-2.5 text-base outline-none placeholder:text-[#627167] focus:border-primary focus:ring-[3px] focus:ring-[#cfe0cc] disabled:bg-muted disabled:text-muted-foreground aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Input }
