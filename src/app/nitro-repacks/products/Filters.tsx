import * as React from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";

export type FiltersState = {
    categories: string[];
    brands: string[];
    priceRange: [number, number];
};

type FiltersProps = {
    values: FiltersState;
    onChange: (next: FiltersState) => void;
    onClose?: () => void;
    allCategories: string[];
    allBrands: string[];
    priceBounds?: [number, number];
};

export default function Filters({ values, onChange, onClose, allCategories, allBrands, priceBounds }: FiltersProps) {
    const [open, setOpen] = React.useState({
        categories: true,
        brands: true,
        price: true,
    });
    const [range, setRange] = React.useState<[number, number]>(values.priceRange);

    React.useEffect(() => {
        setRange(values.priceRange);
    }, [values.priceRange]);

    const toggleIn = (key: keyof FiltersState) => (value: string) => {
        const set = new Set(values[key] as string[]);
        if (set.has(value)) set.delete(value);
        else set.add(value);
        onChange({ ...values, [key]: Array.from(set) });
    };

    const handleRangeChange = (next: [number, number]) => {
        setRange(next);
        onChange({ ...values, priceRange: next });
    };

    const minPrice = priceBounds?.[0] ?? 0;
    const maxPrice = priceBounds?.[1] ?? 1000;

    return (
        <aside className="w-64 shrink-0">
            <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold">Filtros</h2>
                {onClose && (
                    <Button variant="outline" size="sm" onClick={onClose} className="lg:hidden">
                        Fechar
                    </Button>
                )}
            </div>

            <div className="space-y-1">
                {/* Price */}
                <section className="w-full">
                    <div className="flex items-center justify-between py-2">
                        <h3 className="text-sm font-medium">Preço</h3>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setOpen((o) => ({ ...o, price: !o.price }))}
                            className="h-8 w-8 p-0"
                        >
                            {open.price ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </Button>
                    </div>
                    {open.price && (
                        <div className="pb-4">
                            <div className="text-xs text-muted-foreground">R$ {range[0].toFixed(0)} - R$ {range[1].toFixed(0)}</div>
                            <div className="mt-3 px-2">
                                <Slider
                                    min={minPrice}
                                    max={maxPrice}
                                    step={10}
                                    value={range}
                                    onValueChange={(val: number[]) => {
                                        handleRangeChange(val as [number, number]);
                                    }}
                                />
                            </div>
                        </div>
                    )}
                </section>

                <div className="bg-border h-px w-full" />

                {/* Categories */}
                <section className="w-full">
                    <div className="flex items-center justify-between py-2">
                        <h3 className="text-sm font-medium">Categorias</h3>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setOpen((o) => ({ ...o, categories: !o.categories }))}
                            className="h-8 w-8 p-0"
                        >
                            {open.categories ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </Button>
                    </div>
                    {open.categories && (
                        <div className="pb-4 space-y-2">
                            {allCategories.map((cat) => (
                                <label key={cat} className="flex items-center space-x-2 cursor-pointer">
                                    <Checkbox
                                        checked={values.categories.includes(cat)}
                                        onCheckedChange={() => toggleIn("categories")(cat)}
                                    />
                                    <span className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                        {cat}
                                    </span>
                                </label>
                            ))}
                        </div>
                    )}
                </section>

                <div className="bg-border h-px w-full" />

                {/* Brands */}
                <section className="w-full">
                    <div className="flex items-center justify-between py-2">
                        <h3 className="text-sm font-medium">Marcas</h3>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setOpen((o) => ({ ...o, brands: !o.brands }))}
                            className="h-8 w-8 p-0"
                        >
                            {open.brands ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </Button>
                    </div>
                    {open.brands && (
                        <div className="pb-4 space-y-2">
                            {allBrands.map((brand) => (
                                <label key={brand} className="flex items-center space-x-2 cursor-pointer">
                                    <Checkbox
                                        checked={values.brands.includes(brand)}
                                        onCheckedChange={() => toggleIn("brands")(brand)}
                                    />
                                    <span className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                        {brand}
                                    </span>
                                </label>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </aside>
    );
}
