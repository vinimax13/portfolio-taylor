import * as React from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/utils'

const MenuContext = React.createContext<{
  open: boolean
  setOpen: (o: boolean) => void
  triggerRef: React.RefObject<HTMLElement | null>
} | null>(null)

export function DropdownMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false)
  const triggerRef = React.useRef<HTMLElement | null>(null)
  return <MenuContext.Provider value={{ open, setOpen, triggerRef }}>{children}</MenuContext.Provider>
}

export function DropdownMenuTrigger({ asChild, children, className }: { asChild?: boolean; children: React.ReactNode; className?: string }) {
  const ctx = React.useContext(MenuContext)!
  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<any>
    const handleClick = (e: React.MouseEvent) => {
      child.props?.onClick?.(e)
      ctx.setOpen(!ctx.open)
    }
    return React.cloneElement(child, {
      ...child.props,
      ref: (el: HTMLElement | null) => {
        ctx.triggerRef.current = el
        if (typeof (child as any).ref === 'function') {
          (child as any).ref(el)
        }
      },
      onClick: handleClick,
      className: cn(className, child.props.className)
    })
  }
  return <button ref={ctx.triggerRef as any} className={className} onClick={() => ctx.setOpen(!ctx.open)}>{children}</button>
}

export function DropdownMenuContent({ className, children, align = "center" }: { className?: string; children: React.ReactNode; align?: "start" | "center" | "end" }) {
  const ctx = React.useContext(MenuContext)!
  const [position, setPosition] = React.useState({ top: 0, left: 0 })
  const contentRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (ctx.open && ctx.triggerRef.current) {
      const rect = ctx.triggerRef.current.getBoundingClientRect()
      const alignOffset = align === 'start' ? 0 : align === 'end' ? rect.width : rect.width / 2
      setPosition({
        top: rect.bottom + window.scrollY + 8,
        left: align === 'end' ? rect.right + window.scrollX : align === 'start' ? rect.left + window.scrollX : rect.left + window.scrollX + alignOffset
      })
    }
  }, [ctx.open, align])

  React.useEffect(() => {
    if (!ctx.open) return
    const handleClickOutside = (e: MouseEvent) => {
      if (contentRef.current && !contentRef.current.contains(e.target as Node) && !ctx.triggerRef.current?.contains(e.target as Node)) {
        ctx.setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [ctx.open])

  if (!ctx.open) return null

  const alignmentClasses = {
    start: "",
    center: "-translate-x-1/2",
    end: "-translate-x-full",
  }

  if (typeof window === 'undefined') return null

  return createPortal(
    <div
      ref={contentRef}
      className={cn('fixed z-[9999] mt-2 min-w-40 rounded-md border bg-card p-1 text-card-foreground shadow-md', alignmentClasses[align], className)}
      style={{ top: position.top, left: position.left }}
    >
      {children}
    </div>,
    document.body
  )
}

export function DropdownMenuItem({ className, onClick, children, asChild }: { className?: string; onClick?: () => void; children: React.ReactNode; asChild?: boolean }) {
  const ctx = React.useContext(MenuContext)!

  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<{ onClick?: () => void; className?: string }>
    return React.cloneElement(child, {
      onClick: () => {
        child.props.onClick?.()
        onClick?.()
        ctx.setOpen(false)
      },
      className: cn('w-full cursor-pointer select-none rounded-sm px-2 py-1.5 text-left text-sm outline-none hover:bg-accent hover:text-accent-foreground block', className, child.props.className)
    })
  }

  return (
    <button
      className={cn('w-full cursor-pointer select-none rounded-sm px-2 py-1.5 text-left text-sm outline-none hover:bg-accent hover:text-accent-foreground', className)}
      onClick={() => { onClick?.(); ctx.setOpen(false) }}
    >
      {children}
    </button>
  )
}

export function DropdownMenuLabel({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("px-2 py-1.5 text-sm font-semibold", className)}>{children}</div>
}

export function DropdownMenuSeparator({ className }: { className?: string }) {
  return <div className={cn("-mx-1 my-1 h-px bg-muted", className)} />
}
