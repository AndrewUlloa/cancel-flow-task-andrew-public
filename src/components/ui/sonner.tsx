"use client"

import { Toaster as Sonner, ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      className="toaster group"
      toastOptions={{
        classNames: {
          toast: "group toast group-[.toaster]:bg-white group-[.toaster]:text-[#41403d] group-[.toaster]:border-[#e6e6e6] group-[.toaster]:shadow-lg group-[.toaster]:rounded-lg group-[.toaster]:font-medium group-[.toaster]:text-[14px] group-[.toaster]:tracking-[-0.02em]",
          description: "group-[.toast]:text-[#62605c] group-[.toast]:text-[12px]",
          actionButton: "group-[.toast]:bg-[#8952fc] group-[.toast]:text-white group-[.toast]:rounded-md group-[.toast]:px-3 group-[.toast]:py-1.5 group-[.toast]:text-[12px] group-[.toast]:font-semibold",
          cancelButton: "group-[.toast]:bg-[#f6f6f6] group-[.toast]:text-[#62605c] group-[.toast]:rounded-md group-[.toast]:px-3 group-[.toast]:py-1.5 group-[.toast]:text-[12px] group-[.toast]:font-medium",
          closeButton: "group-[.toast]:bg-[#f6f6f6] group-[.toast]:text-[#62605c] group-[.toast]:border-[#e6e6e6]",
          success: "group-[.toaster]:border-[#4ABF71] group-[.toaster]:text-[#4ABF71]",
          error: "group-[.toaster]:border-red-500 group-[.toaster]:text-red-600",
          warning: "group-[.toaster]:border-amber-500 group-[.toaster]:text-amber-600",
          info: "group-[.toaster]:border-[#8952fc] group-[.toaster]:text-[#8952fc]",
        },
      }}
      position="top-center"
      expand={true}
      richColors={false}
      closeButton
      duration={4000}
      {...props}
    />
  )
}

export { Toaster }
