export type Category = 'elotes' | 'esquites' | 'especialidades' | 'bebidas';

export interface ChiliOption {
  id: string;
  name: string; // e.g. "Sin Chile", "Del que pica (Rojo)", "Del que no pica", "Habanero"
  color: string;
}

export interface ExtraTopping {
  id: string;
  name: string;
  price: number;
}

export interface CustomizationOptions {
  butter: boolean;
  mayonnaise: boolean;
  cream: boolean;
  cheese: 'cotija' | 'cheddar' | 'none';
  chili: string; // ChiliOption id
  extras: string[]; // ExtraTopping ids
  notes?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  costPrice?: number; // Production cost for calculating profit margin
  category: Category;
  image?: string; // Icon identifier or color theme code
  available: boolean;
  hasCustomizations: boolean;
  recipe?: { ingredientId: string; amount: number }[]; // Quantities used to produce one item
  targetMargin?: number; // Established utility percentage, e.g., 65%
}

export interface CartItem {
  id: string; // Unique instance id (since different customizations of the same product are separate items)
  product: Product;
  quantity: number;
  customizations?: CustomizationOptions;
  finalPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  timestamp: string;
  items: CartItem[];
  paymentMethod: 'cash' | 'card' | 'transfer';
  cashReceived?: number;
  changeGiven?: number;
  total: number;
  status: 'preparando' | 'completado' | 'cancelado';
  customerName?: string;
}

export interface IngredientStock {
  id: string;
  name: string;
  quantity: number; // Numeric value of current inventory level
  unit: string; // e.g. "kg", "pzas", "L", "manojos"
  lowThreshold: number; // Level below which stock level triggers "bajo" warning
  quantityStr: string; // Formatting string fallback
  status: 'disp' | 'bajo' | 'agotado';
  category: 'base' | 'lacteo' | 'chile' | 'extra';
  costPerUnit: number; // Cost of 1 unit, e.g. cost per kg, L, or piece
}
