import { useState, useEffect } from 'react';
import { 
  ShoppingBag, ClipboardList, TrendingUp, Sparkles, 
  Settings, Layers, AlertTriangle 
} from 'lucide-react';
import { Product, IngredientStock, Order, CartItem } from './types';
import { INITIAL_PRODUCTS, INITIAL_INGREDIENTS } from './data';
import POSSection from './components/POSSection';
import AdminSection from './components/AdminSection';
import MetricsSection from './components/MetricsSection';

export default function App() {
  // Navigation Tabs: 'pos' | 'admin' | 'metrics'
  const [activeTab, setActiveTab] = useState<'pos' | 'admin' | 'metrics'>('pos');

  // Shared Core States
  const [products, setProducts] = useState<Product[]>([]);
  const [ingredients, setIngredients] = useState<IngredientStock[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  // Cashier Operator session
  const activeOperator = "Jessica Valderrama";

  // Load from localStorage on mount
  useEffect(() => {
    // 1. Products
    const savedProducts = localStorage.getItem('eloteria_products_v2');
    if (savedProducts) {
      setProducts(JSON.parse(savedProducts));
    } else {
      setProducts(INITIAL_PRODUCTS);
      localStorage.setItem('eloteria_products_v2', JSON.stringify(INITIAL_PRODUCTS));
    }

    // 2. Ingredients
    const savedIngredients = localStorage.getItem('eloteria_ingredients_v2');
    if (savedIngredients) {
      setIngredients(JSON.parse(savedIngredients));
    } else {
      setIngredients(INITIAL_INGREDIENTS);
      localStorage.setItem('eloteria_ingredients_v2', JSON.stringify(INITIAL_INGREDIENTS));
    }

    // 3. Orders history
    const savedOrders = localStorage.getItem('eloteria_orders_v2');
    if (savedOrders) {
      setOrders(JSON.parse(savedOrders));
    } else {
      // Seed some simulated historic completed orders of the day so the metrics aren't blank
      const seededOrders: Order[] = [
        {
          id: 'ord_seed_1',
          orderNumber: '084',
          timestamp: '16:45',
          items: [
            {
              id: 'item_s1',
              product: INITIAL_PRODUCTS[5], // Elote preparado (Crema, Mayonesa y Queso) - $35
              quantity: 2,
              finalPrice: 35,
              customizations: {
                butter: true,
                mayonnaise: true,
                cream: true,
                cheese: 'cotija',
                chili: 'fuego',
                extras: ['limon', 'epazote']
              }
            },
            {
              id: 'item_s2',
              product: INITIAL_PRODUCTS[10], // Agua Horchata - $35
              quantity: 1,
              finalPrice: 35
            }
          ],
          paymentMethod: 'cash',
          total: 105,
          status: 'completado',
          customerName: 'Sra. Angélica R.'
        },
        {
          id: 'ord_seed_2',
          orderNumber: '085',
          timestamp: '17:12',
          items: [
            {
              id: 'item_s3',
              product: INITIAL_PRODUCTS[1], // Tostielotes - $65
              quantity: 1,
              finalPrice: 65,
              customizations: {
                butter: true,
                mayonnaise: true,
                cream: true,
                cheese: 'cotija',
                chili: 'poco',
                extras: ['limon']
              }
            },
            {
              id: 'item_s4',
              product: INITIAL_PRODUCTS[2], // Ramen con elote - $75
              quantity: 1,
              finalPrice: 75,
              customizations: {
                butter: true,
                mayonnaise: true,
                cream: true,
                cheese: 'cotija',
                chili: 'machito',
                extras: ['epazote']
              }
            }
          ],
          paymentMethod: 'card',
          total: 140,
          status: 'completado',
          customerName: 'Alberto Ortiz'
        },
        {
          id: 'ord_seed_3',
          orderNumber: '086',
          timestamp: '19:22',
          items: [
            {
              id: 'item_s5',
              product: INITIAL_PRODUCTS[0], // Tostilocos - $55
              quantity: 1,
              finalPrice: 55,
              customizations: {
                butter: true,
                mayonnaise: false,
                cream: false,
                cheese: 'none',
                chili: 'fuego',
                extras: []
              }
            }
          ],
          paymentMethod: 'transfer',
          total: 55,
          status: 'preparando', // Seeded in preparation queue!
          customerName: 'Carlos M.'
        }
      ];
      setOrders(seededOrders);
      localStorage.setItem('eloteria_orders_v2', JSON.stringify(seededOrders));
    }
  }, []);

  // Save updates to LocalStorage whenever structures change
  const handleProductsChange = (newProducts: Product[]) => {
    setProducts(newProducts);
    localStorage.setItem('eloteria_products_v2', JSON.stringify(newProducts));
  };

  const handleIngredientsChange = (newIngredients: IngredientStock[]) => {
    setIngredients(newIngredients);
    localStorage.setItem('eloteria_ingredients_v2', JSON.stringify(newIngredients));
  };

  const handleOrdersChange = (newOrders: Order[]) => {
    setOrders(newOrders);
    localStorage.setItem('eloteria_orders_v2', JSON.stringify(newOrders));
  };

  // Callback to append a finalized order from the POS
  const handleOrderAdded = (
    cartItems: CartItem[], 
    paymentMethod: 'cash' | 'card' | 'transfer', 
    cashReceived: number, 
    total: number, 
    customerName: string
  ) => {
    // Determine order sequential number
    const nextNumber = String(orders.length + 84).padStart(3, '0');
    
    // Get time in pleasant HH:MM
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newOrder: Order = {
      id: `ord_${Date.now()}`,
      orderNumber: nextNumber,
      timestamp: timeStr,
      items: cartItems,
      paymentMethod,
      cashReceived,
      changeGiven: paymentMethod === 'cash' ? Math.max(0, cashReceived - total) : 0,
      total,
      status: 'preparando', // Starts "preparando" for the kitchen!
      customerName
    };

    // DEDUCT INGREDIENTS ACCORDING TO SALE IN REAL TIME
    const updatedIngredients = ingredients.map(ing => {
      let deduction = 0;
      cartItems.forEach(item => {
        const qty = item.quantity;
        
        // 1. Dynamic Recipe Deductions (if defined)
        if (item.product.recipe && item.product.recipe.length > 0) {
          const recipeItem = item.product.recipe.find(r => r.ingredientId === ing.id);
          if (recipeItem) {
            deduction += qty * recipeItem.amount;
          }
        } else {
          // Fallback legacy hardcoded behavior
          if (ing.id === 'ing_2') { // Elote Entero
            if (item.product.category === 'elotes') {
              deduction += qty * 1;
            }
          }
          if (ing.id === 'ing_1') { // Elote Blanco Desgranado
            if (item.product.category === 'esquites') {
              deduction += qty * 0.35; // 350 grams per large portion cup
            } else if (item.product.category === 'especialidades') {
              deduction += qty * 0.25; // 250 grams loaded over chips bag
            }
          }
        }

        // 2. Toppings and Customizations Deductions
        if (item.customizations) {
          const opt = item.customizations;
          if (ing.id === 'ing_5' && opt.mayonnaise) { // Mayonesa Casera
            deduction += qty * 0.04; // 40g portion
          }
          if (ing.id === 'ing_6' && opt.cream) { // Crema Ácida
            deduction += qty * 0.03; // 30g portion
          }
          if (ing.id === 'ing_3' && opt.cheese === 'cotija') { // Queso Cotija
            deduction += qty * 0.025; // 25g sprinkles
          }
          if (ing.id === 'ing_4' && opt.cheese === 'cheddar') { // Cheddar líquido
            deduction += qty * 0.04; // 40ml drizzle
          }
          if (ing.id === 'ing_7' && (opt.chili === 'fuego' || opt.chili === 'poco')) { // Chile de polvo
            deduction += qty * 0.01; // 10g powder
          }
          if (ing.id === 'ing_8' && opt.chili === 'machito') { // Salsa Macha
            deduction += qty * 0.02; // 20ml oil drizzle
          }
          if (opt.extras && opt.extras.length > 0) {
            if (ing.id === 'ing_3' && opt.extras.includes('cotija_extra')) {
              deduction += qty * 0.02; // Extra Cotija
            }
            if (ing.id === 'ing_9' && opt.extras.includes('epazote')) {
              deduction += qty * 0.1; // 0.1 bunch of epazote sprigs
            }
          }
        }
      });

      if (deduction > 0) {
        const newQty = Math.max(0, Number((ing.quantity - deduction).toFixed(2)));
        let newStatus: 'disp' | 'bajo' | 'agotado' = 'disp';
        if (newQty <= 0) {
          newStatus = 'agotado';
        } else if (newQty <= ing.lowThreshold) {
          newStatus = 'bajo';
        }
        return {
          ...ing,
          quantity: newQty,
          status: newStatus,
          quantityStr: `${newQty} ${ing.unit}`
        };
      }
      return ing;
    });

    handleIngredientsChange(updatedIngredients);

    const updated = [newOrder, ...orders];
    handleOrdersChange(updated);
  };

  // Adjust status of kitchen orders (completado, cancelado)
  const handleUpdateOrderStatus = (orderId: string, newStatus: 'preparando' | 'completado' | 'cancelado') => {
    const updated = orders.map(ord => {
      if (ord.id === orderId) {
        return { ...ord, status: newStatus };
      }
      return ord;
    });
    handleOrdersChange(updated);
  };

  // Clear total order queues for reset
  const handleClearHistory = () => {
    if (confirm('¿Deseas reiniciar y vaciar todo el registro de ventas y fila de cocina?')) {
      handleOrdersChange([]);
    }
  };

  // Alert count for "Bajo stock" or "Agotado" ingredients
  const alertIngredientsCount = ingredients.filter(ing => ing.status !== 'disp').length;

  return (
    <div className="min-h-screen bg-[#F8F7F2] text-[#1c1917] font-sans flex flex-col" id="app-wrapper">
      {/* HEADER BAR */}
      <header className="bg-white border-b border-stone-200/60 py-4 px-4 md:px-6 sticky top-0 z-40 shadow-xs" id="app-header">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 select-none" id="branding">
            <div className="h-10 w-10 rounded-xl bg-amber-400 flex items-center justify-center text-[#1c1917] font-black text-lg shadow-sm shrink-0">
              RA
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-stone-900 flex items-center gap-1.5">
                EL RINCÓN DE LOS ANTOJOS
              </h1>
              <span className="text-[10px] text-stone-500 font-bold block uppercase tracking-wider">Santa Anita, Jalisco · Terminal 01</span>
            </div>
          </div>

          {/* Core Module Tab Navs */}
          <nav className="flex bg-stone-100 p-1 rounded-2xl border border-stone-200/40" id="main-nav-tabs">
            {[
              { id: 'pos', name: 'Punto de Venta' },
              { id: 'metrics', name: 'Cocina y Métricas', badge: orders.filter(o => o.status === 'preparando').length },
              { id: 'admin', name: 'Inventario y Recibos', badge: alertIngredientsCount > 0 ? alertIngredientsCount : undefined },
            ].map(tab => (
              <button
                id={`tab-btn-${tab.id}`}
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`relative flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                  activeTab === tab.id
                    ? 'bg-[#1c1917] text-white shadow-sm font-extrabold'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                {tab.name}
                {tab.badge !== undefined && (
                  <span className={`ml-1 px-1.5 py-0.2 rounded-full text-[9px] font-bold ${
                    tab.id === 'admin' ? 'bg-red-500 text-white animate-pulse' : 'bg-amber-400 text-stone-950'
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Active session info */}
          <div className="hidden md:flex items-center gap-3 text-right" id="clerk-info">
            <div className="space-y-0.5">
              <span className="text-[10px] font-mono text-stone-400 block uppercase tracking-wider">Cajero Activo</span>
              <span className="text-xs font-bold text-stone-800">{activeOperator}</span>
            </div>
            <div className="h-8 w-8 rounded-full bg-[#FDE68A] border border-stone-200 flex items-center justify-center font-bold text-xs text-amber-900">
              JV
            </div>
          </div>

        </div>
      </header>

      {/* WARNING NOTIFICATION FLOATER IF INGREDIENTS ARE AGOTADO */}
      {alertIngredientsCount > 0 && activeTab === 'pos' && (
        <div className="bg-amber-50 border-y border-amber-200/70 py-2.5 px-4" id="inventory-alert-tracker">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 text-xs text-amber-900">
            <p className="flex items-center gap-2 font-medium">
              <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
              <span>
                 Alerta de Insumos: Hay <span className="font-bold">{alertIngredientsCount} ingredientes</span> con nivel bajo de existencias o agotados. Revisa el Inventario.
              </span>
            </p>
            <button
              onClick={() => setActiveTab('admin')}
              className="text-[10px] font-mono font-bold text-amber-950 underline hover:no-underline uppercase shrink-0"
            >
              Ver Abasto
            </button>
          </div>
        </div>
      )}

      {/* CORE WORKSPACE container */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6" id="app-workspace">
        {activeTab === 'pos' && (
          <POSSection 
            products={products} 
            onOrderAdded={handleOrderAdded} 
          />
        )}

        {activeTab === 'admin' && (
          <AdminSection
            products={products}
            ingredients={ingredients}
            orders={orders}
            onProductsChange={handleProductsChange}
            onIngredientsChange={handleIngredientsChange}
          />
        )}

        {activeTab === 'metrics' && (
          <MetricsSection
            orders={orders}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onClearHistory={handleClearHistory}
          />
        )}
      </main>

      {/* MINIMAL FOOTER FOR DECORATION */}
      <footer className="bg-white border-t border-stone-150 py-4 px-4 text-center mt-auto" id="app-footer">
        <p className="text-[10px] text-stone-400 font-mono tracking-wide">
          El rincón de los antojos © 2026 · Santa Anita, Jalisco · Diseñado con un enfoque minimalista y tradicional de negocios gastronómicos locales.
        </p>
      </footer>
    </div>
  );
}
