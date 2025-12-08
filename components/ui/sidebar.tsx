"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { PanelLeft, X, ChevronLeft, ChevronRight } from "lucide-react";
import { Slot } from "@radix-ui/react-slot";
import { TooltipContent } from "@/components/ui/tooltip";

type SidebarAppearance = "default" | "light";

export const SidebarContext = React.createContext<{
    collapsed: boolean;
    setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
    open: boolean;
    setOpen: React.Dispatch<React.SetStateAction<boolean>>;
    appearance: SidebarAppearance;
} | null>(null);

type SidebarProviderProps = {
    children: React.ReactNode;
    defaultCollapsed?: boolean;
    defaultOpen?: boolean;
    appearance?: SidebarAppearance;
};

export function SidebarProvider({ children, defaultCollapsed = false, defaultOpen = false, appearance = "default" }: SidebarProviderProps) {
    const [collapsed, setCollapsed] = React.useState(defaultCollapsed);
    const [open, setOpen] = React.useState(defaultOpen);
    const value = React.useMemo(() => ({ collapsed, setCollapsed, open, setOpen, appearance }), [collapsed, open, appearance]);
    return <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>;
}

export function SidebarTrigger({ className }: { className?: string }) {
    const ctx = React.useContext(SidebarContext)!;
    const isLight = ctx.appearance === "light";
    return (
        <button
            className={cn(
                "inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300",
                !isLight && "dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100 dark:focus-visible:ring-slate-700",
                className,
            )}
            onClick={() => {
                if (typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches) {
                    ctx.setCollapsed((prev) => !prev);
                } else {
                    ctx.setOpen((prev) => !prev);
                }
            }}
        >
            <PanelLeft className="size-4" />
        </button>
    );
}

export function Sidebar({ className, children }: { className?: string; children: React.ReactNode }) {
    const ctx = React.useContext(SidebarContext)!;
    const isLight = ctx.appearance === "light";
    return (
        <div
            className={cn(
                "group/sidebar fixed inset-y-0 left-0 z-40 hidden w-64 flex flex-col border-r border-slate-200 bg-white/95 text-slate-700 shadow-sm transition-[width] duration-300 md:block",
                !isLight && "dark:border-slate-800 dark:bg-slate-950/90 dark:text-slate-200",
                ctx.collapsed && "w-[72px]",
                className,
            )}
            aria-label="Sidebar"
        >
            {children}
        </div>
    );
}

export function SidebarHeader({ className, children }: { className?: string; children?: React.ReactNode }) {
    const ctx = React.useContext(SidebarContext)!;
    const isLight = ctx.appearance === "light";
    const hasChildren = React.Children.count(children) > 0;
    return (
        <div className={cn("flex items-center justify-between border-b border-slate-200 px-3 py-3", !isLight && "dark:border-slate-800", className)}>
            <div className={cn("flex-1 text-sm font-semibold tracking-tight text-slate-900 transition-opacity", !isLight && "dark:text-slate-100", ctx.collapsed && "hidden")}>{hasChildren ? children : "Sidebar"}</div>
            <button
                className={cn(
                    "inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 hover:text-slate-900",
                    !isLight && "dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100",
                )}
                onClick={() => ctx.setCollapsed(!ctx.collapsed)}
                aria-label="Collapse sidebar"
            >
                {ctx.collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
            </button>
        </div>
    );
}

export function SidebarContent({ className, children }: { className?: string; children?: React.ReactNode }) {
    return <div className={cn("flex-1 overflow-auto p-2", className)}>{children}</div>;
}

export function SidebarGroup({ title, children, className }: { title: string; children?: React.ReactNode; className?: string }) {
    const ctx = React.useContext(SidebarContext)!;
    const isLight = ctx.appearance === "light";
    return (
        <div className={cn("mb-4", className)}>
            <div className={cn("px-2 pb-1 text-[11px] font-medium uppercase text-slate-400 transition-opacity", !isLight && "dark:text-slate-500", ctx.collapsed && "pointer-events-none -translate-y-3 opacity-0")}>{title}</div>
            <div className="space-y-1">{children}</div>
        </div>
    );
}

export function SidebarItem({
    icon: Icon,
    label,
    href = "#",
    className,
    isActive,
    onSelect,
}: {
    icon?: React.ComponentType<{ className?: string }>;
    label: string;
    href?: string;
    className?: string;
    isActive?: boolean;
    onSelect?: () => void;
}) {
    const ctx = React.useContext(SidebarContext)!;
    const isLight = ctx.appearance === "light";
    return (
        <Link
            href={href}
            data-active={isActive ? "true" : undefined}
            className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-200",
                !isLight && "dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100 dark:focus-visible:ring-slate-700",
                "data-[active=true]:bg-slate-100 data-[active=true]:text-slate-900 data-[active=true]:font-medium",
                !isLight && "dark:data-[active=true]:bg-slate-800 dark:data-[active=true]:text-slate-100",
                ctx.collapsed && "justify-center",
                className,
            )}
            onClick={() => onSelect?.()}
        >
            {Icon && <Icon className="size-4" />}
            <span className={cn("truncate transition-opacity", ctx.collapsed && "pointer-events-none hidden opacity-0")}>{label}</span>
        </Link>
    );
}

