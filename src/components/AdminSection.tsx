import React, { useState } from 'react';
import { 
  Plus, Edit2, AlertTriangle, CheckCircle, Flame, 
  Sparkles, Coffee, Trash2, Check, RefreshCw,
  Coins, CreditCard, Eye, Layers, Receipt, ArrowRightLeft
} from 'lucide-react';
import { Product, IngredientStock, Category, Order } from '../types';

interface AdminSectionProps {
  products: Product[];
  ingredients: IngredientStock[];
  orders?: Order[];
  onProductsChange: (newProducts: Product[]) => void;
  onIngredientsChange: (newIngredients: IngredientStock[]) => void;
}

export default function AdminSection({ 
  products, 
  ingredients, 
  orders = [],
  onProductsChange, 
  onIngredientsChange 
}: AdminSectionProps) {
  
  // Tabs inside administration: 'ingredients' | 'products' | 'receipts'
  const [activeTab, setActiveTab] = useState<'ingredients' | 'products' | 'receipts'>('ingredients');

  // Product Creator Form state
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  
  // Product state
  const [prodName, setProdName] = useState('');
  const [prodPrice, setProdPrice] = useState(40);
  const [prodCostPrice, setProdCostPrice] = useState(15);
  const [prodDesc, setProdDesc] = useState('');
  const [prodCat, setProdCat] = useState<Category>('elotes');
  const [prodCustom, setProdCustom] = useState(true);

  // Recipe-specific state variables
  const [prodRecipe, setProdRecipe] = useState<{ ingredientId: string; amount: number }[]>([]);
  const [prodTargetMargin, setProdTargetMargin] = useState<number>(65); // Default markup percentage (65%)

  // Filter category
  const [filterCat, setFilterCat] = useState<Category | 'all'>('all');

  // Toggle ingredient status
  const handleToggleIngredientStatus = (id: string, newStatus: 'disp' | 'bajo' | 'agotado') => {
    const updated = ingredients.map(ing => {
      if (ing.id === id) {
        return { ...ing, status: newStatus };
      }
      return ing;
    });
    onIngredientsChange(updated);
  };

  // Manually update numeric stock balance
  const handleUpdateIngredientQty = (id: string, newQty: number) => {
    const updated = ingredients.map(ing => {
      if (ing.id === id) {
        const qty = Math.max(0, Number(parseFloat(String(newQty)).toFixed(2)) || 0);
        let newStatus: 'disp' | 'bajo' | 'agotado' = 'disp';
        if (qty <= 0) {
          newStatus = 'agotado';
        } else if (qty <= ing.lowThreshold) {
          newStatus = 'bajo';
        }
        return {
          ...ing,
          quantity: qty,
          status: newStatus,
          quantityStr: `${qty} ${ing.unit}`
        };
      }
      return ing;
    });
    onIngredientsChange(updated);
  };

  // Toggle product availability
  const handleToggleProductAvailable = (id: string) => {
    const updated = products.map(p => {
      if (p.id === id) {
        return { ...p, available: !p.available };
      }
      return p;
    });
    onProductsChange(updated);
  };

  // Save / Update product
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim() || prodPrice <= 0) return;

    const computedRecipeCost = prodRecipe.reduce((sum, item) => {
      const ing = ingredients.find(i => i.id === item.ingredientId);
      return sum + (ing ? ing.costPerUnit * item.amount : 0);
    }, 0);

    const savingCost = prodRecipe.length > 0 ? Number(computedRecipeCost.toFixed(2)) : prodCostPrice;

    if (editingProductId) {
      // Editing
      const updated = products.map(p => {
        if (p.id === editingProductId) {
          return {
            ...p,
            name: prodName,
            price: prodPrice,
            costPrice: savingCost,
            description: prodDesc,
            category: prodCat,
            hasCustomizations: prodCustom,
            recipe: prodRecipe,
            targetMargin: prodTargetMargin
          };
        }
        return p;
      });
      onProductsChange(updated);
      setEditingProductId(null);
    } else {
      // Adding new
      const newProd: Product = {
        id: `prod_${Date.now()}`,
        name: prodName,
        description: prodDesc || 'Sin descripción.',
        price: prodPrice,
        costPrice: savingCost,
        category: prodCat,
        available: true,
        hasCustomizations: prodCustom,
        recipe: prodRecipe,
        targetMargin: prodTargetMargin
      };
      onProductsChange([newProd, ...products]);
    }

    // Reset fields
    setProdName('');
    setProdPrice(40);
    setProdCostPrice(15);
    setProdDesc('');
    setProdCat('elotes');
    setProdCustom(true);
    setProdRecipe([]);
    setProdTargetMargin(65);
    setShowProductForm(false);
  };

  // Set values to edit
  const handleStartEdit = (product: Product) => {
    setEditingProductId(product.id);
    setProdName(product.name);
    setProdPrice(product.price);
    setProdCostPrice(product.costPrice ?? Math.round(product.price * 0.35));
    setProdDesc(product.description);
    setProdCat(product.category);
    setProdCustom(product.hasCustomizations);
    setProdRecipe(product.recipe || []);
    setProdTargetMargin(product.targetMargin ?? 65);
    setShowProductForm(true);
  };

  // Delete product
  const handleDeleteProduct = (id: string) => {
    if (confirm('¿Estás seguro de que deseas eliminar este producto del menú?')) {
      const filtered = products.filter(p => p.id !== id);
      onProductsChange(filtered);
    }
  };

  const filteredProducts = products.filter(p => filterCat === 'all' || p.category === filterCat);

  return (
    <div className="space-y-6 text-stone-800" id="admin-main">
      {/* Tab bar header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-[24px] border border-stone-200/60 shadow-xs" id="admin-header">
        <div className="flex bg-stone-100 p-1.5 rounded-2xl border border-stone-200/40 shrink-0" id="admin-subtabs">
          <button
            id="tab-ingredients"
            onClick={() => setActiveTab('ingredients')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === 'ingredients'
                ? 'bg-[#1c1917] text-white shadow-xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            Abasto de Toppings e Ingredientes
          </button>
          <button
            id="tab-products"
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === 'products'
                ? 'bg-[#1c1917] text-white shadow-xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            Ajustes del Menú
          </button>
          <button
            id="tab-receipts"
            onClick={() => setActiveTab('receipts')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === 'receipts'
                ? 'bg-[#1c1917] text-white shadow-xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            Recibos de Venta
          </button>
        </div>

        {activeTab === 'products' && (
          <button
            id="open-new-product-form"
            onClick={() => {
              setEditingProductId(null);
              setProdName('');
              setProdPrice(45);
              setProdCostPrice(15);
              setProdDesc('');
              setProdCat('elotes');
              setProdCustom(true);
              setProdRecipe([]);
              setProdTargetMargin(65);
              setShowProductForm(true);
            }}
            className="flex items-center gap-1.5 px-5 py-2.5 bg-[#1c1917] text-white hover:bg-stone-800 text-xs font-bold rounded-xl cursor-pointer shadow-sm transition-all"
          >
            <Plus className="h-4 w-4" /> Registrar Receta
          </button>
        )}
      </div>

      {/* CONTENT PANEL A: Ingredients stocking & status updates */}
      {activeTab === 'ingredients' && (
        <div className="bg-white border border-stone-200/60 rounded-[24px] p-6 shadow-xs space-y-6" id="ingredients-panel-root">
          <div>
            <h3 className="text-base font-extrabold tracking-tight text-stone-900">Abasto en Tiempo Real</h3>
            <p className="text-xs text-stone-500 mt-1">
              Monitorea los insumos para mantener la consistencia de tu mostrador. Esto te alertará de inmediato si necesitas rellenar el chile de árbol o cocer más elote.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="ingredients-grid-list">
            {ingredients.map((ing) => (
              <div
                id={`ing-item-${ing.id}`}
                key={ing.id}
                className="flex flex-col md:flex-row justify-between items-start md:items-center bg-stone-50/50 hover:bg-stone-50 border border-stone-200/60 p-4 rounded-2xl gap-4 transition-all"
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className={`mt-0.5 w-8 h-8 rounded-xl border flex items-center justify-center font-mono text-[10px] font-black uppercase shrink-0 ${
                    ing.category === 'base' ? 'bg-amber-50 border-amber-200 text-amber-800' :
                    ing.category === 'lacteo' ? 'bg-blue-50 border-blue-200 text-blue-800' :
                    ing.category === 'chile' ? 'bg-red-50 border-red-200 text-red-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  }`}>
                    {ing.category === 'base' ? 'BS' : ing.category === 'lacteo' ? 'LQ' : ing.category === 'chile' ? 'CH' : 'EX'}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-stone-800 truncate">{ing.name}</h4>
                    <p className="text-[10px] text-stone-500 mt-0.5 font-mono">
                      Unidad: <span className="font-semibold text-stone-700">{ing.unit}</span> · Alerta inferior a: {ing.lowThreshold} {ing.unit}
                    </p>
                    {/* Dynamic warning level */}
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className={`text-[9px] px-1.5 py-0.5 font-mono font-bold uppercase rounded ${
                        ing.status === 'disp' ? 'bg-emerald-55/15 text-emerald-700' :
                        ing.status === 'bajo' ? 'bg-amber-100 text-amber-900 font-bold' :
                        'bg-red-50 text-red-700'
                      }`}>
                        {ing.status === 'disp' ? 'Disponible' : ing.status === 'bajo' ? 'Bajo Stock' : 'Agotado'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Direct Quantity adjust block */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto shrink-0 border-t md:border-t-0 border-stone-100 pt-3 md:pt-0">
                  <div className="flex items-center justify-center gap-1 bg-stone-100/60 border border-stone-200/50 rounded-xl p-1 shrink-0" id={`adjust-qty-box-${ing.id}`}>
                    <button
                      id={`minus-btn-${ing.id}`}
                      type="button"
                      onClick={() => handleUpdateIngredientQty(ing.id, ing.quantity - 1)}
                      className="w-7 h-7 flex items-center justify-center bg-white border border-stone-250 text-stone-600 rounded-lg hover:bg-stone-50 text-xs font-bold transition-all select-none cursor-pointer"
                      title="Restar 1 unidad"
                    >
                      -
                    </button>
                    
                    <input
                      id={`qty-input-${ing.id}`}
                      type="number"
                      step="0.1"
                      min="0"
                      value={ing.quantity}
                      onChange={(e) => handleUpdateIngredientQty(ing.id, parseFloat(e.target.value) || 0)}
                      className="w-16 h-7 text-center font-mono font-bold text-stone-900 bg-white border border-stone-200 rounded-lg text-xs focus:ring-1 focus:ring-amber-400 focus:outline-none"
                    />

                    <button
                      id={`plus-btn-${ing.id}`}
                      type="button"
                      onClick={() => handleUpdateIngredientQty(ing.id, ing.quantity + 1)}
                      className="w-7 h-7 flex items-center justify-center bg-white border border-stone-250 text-stone-600 rounded-lg hover:bg-stone-50 text-xs font-bold transition-all select-none cursor-pointer"
                      title="Sumar 1 unidad"
                    >
                      +
                    </button>
                  </div>

                  {/* Quick preset restocks */}
                  <div className="flex gap-1 justify-center">
                    <button
                      id={`add-5-btn-${ing.id}`}
                      type="button"
                      onClick={() => handleUpdateIngredientQty(ing.id, ing.quantity + 5)}
                      className="px-2 py-1 bg-stone-100 hover:bg-stone-200 text-stone-600 text-[10px] font-mono font-bold rounded-lg transition-all cursor-pointer"
                    >
                      +5
                    </button>
                    <button
                      id={`add-10-btn-${ing.id}`}
                      type="button"
                      onClick={() => handleUpdateIngredientQty(ing.id, ing.quantity + 10)}
                      className="px-2 py-1 bg-[#1c1917] text-white hover:bg-stone-800 text-[10px] font-mono font-bold rounded-lg transition-all cursor-pointer"
                    >
                      +10
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTENT PANEL B: Menu management list & price updating */}
      {activeTab === 'products' && (
        <div className="bg-white border border-stone-200/60 rounded-[24px] p-6 shadow-xs space-y-6 animate-fade-in" id="products-catalog-management">
          
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h3 className="text-base font-extrabold tracking-tight text-stone-900">Catálogo de Productos</h3>
              <p className="text-xs text-stone-500 mt-1">Ajusta los precios ideales de tu elotería, desactiva recetas temporales o recarga coberturas extras.</p>
            </div>

            {/* Selector de category filtering */}
            <div className="flex gap-1.5 bg-stone-50 border border-stone-100 p-1 rounded-xl" id="admin-category-filter">
              {[
                { id: 'all', name: 'Todos' },
                { id: 'elotes', name: 'Elotes' },
                { id: 'esquites', name: 'Esquites' },
                { id: 'especialidades', name: 'Frituras' },
                { id: 'bebidas', name: 'Bebidas' }
              ].map(c => (
                <button
                  id={`cat-filter-${c.id}`}
                  key={c.id}
                  onClick={() => setFilterCat(c.id as any)}
                  className={`px-3 py-1.5 text-[10px] font-bold rounded-lg cursor-pointer transition-all ${
                    filterCat === c.id
                      ? 'bg-amber-400 text-stone-950 font-black'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {/* Catalog grid */}
          <div className="divide-y divide-stone-100" id="products-admin-list">
            {filteredProducts.map((p) => (
              <div id={`p-row-${p.id}`} key={p.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 first:pt-0 last:pb-0">
                <div className="space-y-1 max-w-xl">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${p.available ? 'bg-emerald-500' : 'bg-stone-300'}`} />
                    <h4 className="text-xs font-extrabold text-stone-900 tracking-tight">{p.name}</h4>
                    <span className="text-[9px] font-mono font-medium tracking-wide uppercase px-1.5 py-0.5 bg-stone-100 rounded text-stone-400 capitalize">
                      {p.category}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 line-clamp-1 leading-relaxed pr-6">{p.description}</p>
                  {p.recipe && p.recipe.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-2 mt-1.5 animate-fade-in" id={`p-recipe-badge-${p.id}`}>
                      <span className="text-[9px] font-mono font-bold uppercase tracking-wide bg-amber-100 border border-amber-300 text-amber-900 px-1.5 py-0.5 rounded-md flex items-center gap-1">
                        📋 {p.recipe.length} insumos vinculados
                      </span>
                      <span className="text-[9px] text-stone-500 font-mono">
                        Costo Insumos: <span className="font-extrabold text-[#1c1917]">${(p.costPrice || 0).toFixed(2)}</span>
                      </span>
                      {p.price > 0 && p.costPrice != null && (
                        <span className={`text-[9px] font-mono font-bold ${
                          ((p.price - p.costPrice) / p.price) >= 0.6 ? 'text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded' : 'text-stone-500'
                        }`}>
                          Margen: {(((p.price - p.costPrice) / p.price) * 100).toFixed(1)}%
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                      <span className="text-[9px] font-mono text-stone-400 italic">
                        Sin receta de insumos enlazada (Costo manual: ${(p.costPrice || 0).toFixed(2)})
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4.5 shrink-0">
                  <div className="text-right">
                    <span className="text-sm font-black text-stone-800 font-mono">${p.price}</span>
                    <span className="text-[9px] text-stone-400 block font-mono">Pesos MXN</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Toggle available */}
                    <button
                      id={`toggle-avail-${p.id}`}
                      onClick={() => handleToggleProductAvailable(p.id)}
                      className={`px-3 py-1.5 rounded-xl border text-[10px] font-semibold transition-all cursor-pointer ${
                        p.available
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-stone-100 text-stone-400 border-stone-200 hover:bg-stone-150'
                      }`}
                    >
                      {p.available ? 'Activo' : 'Agotado'}
                    </button>

                    {/* Edit button */}
                    <button
                      id={`edit-prod-btn-${p.id}`}
                      onClick={() => handleStartEdit(p)}
                      className="p-2 rounded-xl border border-stone-200 text-stone-500 hover:bg-stone-55/65 hover:text-stone-800 transition-colors cursor-pointer"
                      title="Editar receta"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>

                    {/* Delete button */}
                    <button
                      id={`delete-prod-btn-${p.id}`}
                      onClick={() => handleDeleteProduct(p.id)}
                      className="p-2 rounded-xl border border-red-100 text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                      title="Eliminar del menú"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTENT PANEL C: Sale receipts tracker */}
      {activeTab === 'receipts' && (
        <div className="space-y-6 animate-fade-in" id="receipts-panel-root">
          {/* Statistics widgets */}
          {(() => {
            const nonCancelledOrders = orders.filter(o => o.status !== 'cancelado');
            const totalRevenue = nonCancelledOrders.reduce((sum, o) => sum + o.total, 0);
            
            const cashTotal = nonCancelledOrders
              .filter(o => o.paymentMethod === 'cash')
              .reduce((sum, o) => sum + o.total, 0);

            const cardTotal = nonCancelledOrders
              .filter(o => o.paymentMethod === 'card')
              .reduce((sum, o) => sum + o.total, 0);

            const transferTotal = nonCancelledOrders
              .filter(o => o.paymentMethod === 'transfer')
              .reduce((sum, o) => sum + o.total, 0);

            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="receipts-metrics-dashboard">
                <div className="bg-white border border-stone-200/60 p-4.5 rounded-[20px] shadow-xs">
                  <span className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-widest block">Total Facturado</span>
                  <span className="text-xl font-mono font-black text-stone-900 block mt-1">${totalRevenue.toFixed(2)}</span>
                  <span className="text-[9px] text-stone-400 block mt-0.5">De {nonCancelledOrders.length} transacciones activas</span>
                </div>

                <div className="bg-white border border-stone-200/60 p-4.5 rounded-[20px] shadow-xs">
                  <span className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-widest block">Vendido en Efectivo</span>
                  <span className="text-xl font-mono font-black text-amber-800 block mt-1">${cashTotal.toFixed(2)}</span>
                  <span className="text-[9px] text-stone-400 block mt-0.5">
                    {totalRevenue > 0 ? `${((cashTotal / totalRevenue) * 100).toFixed(1)}%` : '0.0%'} del total recolectado
                  </span>
                </div>

                <div className="bg-white border border-stone-200/60 p-4.5 rounded-[20px] shadow-xs">
                  <span className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-widest block">Cobrado con Tarjeta</span>
                  <span className="text-xl font-mono font-black text-blue-800 block mt-1">${cardTotal.toFixed(2)}</span>
                  <span className="text-[9px] text-stone-400 block mt-0.5">
                    {totalRevenue > 0 ? `${((cardTotal / totalRevenue) * 100).toFixed(1)}%` : '0.0%'} de transacciones con terminal
                  </span>
                </div>

                <div className="bg-white border border-stone-200/60 p-4.5 rounded-[20px] shadow-xs">
                  <span className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-widest block">Transferencias Bancarias</span>
                  <span className="text-xl font-mono font-black text-emerald-850 block mt-1">${transferTotal.toFixed(2)}</span>
                  <span className="text-[9px] text-stone-400 block mt-0.5">
                    {totalRevenue > 0 ? `${((transferTotal / totalRevenue) * 100).toFixed(1)}%` : '0.0%'} de abonos directos
                  </span>
                </div>
              </div>
            );
          })()}

          <div className="bg-white border border-stone-200/60 rounded-[24px] p-6 shadow-xs space-y-6">
            <div>
              <h3 className="text-base font-extrabold tracking-tight text-stone-900">Historial de Recibos y Tickets</h3>
              <p className="text-xs text-stone-500 mt-1">
                Consulta los recibos emitidos desde la terminal en Santa Anita, Jalisco. Aquí se especifica el método de pago (Tarjeta o Efectivo) y el desglose de productos.
              </p>
            </div>

            {orders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center border border-stone-150 border-dashed rounded-2xl" id="empty-receipts-state">
                <Receipt className="h-8 w-8 text-stone-300 mb-2" />
                <p className="text-stone-500 text-xs font-semibold">Sin tickets registrados en esta sesión</p>
                <p className="text-[10px] text-stone-400 mt-0.5">Los recibos de venta aparecerán al pagar en la terminal.</p>
              </div>
            ) : (
              <div className="space-y-4" id="receipts-list-container">
                {orders.map((ord) => (
                  <div 
                    key={ord.id} 
                    className={`border rounded-2xl p-4.5 bg-stone-50/25 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all ${
                      ord.status === 'cancelado' ? 'opacity-50 border-red-100 bg-red-50/15' : 'border-stone-150 hover:bg-stone-55/15'
                    }`}
                    id={`ticket-row-${ord.id}`}
                  >
                    {/* Ticket Header and Customer info */}
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-mono leading-none bg-stone-200/80 font-black text-stone-700 px-2 py-1 rounded-md">
                          TICKET #{ord.orderNumber}
                        </span>
                        <span className="text-[10px] text-stone-400 font-mono font-medium">
                          {ord.timestamp} Hrs
                        </span>
                        <span className={`text-[9px] px-1.5 py-0.5 font-bold uppercase rounded ${
                          ord.status === 'completado' ? 'bg-emerald-50 text-emerald-700' :
                          ord.status === 'preparando' ? 'bg-amber-50 text-amber-700 animate-pulse' :
                          'bg-red-50 text-red-650 line-through'
                        }`}>
                          {ord.status === 'completado' ? 'Entregado' : ord.status === 'preparando' ? 'En Cocina' : 'Cancelado'}
                        </span>
                      </div>

                      <div className="font-sans text-xs">
                        <span className="text-stone-400 font-mono">Cliente: </span>
                        <span className="font-extrabold text-[#1c1917]">{ord.customerName || 'Cliente General'}</span>
                      </div>

                      {/* Items loop */}
                      <div className="space-y-1.5 pl-2 border-l-2 border-stone-200/85">
                        {ord.items.map((it, idx) => (
                          <div key={idx} className="text-xs text-stone-600 block leading-tight">
                            <span className="font-bold text-stone-850 font-mono">{it.quantity}x</span> {it.product.name}
                            {it.customizations && (
                              <span className="text-[10px] text-stone-400 block mt-0.5 ml-1">
                                [Opciones: {it.customizations.cream ? 'Crema' : 'Sin Crema'}, {it.customizations.mayonnaise ? 'Mayo' : 'Sin Mayo'}, {it.customizations.cheese === 'cotija' ? 'Queso Cotija' : it.customizations.cheese === 'cheddar' ? 'Cheddar' : 'Sin Queso'}, Chile {it.customizations.chili === 'sin' ? 'Sin Chile' : 'Elegido'}]
                                {it.customizations.extras && it.customizations.extras.length > 0 && ` + Extras: ${it.customizations.extras.join(', ')}`}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Method tags and totals */}
                    <div className="flex sm:flex-row md:flex-col items-end justify-between md:justify-center w-full md:w-auto shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-stone-150 gap-4">
                      {/* Payment method label */}
                      <div className="space-y-1 text-left md:text-right">
                        <span className="block text-[9px] font-mono leading-none text-stone-400 uppercase tracking-widest">Forma de Pago</span>
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white border border-stone-250 shadow-3xs mt-1">
                          {ord.paymentMethod === 'cash' ? (
                            <>
                              <Coins className="h-3 w-3 text-amber-650 shrink-0" />
                              <span className="text-[10px] font-black text-amber-950 leading-none">Efectivo</span>
                            </>
                          ) : ord.paymentMethod === 'card' ? (
                            <>
                              <CreditCard className="h-3 w-3 text-blue-600 shrink-0" />
                              <span className="text-[10px] font-black text-blue-955 leading-none">Tarjeta Bancaria</span>
                            </>
                          ) : (
                            <>
                              <ArrowRightLeft className="h-3 w-3 text-emerald-600 shrink-0" />
                              <span className="text-[10px] font-black text-emerald-950 leading-none">Transferencia</span>
                            </>
                          )}
                        </div>

                        {ord.paymentMethod === 'cash' && ord.cashReceived && ord.cashReceived > 0 ? (
                          <div className="text-[9px] font-mono text-stone-450 block mt-1">
                            Paga: ${ord.cashReceived.toFixed(2)} · Cambio: ${(ord.changeGiven ?? 0).toFixed(2)}
                          </div>
                        ) : null}
                      </div>

                      {/* Total cost */}
                      <div className="text-right">
                        <span className="text-[10px] font-mono text-stone-400 block uppercase tracking-wider">Total</span>
                        <span className="text-sm font-mono font-black text-stone-900 block mt-0.5">${ord.total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* DIALOG POPUP: Add or Edit product */}
      {showProductForm && (
        <div className="fixed inset-0 bg-stone-950/45 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="form-modal-overlay">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl p-6 space-y-5" id="form-modal-container">
            <div className="flex justify-between items-center pb-3 border-b border-stone-100">
              <h3 className="font-extrabold text-stone-900 text-sm">
                {editingProductId ? 'Editar Receta del Menú' : 'Registrar Nueva Especialidad'}
              </h3>
              <button
                id="close-form-btn"
                onClick={() => setShowProductForm(false)}
                className="text-stone-400 hover:text-stone-700 p-1 bg-stone-100 rounded-lg text-xs font-semibold cursor-pointer"
              >
                Cerrar
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4" id="product-recipe-form">
              {/* Product name */}
              <div className="space-y-1.5">
                <label htmlFor="form-prod-name" className="block text-[10px] font-mono font-medium text-stone-400 uppercase tracking-wide">Nombre del Platillo</label>
                <input
                  id="form-prod-name"
                  type="text"
                  required
                  placeholder="Ej. Súper Chile-Esquite, Elote Loco de Cheetos..."
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  className="w-full text-xs bg-stone-50 border border-stone-250 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-amber-400 text-stone-800"
                />
              </div>

              {/* COMPOSITION & LINKING RECIPE SECTION */}
              <div className="space-y-3 bg-stone-50 border border-stone-200/55 rounded-2xl p-4" id="form-recipe-linking-section">
                <div>
                  <h4 className="text-xs font-extrabold text-stone-800 flex items-center gap-1.5 uppercase tracking-wide">
                    🛠️ Componentes de la Receta
                  </h4>
                  <p className="text-[10px] text-stone-500 mt-0.5">Define los ingredientes y porciones por plato para calcular el costo de manera exacta.</p>
                </div>

                {prodRecipe.length === 0 ? (
                  <div className="text-[10px] text-stone-400 italic text-center py-4 bg-white rounded-xl border border-dashed border-stone-200 flex flex-col items-center justify-center" id="form-recipe-empty">
                    <p>No hay insumos específicos vinculados hoy.</p>
                    <p className="text-[9px] text-stone-400/80 mt-0.5">Selecciona un ingrediente abajo para empezar.</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1" id="form-recipe-items-list">
                    {prodRecipe.map((recItem, idx) => {
                      const ing = ingredients.find(i => i.id === recItem.ingredientId);
                      if (!ing) return null;
                      const itemCost = ing.costPerUnit * recItem.amount;
                      return (
                        <div key={idx} className="flex items-center gap-2 bg-white border border-stone-200/70 p-2 rounded-xl text-xs">
                          <div className="flex-1 min-w-0">
                            <span className="block text-[10px] font-bold text-stone-800 truncate" title={ing.name}>
                              {ing.name}
                            </span>
                            <span className="block text-[9px] text-stone-450">
                              Costo Unid: ${ing.costPerUnit}/{ing.unit}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <input
                              type="number"
                              step="0.001"
                              min="0"
                              value={recItem.amount}
                              onChange={(e) => {
                                const val = parseFloat(e.target.value) || 0;
                                const updated = [...prodRecipe];
                                updated[idx].amount = Math.max(0, val);
                                setProdRecipe(updated);
                              }}
                              className="w-16 h-7 text-center font-mono text-[10px] bg-stone-50 border border-stone-250 rounded-lg p-1 text-stone-800 focus:outline-none focus:ring-1 focus:ring-amber-400"
                            />
                            <span className="text-[10px] text-stone-500 font-semibold w-8 truncate">{ing.unit}</span>
                          </div>

                          <div className="text-right w-14 shrink-0 font-mono font-bold text-stone-800 pr-2">
                            ${itemCost.toFixed(2)}
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              const updated = prodRecipe.filter((_, rIdx) => rIdx !== idx);
                              setProdRecipe(updated);
                            }}
                            className="p-1 text-red-500 hover:bg-red-50 rounded-lg shrink-0 cursor-pointer"
                            title="Desvincular insumo"
                          >
                            <Trash2 className="h-3 w-3 animate-pulse" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Dropdown linking tool */}
                {(() => {
                  const unlinked = ingredients.filter(ing => !prodRecipe.some(r => r.ingredientId === ing.id));
                  if (unlinked.length === 0) return null;
                  return (
                    <div className="flex gap-2">
                      <select
                        id="form-add-ing-select"
                        defaultValue=""
                        onChange={(e) => {
                          const id = e.target.value;
                          if (!id) return;
                          const selectedIng = ingredients.find(i => i.id === id);
                          if (selectedIng) {
                            // Default to some initial test values for recipe amounts
                            const defaultAmount = (selectedIng.unit === 'pzas' || selectedIng.unit === 'manojos') ? 1 : 0.05;
                            // Adding to recipe
                            setProdRecipe([...prodRecipe, { ingredientId: id, amount: defaultAmount }]);
                          }
                          e.target.value = ""; // Reset dropdown selection
                        }}
                        className="flex-1 text-[10px] bg-white border border-stone-250 rounded-xl px-2.5 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400 text-stone-700 cursor-pointer"
                      >
                        <option value="" disabled>+ Vincular ingrediente a este platillo...</option>
                        {unlinked.map(ing => (
                          <option key={ing.id} value={ing.id}>
                            {ing.name} ({ing.unit}) — Costo: ${ing.costPerUnit}/{ing.unit}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })()}
              </div>

              {/* Price, Cost Price and Margin Calculation */}
              {(() => {
                const computedRecipeCost = prodRecipe.reduce((sum, item) => {
                  const ing = ingredients.find(i => i.id === item.ingredientId);
                  return sum + (ing ? ing.costPerUnit * item.amount : 0);
                }, 0);

                const actualCost = prodRecipe.length > 0 ? computedRecipeCost : prodCostPrice;
                const profitAmount = prodPrice - actualCost;
                const profitMargin = prodPrice > 0 ? (profitAmount / prodPrice) * 100 : 0;

                return (
                  <div className="space-y-4" id="pricing-cost-section-wrapper">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label htmlFor="form-prod-price" className="block text-[10px] font-mono font-medium text-stone-400 uppercase tracking-wide">Precio de Venta ($ MXN)</label>
                        <input
                           id="form-prod-price"
                           type="number"
                           min="1"
                           required
                           value={prodPrice}
                           onChange={(e) => setProdPrice(parseFloat(e.target.value) || 0)}
                           className="w-full text-xs bg-stone-50 border border-stone-250 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-amber-400 text-stone-800 font-mono font-bold"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="form-prod-cost" className="block text-[10px] font-mono font-medium text-stone-400 uppercase tracking-wide">
                          Costo de Producción
                        </label>
                        <div className="relative">
                          <input
                             id="form-prod-cost"
                             type="number"
                             min="0"
                             required
                             value={prodRecipe.length > 0 ? Number(actualCost.toFixed(2)) : prodCostPrice}
                             disabled={prodRecipe.length > 0}
                             onChange={(e) => setProdCostPrice(parseFloat(e.target.value) || 0)}
                             className="w-full text-xs bg-stone-50 border border-stone-250 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-amber-400 text-stone-800 font-mono font-bold disabled:bg-stone-100 disabled:text-stone-500 disabled:cursor-not-allowed"
                             title={prodRecipe.length > 0 ? "Se calcula automáticamente por ingredientes enlazados" : "Ingresa el costo manualmente"}
                          />
                          {prodRecipe.length > 0 && (
                            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[8px] bg-amber-400 text-stone-950 px-1 py-0.5 rounded font-extrabold uppercase tracking-wide">
                              Auto
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Estimador de Utilidad Establecida y Sugerencia de Precio */}
                    <div className="bg-stone-50 border border-stone-200/50 rounded-2xl p-4 space-y-3" id="pricing-suggestor-widget">
                      <div className="flex justify-between items-center">
                        <label htmlFor="form-target-margin" className="block text-[10px] font-mono font-medium text-stone-400 uppercase tracking-wide">
                          Utilidad Objetivo Establecida
                        </label>
                        <span className="text-xs font-mono font-extrabold text-[#1c1917] bg-white border border-stone-250 px-2 py-0.5 rounded-lg shadow-3xs">
                          {prodTargetMargin}%
                        </span>
                      </div>

                      <div className="flex gap-3 items-center">
                        <input
                          id="form-target-margin"
                          type="range"
                          min="15"
                          max="90"
                          value={prodTargetMargin}
                          onChange={(e) => setProdTargetMargin(parseInt(e.target.value) || 65)}
                          className="flex-1 accent-[#1c1917]"
                        />
                      </div>

                      {/* Recalculate sugerido results */}
                      {(() => {
                        const suggested = prodTargetMargin < 100
                          ? Math.ceil(actualCost / (1 - prodTargetMargin / 100))
                          : actualCost;
                        
                        const hasDiff = suggested > 0 && Math.abs(prodPrice - suggested) >= 0.5;

                        return (
                          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-stone-200/60" id="calculation-dashboard-form">
                            <div className="bg-white border border-stone-150 p-2.5 rounded-xl text-center">
                              <span className="block text-[9px] font-mono text-stone-400 uppercase tracking-wide">Costo Total</span>
                              <span className="block text-xs font-bold font-mono text-stone-800 mt-0.5">
                                ${actualCost.toFixed(2)}
                              </span>
                            </div>

                            <div className="bg-amber-400/10 border border-amber-200/80 p-2.5 rounded-xl text-center relative flex flex-col justify-center">
                              <span className="block text-[9px] font-mono text-amber-800 uppercase tracking-wide">Precio Sugerido</span>
                              <span className="block text-xs font-black font-mono text-stone-900 mt-0.5">
                                ${suggested.toFixed(2)}
                              </span>
                              {hasDiff && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setProdPrice(suggested);
                                    setProdCostPrice(Number(actualCost.toFixed(2)));
                                  }}
                                  className="absolute -top-2 left-1/2 -translate-x-1/2 bg-[#1c1917] text-white hover:bg-stone-850 font-sans text-[8px] font-black uppercase text-[7px] py-[3px] px-2.5 rounded-md shadow-xs cursor-pointer whitespace-nowrap tracking-wide select-none"
                                  title="Aplicar precio sugerido automáticamente"
                                >
                                  Aplicar
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    {/* Ganancia Estimada Real */}
                    <div className="bg-stone-50 border border-stone-200/60 rounded-2xl p-3.5 grid grid-cols-2 gap-3 text-center" id="margin-calc-box">
                      <div className="border-r border-stone-200/50">
                        <span className="block text-[9px] font-mono font-bold text-stone-400 uppercase tracking-wider">Ganancia Estimada</span>
                        <span className="block text-xs font-black font-mono text-stone-900 mt-0.5">
                          ${profitAmount >= 0 ? profitAmount.toFixed(2) : '0.00'}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[9px] font-mono font-bold text-stone-400 uppercase tracking-wider">Margen Real</span>
                        <span className={`block text-xs font-mono font-black mt-0.5 ${
                          profitMargin >= 50 ? 'text-emerald-600' :
                          profitMargin >= 20 ? 'text-amber-800 font-bold' :
                          profitMargin > 0 ? 'text-orange-500' : 'text-red-500'
                        }`}>
                          {profitMargin > 0 ? `${profitMargin.toFixed(1)}%` : '0.0%'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Category */}
              <div className="space-y-1.5">
                <label htmlFor="form-prod-cat" className="block text-[10px] font-mono font-medium text-stone-400 uppercase tracking-wide">Categoría</label>
                <select
                  id="form-prod-cat"
                  value={prodCat}
                  onChange={(e) => setProdCat(e.target.value as Category)}
                  className="w-full text-xs bg-stone-50 border border-stone-250 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-amber-400 text-stone-800"
                >
                  <option value="elotes">Elote Entero</option>
                  <option value="esquites">Esquite en Vaso</option>
                  <option value="especialidades">Especialidad Fritura</option>
                  <option value="bebidas">Agua / Bebidas</option>
                </select>
              </div>

              {/* Customizations Toggle */}
              <div className="flex items-center justify-between p-3 bg-amber-50/20 border border-amber-100 rounded-2xl">
                <div className="space-y-0.5 pr-4">
                  <span className="block text-xs font-bold text-stone-800">¿Customiza Toppings?</span>
                  <span className="block text-[10px] text-stone-400">Si se activa, el cajero definirá la mayonesa, queso, mantequilla y picantes.</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer select-none">
                  <input
                    id="form-prod-custom"
                    type="checkbox"
                    checked={prodCustom}
                    onChange={(e) => setProdCustom(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-400"></div>
                </label>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label htmlFor="form-prod-desc" className="block text-[10px] font-mono font-medium text-stone-400 uppercase tracking-wide">Descripción e Ingredientes Básicos</label>
                <textarea
                  id="form-prod-desc"
                  rows={3}
                  placeholder="Explica qué granos de maíz, qué caldo, adobos o aderezos lleva..."
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  className="w-full text-xs bg-stone-50 border border-stone-250 rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-amber-400 text-stone-800 resize-none leading-relaxed"
                />
              </div>

              <div className="pt-3 border-t border-stone-100 flex gap-3">
                <button
                  id="cancel-recipe-btn"
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="flex-1 py-2.5 text-xs font-bold text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-xl uppercase tracking-wider cursor-pointer"
                >
                  Regresar
                </button>
                <button
                  id="save-recipe-btn"
                  type="submit"
                  className="flex-1 py-2.5 text-xs font-bold bg-amber-400 hover:bg-amber-500 text-stone-950 rounded-xl uppercase tracking-wider font-extrabold cursor-pointer text-center"
                >
                  Registrar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
