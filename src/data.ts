import { Product, ChiliOption, ExtraTopping, IngredientStock } from './types';

export const CHILI_OPTIONS: ChiliOption[] = [
  { id: 'sin', name: 'Sin Chile', color: 'bg-stone-200 text-stone-600' },
  { id: 'poco', name: 'Del que NO pica (Polvo Suave)', color: 'bg-amber-100 text-amber-800 border-amber-300' },
  { id: 'fuego', name: 'Del que pica (Tajín / Rojo)', color: 'bg-orange-100 text-orange-800 border-orange-300' },
  { id: 'habanero', name: 'Salsa Habanera Cremosa', color: 'bg-yellow-100 text-yellow-800 border-yellow-300' },
  { id: 'machito', name: 'Salsa Macha de Árbol', color: 'bg-red-100 text-red-800 border-red-300' },
];

export const EXTRA_TOPPINGS: ExtraTopping[] = [
  { id: 'limon', name: 'Limón Fresco', price: 0 },
  { id: 'epazote', name: 'Epazote de Olla', price: 0 },
  { id: 'cotija_extra', name: 'Cotija Extra', price: 8 },
  { id: 'duritos_polvo', name: 'Polvo de Doritos Nacho', price: 10 },
  { id: 'takis_polvo', name: 'Polvo de Takis Fuego', price: 10 },
  { id: 'tocino', name: 'Tocino Crujiente', price: 20 },
  { id: 'champis', name: 'Champiñones Salteados', price: 15 },
  { id: 'chorizo', name: 'Chorizo Artesanal', price: 18 },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod_1',
    name: 'Tostilocos',
    description: 'Bolsa de Tostitos preparada con frutos, verduras, cacahuates, salsa chamoy de la casa, limón y granos de elote tierno.',
    price: 55,
    costPrice: 18.00,
    category: 'especialidades',
    available: true,
    hasCustomizations: true,
    targetMargin: 67,
    recipe: [
      { ingredientId: 'ing_10', amount: 1 }, // 1 Bolsa Tostitos
      { ingredientId: 'ing_1', amount: 0.05 } // 50g elote desgranado
    ]
  },
  {
    id: 'prod_2',
    name: 'Tostielotes',
    description: 'Bolsa de Tostitos bañada con esquite caliente de grano tierno, mayonesa, crema de rancho y queso espolvoreado.',
    price: 65,
    costPrice: 21.00,
    category: 'especialidades',
    available: true,
    hasCustomizations: true,
    targetMargin: 67,
    recipe: [
      { ingredientId: 'ing_10', amount: 1 }, // 1 Bolsa Tostitos
      { ingredientId: 'ing_1', amount: 0.15 }, // 150g elote desgranado
      { ingredientId: 'ing_5', amount: 0.02 }, // 20g mayonesa
      { ingredientId: 'ing_3', amount: 0.015 } // 15g queso cotija
    ]
  },
  {
    id: 'prod_3',
    name: 'Ramen con elote',
    description: 'Sopa ramen calientita combinada con granos de elote sazonados, mantequilla, crema caliente, queso y chile al gusto.',
    price: 75,
    costPrice: 24.50,
    category: 'especialidades',
    available: true,
    hasCustomizations: true,
    targetMargin: 67,
    recipe: [
      { ingredientId: 'ing_11', amount: 1 }, // 1 Sopa ramen
      { ingredientId: 'ing_1', amount: 0.15 }, // 150g elote
      { ingredientId: 'ing_5', amount: 0.02 },
      { ingredientId: 'ing_3', amount: 0.015 }
    ]
  },
  {
    id: 'prod_4',
    name: 'Maruchan con elote',
    description: 'Sopa Maruchan instantánea coronada con granos de elote de epazote calientes, mayonesa casera, queso cotija y limón.',
    price: 55,
    costPrice: 19.50,
    category: 'especialidades',
    available: true,
    hasCustomizations: true,
    targetMargin: 64,
    recipe: [
      { ingredientId: 'ing_11', amount: 1 }, // 1 Sopa ramen
      { ingredientId: 'ing_1', amount: 0.10 }, // 100g elote
      { ingredientId: 'ing_5', amount: 0.015 }
    ]
  },
  {
    id: 'prod_5',
    name: 'Elote preparado (Sal y Limón)',
    description: 'Elote entero tierno asado o cocido servido de forma tradicional y ligera con sal de grano refinada y limón fresco exprimido.',
    price: 25,
    costPrice: 9.50,
    category: 'elotes',
    available: true,
    hasCustomizations: true,
    targetMargin: 62,
    recipe: [
      { ingredientId: 'ing_2', amount: 1 } // 1 elote entero
    ]
  },
  {
    id: 'prod_6',
    name: 'Elote preparado (Crema, Mayonesa y Queso)',
    description: 'Elote entero tradicional untado generosamente con crema, mayonesa artesanal al limón y queso cotija selecto.',
    price: 35,
    costPrice: 12.30,
    category: 'elotes',
    available: true,
    hasCustomizations: true,
    targetMargin: 65,
    recipe: [
      { ingredientId: 'ing_2', amount: 1 },
      { ingredientId: 'ing_5', amount: 0.035 }, // 35g mayo
      { ingredientId: 'ing_6', amount: 0.03 }, // 30ml crema
      { ingredientId: 'ing_3', amount: 0.02 } // 20g queso cotija
    ]
  },
  {
    id: 'prod_7',
    name: 'Plato de elote con verduras (Chico)',
    description: 'Plato individual chico de elote desgranado tierno salteado, combinado con tiernas verduras de temporada al vapor.',
    price: 40,
    costPrice: 13.50,
    category: 'esquites',
    available: true,
    hasCustomizations: true,
    targetMargin: 66,
    recipe: [
      { ingredientId: 'ing_1', amount: 0.15 }, // 150g elote
      { ingredientId: 'ing_12', amount: 0.08 } // 80g verdura
    ]
  },
  {
    id: 'prod_8',
    name: 'Plato de elote con verduras (Mediano)',
    description: 'Plato mediano de granos de elote caliente mezclados con verduras variadas del huerto, limón, crema y aderezos.',
    price: 50,
    costPrice: 17.50,
    category: 'esquites',
    available: true,
    hasCustomizations: true,
    targetMargin: 65,
    recipe: [
      { ingredientId: 'ing_1', amount: 0.25 }, // 250g elote
      { ingredientId: 'ing_12', amount: 0.12 } // 120g verdura
    ]
  },
  {
    id: 'prod_9',
    name: 'Plato de elote con verduras (Grande)',
    description: 'Porción grande y sustanciosa para compartir de granos de elote cocidos combinados con verduras frescas cocidas.',
    price: 60,
    costPrice: 21.50,
    category: 'esquites',
    available: true,
    hasCustomizations: true,
    targetMargin: 64,
    recipe: [
      { ingredientId: 'ing_1', amount: 0.35 }, // 350g elote
      { ingredientId: 'ing_12', amount: 0.16 } // 160g verdura
    ]
  },
  {
    id: 'prod_10',
    name: 'Refresco Botella de Vidrio',
    description: 'Coca-Cola clásica, Sidral Mundet o Jarrito tradicional en su fría presentación de vidrio de 355ml.',
    price: 28,
    costPrice: 15,
    category: 'bebidas',
    available: true,
    hasCustomizations: false
  },
  {
    id: 'prod_11',
    name: 'Agua de Horchata-Maíz Cocido',
    description: 'Agua fresca cremosa artesanal elaborada con arroz, canela de rajas e infusión dulce de elote tierno recién molido.',
    price: 35,
    costPrice: 12,
    category: 'bebidas',
    available: true,
    hasCustomizations: false
  }
];