export function SidebarFooter({ className, children }: { className?: string; children?: React.ReactNode }) {
    const ctx = React.useContext(SidebarContext)!;
    const isLight = ctx.appearance === "light";
    return (
        <div className={cn("border-t border-slate-200 px-3 py-3", !isLight && "dark:border-slate-800", className)}>
            {children}
        </div>
    );
}

export function SidebarMenu({ className, children }: { className?: string; children?: React.ReactNode }) {
    return <ul className={cn("flex w-full min-w-0 flex-col gap-1", className)}>{children}</ul>;
}

export function SidebarMenuItem({ className, children }: { className?: string; children?: React.ReactNode }) {
    return <li className={cn("group/menu-item relative", className)}>{children}</li>;
}

export const SidebarMenuButton = React.forwardRef<
    HTMLButtonElement,
    React.ButtonHTMLAttributes<HTMLButtonElement> & {
        asChild?: boolean;
        isActive?: boolean;
        size?: "default" | "sm" | "lg";
        tooltip?: string | React.ComponentProps<typeof TooltipContent>;
    }
>(({ asChild = false, isActive = false, size = "default", className, ...props }, ref) => {
    const ctx = React.useContext(SidebarContext)!;
    const isLight = ctx.appearance === "light";

    const Comp = asChild ? Slot : "button";

    return (
        <Comp
            ref={ref}
            data-sidebar="menu-button"
            data-size={size}
            data-active={isActive}
            className={cn(
                "peer/menu-button flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm outline-none ring-sidebar-ring transition-[width,height,padding] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground data-[state=open]:hover:bg-sidebar-accent data-[state=open]:hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:!size-8 group-data-[collapsible=icon]:!p-2 [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0",
                "hover:bg-slate-100 hover:text-slate-900",
                !isLight && "dark:hover:bg-slate-800 dark:hover:text-slate-100",
                className
            )}
            {...props}
        />
    );
});
SidebarMenuButton.displayName = "SidebarMenuButton";

export function SidebarDrawer({ children }: { children?: React.ReactNode }) {
    const ctx = React.useContext(SidebarContext)!;
    const isLight = ctx.appearance === "light";
    return (
        <div
            className={cn("fixed inset-0 z-50 bg-black/40 transition-opacity duration-300 md:hidden", !isLight && "dark:bg-black/60", ctx.open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0")}
            onClick={() => ctx.setOpen(false)}
        >
            <aside
                className={cn(
                    "absolute left-0 top-0 flex h-full w-72 translate-x-0 flex-col border-r border-slate-200 bg-white text-slate-700 shadow-xl transition-transform duration-300",
                    !isLight && "dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200",
                    ctx.open ? "translate-x-0" : "-translate-x-full",
                )}
                onClick={(e) => e.stopPropagation()}
            >
                <div className={cn("flex items-center justify-between border-b border-slate-200 px-4 py-3 text-sm font-semibold text-slate-900", !isLight && "dark:border-slate-800 dark:text-slate-100")}>
                    Menu
                    <button
                        className={cn(
                            "inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900",
                            !isLight && "dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100",
                        )}
                        onClick={() => ctx.setOpen(false)}
                    >
                        <X className="size-4" />
                    </button>
                </div>
                <div className="flex-1 overflow-auto p-2">
                    {children}
                </div>
            </aside>
        </div>
    );
}
