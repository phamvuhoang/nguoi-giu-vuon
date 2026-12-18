import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

// Kiểu nút theo thiết kế: cao tối thiểu 46px (nút nhỏ 44px), bo 12px, chữ đậm.
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg text-center text-[15.5px] leading-tight font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary-hover",
        outline: "border-[1.5px] border-[#b9c4b5] bg-card hover:border-primary",
        ghost: "text-primary hover:bg-secondary",
        secondary: "bg-secondary text-secondary-foreground hover:bg-[#d5e4d5]",
        sun: "bg-sun text-foreground hover:bg-[#dc9b2f]",
        destructive: "border-[1.5px] border-[#d9a99f] bg-card text-destructive hover:bg-destructive-soft",
      },
      size: {
        default: "min-h-[46px] px-[18px] py-2",
        sm: "min-h-11 min-w-11 px-3.5 py-1.5 text-[15px]",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  type,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant ?? "default"}
      type={asChild ? type : (type ?? "button")}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