export const INITIAL_INGREDIENTS: IngredientStock[] = [
  { id: 'ing_1', name: 'Elote Blanco Desgranado', quantity: 28, unit: 'kg', lowThreshold: 10, quantityStr: '28 kg', status: 'disp', category: 'base', costPerUnit: 32 },
  { id: 'ing_2', name: 'Elote Entero (Pistilos/Mazorcas)', quantity: 42, unit: 'pzas', lowThreshold: 15, quantityStr: '42 pzas', status: 'disp', category: 'base', costPerUnit: 9 },
  { id: 'ing_3', name: 'Queso Cotija Añejo', quantity: 1.2, unit: 'kg', lowThreshold: 2.0, quantityStr: '1.2 kg', status: 'bajo', category: 'lacteo', costPerUnit: 140 },
  { id: 'ing_4', name: 'Queso Cheddar Fundido', quantity: 5.0, unit: 'L', lowThreshold: 1.5, quantityStr: '5 Litros', status: 'disp', category: 'lacteo', costPerUnit: 85 },
  { id: 'ing_5', name: 'Mayonesa Casera al Limón', quantity: 6.5, unit: 'kg', lowThreshold: 2.5, quantityStr: '6.5 kg', status: 'disp', category: 'lacteo', costPerUnit: 48 },
  { id: 'ing_6', name: 'Crema Ácida de Rancho', quantity: 4.0, unit: 'L', lowThreshold: 2.0, quantityStr: '4.0 Litros', status: 'disp', category: 'lacteo', costPerUnit: 45 },
  { id: 'ing_7', name: 'Chile del que Pica (Rojo)', quantity: 0.2, unit: 'kg', lowThreshold: 0.5, quantityStr: '0.2 kg', status: 'bajo', category: 'chile', costPerUnit: 160 },
  { id: 'ing_8', name: 'Chile de Árbol / Cacahuate (Macha)', quantity: 1.5, unit: 'L', lowThreshold: 0.8, quantityStr: '1.5 Litros', status: 'disp', category: 'chile', costPerUnit: 120 },
  { id: 'ing_9', name: 'Epazote de Olla Orgánico', quantity: 8.0, unit: 'manojos', lowThreshold: 2.0, quantityStr: 'Abundante', status: 'disp', category: 'extra', costPerUnit: 15 },
  { id: 'ing_10', name: 'Bolsas de Tostitos (Base Fritura)', quantity: 30, unit: 'pzas', lowThreshold: 5, quantityStr: '30 pzas', status: 'disp', category: 'extra', costPerUnit: 12 },
  { id: 'ing_11', name: 'Sopa Ramen (Instántanea)', quantity: 24, unit: 'pzas', lowThreshold: 6, quantityStr: '24 pzas', status: 'disp', category: 'extra', costPerUnit: 14 },
  { id: 'ing_12', name: 'Verduras Cocidas Combinadas', quantity: 10.0, unit: 'kg', lowThreshold: 3.0, quantityStr: '10.0 kg', status: 'disp', category: 'extra', costPerUnit: 20 },
];
