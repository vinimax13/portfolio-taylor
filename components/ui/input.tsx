import * as React from 'react'
import { cn } from '@/lib/utils'

type Props = React.InputHTMLAttributes<HTMLInputElement>

export const Input = React.forwardRef<HTMLInputElement, Props>(({ className, ...props }, ref) => (
    <input
        ref={ref}
        data-slot="input"
        className={cn(
            'file:inline-flex file:h-7 file:border-0 file:bg-transparent file:px-2 file:text-sm file:font-medium file:text-gray-900 placeholder:text-gray-500 selection:bg-gray-900 selection:text-white flex h-9 w-full min-w-0 rounded-md border border-gray-300 bg-white px-3 py-1 text-sm text-gray-900 shadow-xs transition-[color,box-shadow,border-color] outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900/20',
            className,
        )}
        {...props}
    />
))
Input.displayName = 'Input'
