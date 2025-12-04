import * as React from 'react'
import { cn } from '@/lib/utils'

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            data-slot="card"
            className={cn(
                'rounded-xl border border-gray-200 bg-white text-gray-900 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-white',
                className,
            )}
            {...props}
        />
    )
}
export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div data-slot="card-header" className={cn('@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 px-6 has-[data-slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6', className)} {...props} />
}
export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div data-slot="card-content" className={cn('p-6', className)} {...props} />
}
export function CardFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div data-slot="card-footer" className={cn('p-6 pt-0', className)} {...props} />
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            data-slot="card-title"
            className={cn('text-2xl font-semibold leading-none tracking-tight', className)}
            {...props}
        />
    )
}

export function CardDescription({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            data-slot="card-description"
            className={cn('text-sm text-gray-500 dark:text-gray-400', className)}
            {...props}
        />
    )
}
