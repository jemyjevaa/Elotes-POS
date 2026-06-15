import React, { useState, useMemo } from 'react';
import { 
  ShoppingBag, Trash2, Search, X, Plus, Minus, Check, 
  Flame, Sparkles, Filter, ChevronRight, DollarSign, RefreshCw 
} from 'lucide-react';
import { Product, CartItem, Category, CustomizationOptions, ChiliOption, ExtraTopping } from '../types';
import { CHILI_OPTIONS, EXTRA_TOPPINGS } from '../data';

interface POSSectionProps {
  products: Product[];
  onOrderAdded: (items: CartItem[], paymentMethod: 'cash' | 'card' | 'transfer', cashReceived: number, total: number, customerName: string) => void;
}

export default function POSSection({ products, onOrderAdded }: POSSectionProps) {
  // State
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'all'>('all');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  
  // Customization Modal State
  const [activeCustomProduct, setActiveCustomProduct] = useState<Product | null>(null);
  const [customMayo, setCustomMayo] = useState(true);
  const [customCream, setCustomCream] = useState(true);
  const [customButter, setCustomButter] = useState(true);
  const [customCheese, setCustomCheese] = useState<'cotija' | 'cheddar' | 'none'>('cotija');
  const [customChili, setCustomChili] = useState<string>('fuego');
  const [customExtras, setCustomExtras] = useState<string[]>(['limon', 'epazote']);
  const [customNotes, setCustomNotes] = useState('');

  // Checkout Modal State
  const [showCheckout, setShowCheckout] = useState(false);
  const [payMethod, setPayMethod] = useState<'cash' | 'card' | 'transfer'>('cash');
  const [cashAmount, setCashAmount] = useState<number>(0);
  
  // Quick payment amounts button
  const quickPayAmounts = [50, 100, 200, 500];

  // Filtered products list
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchSearch = product.name.toLowerCase().includes(search.toLowerCase()) || 
                          product.description.toLowerCase().includes(search.toLowerCase());
      const matchCategory = selectedCategory === 'all' || product.category === selectedCategory;
      return matchSearch && matchCategory && product.available;
    });
  }, [products, search, selectedCategory]);

  // Handle open customization
  const handleOpenCustomization = (product: Product) => {
    setActiveCustomProduct(product);
    // Reset selections to classic defaults
    setCustomMayo(true);
    setCustomCream(true);
    setCustomButter(true);
    setCustomCheese('cotija');
    setCustomChili('fuego');
    setCustomExtras(['limon', 'epazote']);
    setCustomNotes('');
  };

  // Extra price total
  const extraCost = useMemo(() => {
    return customExtras.reduce((acc, currentId) => {
      const option = EXTRA_TOPPINGS.find(t => t.id === currentId);
      return acc + (option ? option.price : 0);
    }, 0);
  }, [customExtras]);

  // Current customised product total price
  const customProductTotal = useMemo(() => {
    if (!activeCustomProduct) return 0;
    return activeCustomProduct.price + extraCost;
  }, [activeCustomProduct, extraCost]);

  // Confirm custom product and add it to cart
  const handleAddCustomizedToCart = () => {
    if (!activeCustomProduct) return;

    const customization: CustomizationOptions = {
      butter: customButter,
      mayonnaise: customMayo,
      cream: customCream,
      cheese: customCheese,
      chili: customChili,
      extras: [...customExtras],
      notes: customNotes.trim() || undefined
    };

    const finalPrice = activeCustomProduct.price + extraCost;
    
    // Create detailed cart item
    const newItem: CartItem = {
      id: `${activeCustomProduct.id}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      product: activeCustomProduct,
      quantity: 1,
      customizations: customization,
      finalPrice: finalPrice
    };

    setCart(prev => [...prev, newItem]);
    setActiveCustomProduct(null);
  };

  // Adding standard item (e.g. drinks which require no complex configuration)
  const handleAddSimpleProductToCart = (product: Product) => {
    const newItem: CartItem = {
      id: `${product.id}_${Date.now()}`,
      product: product,
      quantity: 1,
      finalPrice: product.price
    };
    setCart(prev => [...prev, newItem]);
  };

  // Adjust quantities
  const updateQuantity = (itemId: string, delta: number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.id === itemId) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : item;
        }
        return item;
      }).filter(item => item.quantity > 0);
    });
  };

  // Remove from cart
  const removeFromCart = (itemId: string) => {
    setCart(prev => prev.filter(item => item.id !== itemId));
  };

  // Total cart price calculation
  const cartSubtotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + (item.finalPrice * item.quantity), 0);
  }, [cart]);

  const cartTotal = cartSubtotal;

  // Change computation
  const changeDue = useMemo(() => {
    if (cashAmount <= 0) return 0;
    const diff = cashAmount - cartTotal;
    return diff > 0 ? diff : 0;
  }, [cashAmount, cartTotal]);

  // Suggest quick cash payments based on current order total
  const suggestedCashPayments = useMemo(() => {
    if (cartTotal <= 0) return [];
    // Always include exact value, and closest rounded values
    const exact = cartTotal;
    const suggestionsSet = new Set<number>();
    
    // Add next multiple of 50, 100 etc. or direct bills
    quickPayAmounts.forEach(v => {
      if (v >= cartTotal) {
        suggestionsSet.add(v);
      }
    });

    // Also suggest if total is 125, suggest 150 or 200
    const nextFifty = Math.ceil(cartTotal / 50) * 50;
    const nextHundred = Math.ceil(cartTotal / 100) * 100;
    
    if (nextFifty > cartTotal) suggestionsSet.add(nextFifty);
    if (nextHundred > cartTotal) suggestionsSet.add(nextHundred);
    
    // Always guarantee at least 3 values sorted
    suggestionsSet.add(exact);
    
    return Array.from(suggestionsSet).sort((a,b) => a - b).slice(0, 4);
  }, [cartTotal]);

  // Reset cart
  const clearCart = () => {
    setCart([]);
    setCustomerName('');
    setCashAmount(0);
  };

  // Finish checkout
  const handleCompleteOrder = () => {
    if (cart.length === 0) return;
    
    onOrderAdded(
      cart,
      payMethod,
      payMethod === 'cash' ? (cashAmount || cartTotal) : cartTotal,
      cartTotal,
      customerName.trim() || 'Público General'
    );

    // Clean states after finishing
    clearCart();
    setShowCheckout(false);
  };

  // Global Keyboard Shortcuts Hook
  React.useEffect(() => {
    const handleGlobalShortcuts = (e: KeyboardEvent) => {
      // Disallow triggering inputs if they are focusing search, unless it is F1-F12 or Esc
      switch (e.key) {
        case 'F1': {
          e.preventDefault();
          if (cart.length > 0) {
            setPayMethod('cash');
            setShowCheckout(true);
          }
          break;
        }
        case 'F2': {
          e.preventDefault();
          if (showCheckout && cart.length > 0) {
            const isCashInvalid = payMethod === 'cash' && cashAmount > 0 && cashAmount < cartTotal;
            if (!isCashInvalid) {
              handleCompleteOrder();
            }
          } else if (cart.length > 0) {
            setPayMethod('cash');
            setShowCheckout(true);
          }
          break;
        }
        case 'F3': {
          e.preventDefault();
          if (cart.length > 0) {
            setPayMethod('card');
            setShowCheckout(true);
          }
          break;
        }
        case 'F4': {
          e.preventDefault();
          if (cart.length > 0) {
            setPayMethod('transfer');
            setShowCheckout(true);
          }
          break;
        }
        case 'F7': {
          e.preventDefault();
          const pNameInput = document.getElementById('customer-input');
          if (pNameInput) {
            (pNameInput as HTMLInputElement).focus();
            (pNameInput as HTMLInputElement).select();
          }
          break;
        }
        case 'Escape': {
          if (activeCustomProduct) {
            e.preventDefault();
            setActiveCustomProduct(null);
          } else if (showCheckout) {
            e.preventDefault();
            setShowCheckout(false);
          }
          break;
        }
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleGlobalShortcuts);
    return () => {
      window.removeEventListener('keydown', handleGlobalShortcuts);
    };
  }, [cart, showCheckout, payMethod, cashAmount, cartTotal, activeCustomProduct, customerName]);

  // Toggle extras
  const handleToggleExtra = (extraId: string) => {
    setCustomExtras(prev => {
      if (prev.includes(extraId)) {
        return prev.filter(id => id !== extraId);
      } else {
        return [...prev, extraId];
      }
    });
  };

  // Helpers to get text from ID values
  const getChiliName = (chiliId: string) => {
    const chili = CHILI_OPTIONS.find(c => c.id === chiliId);
    return chili ? chili.name : chiliId;
  };

  const getCheeseName = (cheeseId: 'cotija' | 'cheddar' | 'none') => {
    switch (cheeseId) {
      case 'cotija': return 'Cotija Añejo';
      case 'cheddar': return 'Cheddar Derretido';
      default: return 'Sin Queso';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="pos-main">
      {/* LEFT PANEL: Menu & Catalog (Col-8) */}
      <div className="lg:col-span-8 flex flex-col bg-white rounded-[24px] border border-stone-200/60 shadow-xs p-6 overflow-hidden" id="pos-catalog-panel">
        
        {/* search and categories wrapper */}
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-stone-900" id="title-pozo">
                 Punto de Venta
              </h2>
              <p className="text-xs text-stone-500 font-mono mt-0.5">Elaboración artesanal al instante</p>
            </div>

            {/* Search Input */}
            <div className="relative flex-1 max-w-md w-full" id="search-input-wrapper">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                <Search className="h-4.5 w-4.5" />
              </span>
              <input
                id="search-input"
                type="text"
                placeholder="Buscar elotes, esquites, vasitos..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-400 focus:bg-white transition-all text-stone-800"
              />
              {search && (
                <button 
                  onClick={() => setSearch('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-stone-400 hover:text-stone-700"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Categories Horizontal Selector */}
          <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-hide select-none" id="category-selector">
            {[
              { id: 'all', name: 'Todos' },
              { id: 'elotes', name: 'Elotes' },
              { id: 'esquites', name: 'Esquites' },
              { id: 'especialidades', name: 'Frituras' },
              { id: 'bebidas', name: 'Refrescos' }
            ].map((cat) => (
              <button
                id={`cat-btn-${cat.id}`}
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id as Category | 'all')}
                className={`flex items-center gap-1.5 px-4.5 py-2.5 rounded-2xl text-xs font-medium cursor-pointer tracking-wide transition-all duration-250 shrink-0 ${
                  selectedCategory === cat.id
                    ? 'bg-amber-400 text-stone-950 shadow-sm font-semibold'
                    : 'bg-stone-50 text-stone-600 border border-stone-200/60 hover:bg-stone-100 hover:text-stone-950'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Product Cards Grid with custom scrolling area */}
        <div className="flex-1 overflow-y-auto mt-5 pr-1" id="products-list-scrollable">
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center" id="empty-search">
              <div className="h-14 w-14 rounded-full bg-stone-50 flex items-center justify-center text-stone-400 border border-stone-100 mb-3">
                <UtensilsIcon className="h-6 w-6" />
              </div>
              <p className="text-stone-600 font-medium font-sans">No hay productos que coincidan</p>
              <p className="text-xs text-stone-400 mt-1 max-w-xs">Intenta escribir otros condimentos o borra el filtro de búsqueda.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" id="products-grid">
              {filteredProducts.map((product) => (
                <div
                  id={`product-card-${product.id}`}
                  key={product.id}
                  onClick={() => product.hasCustomizations ? handleOpenCustomization(product) : handleAddSimpleProductToCart(product)}
                  className="flex flex-col bg-white border border-stone-200/50 rounded-2xl p-5 cursor-pointer hover:shadow-xs transition-all duration-200 select-none overflow-hidden relative hover:bg-[#fefce8] hover:border-[#fde68a] group"
                >
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <span className="text-[11px] font-mono font-semibold tracking-wider text-stone-400 uppercase">
                      {product.category === 'especialidades' ? 'Popular' : product.category === 'elotes' ? 'La Mazorca' : product.category === 'esquites' ? 'En Vaso' : 'Bebida'}
                    </span>
                    <span className="text-[17px] font-black text-[#1c1917] group-hover:text-amber-600 transition-colors font-mono">
                      ${product.price}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-[#1c1917] text-[17px] tracking-tight group-hover:text-amber-900 leading-tight mb-1">
                    {product.name}
                  </h3>
                  
                  <p className="text-xs text-stone-500 line-clamp-2 mb-4 flex-grow leading-relaxed">
                    {product.description}
                  </p>

                  <div className="flex items-center justify-between pt-3 border-t border-stone-100 mt-auto">
                    {product.hasCustomizations ? (
                      <span className="bento-pill bg-[#FDE68A] text-[#78350F] text-[9px] px-2 py-0.5 flex items-center gap-1">
                        <Sparkles className="h-2.5 w-2.5" /> Lleva Toppings
                      </span>
                    ) : (
                      <span className="bento-pill bg-stone-100 text-stone-500 text-[9px] px-2 py-0.5">
                        Directo al vaso
                      </span>
                    )}

                    <span className="text-xs font-bold text-[#1c1917] group-hover:text-amber-800 flex items-center transition-all">
                      Añadir <Plus className="h-3.5 w-3.5 ml-1" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT PANEL: Shopping Cart / Receipt Sidebar (Col-4) */}
      <div className="lg:col-span-4 flex flex-col bg-white rounded-[24px] border border-stone-200/60 shadow-xs p-6 overflow-hidden" id="pos-cart-panel">
        <div className="flex items-center justify-between border-b border-stone-100 pb-4" id="cart-header">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900 text-sm">Comanda Actual</h3>
              <p className="text-[10px] text-stone-400 font-mono">{cart.length} productos agregados</p>
            </div>
          </div>
          {cart.length > 0 && (
            <button
              id="clear-cart-btn"
              onClick={clearCart}
              title="Vaciar orden"
              className="text-xs text-stone-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition-all"
            >
              <Trash2 className="h-4.5 w-4.5" />
            </button>
          )}
        </div>

        {/* Customer Input */}
        <div className="mt-4" id="customer-name-wrapper">
          <label htmlFor="customer-input" className="block text-[10px] font-mono font-medium text-stone-400 uppercase tracking-wider mb-1">
            Nombre del Cliente (Opcional)
          </label>
          <input
            id="customer-input"
            type="text"
            placeholder="Ej. Martha G., Don Pedro..."
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="w-full text-xs bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400 text-stone-800 transition-all font-sans"
          />
        </div>

        {/* Cart Item List scrolling */}
        <div className="flex-1 overflow-y-auto mt-4 pr-0.5 space-y-3" id="cart-items-list-scrollable">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12" id="cart-empty-state">
              <div className="p-4 bg-stone-50 border border-stone-100 rounded-full text-stone-300 mb-3 animate-pulse">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <p className="text-stone-500 text-sm font-medium">La comanda está vacía</p>
              <p className="text-xs text-stone-400 mt-1 max-w-[180px] leading-relaxed">
                Haz clic en cualquier producto del menú para comenzar el pedido.
              </p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                id={`cart-item-${item.id}`}
                key={item.id}
                className="bg-stone-50/50 border border-stone-100 rounded-2xl p-3 space-y-2 group hover:border-amber-200 transition-colors"
              >
                {/* Product details */}
                <div className="flex justify-between items-start gap-2">
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-bold text-stone-800 leading-tight">
                      {item.product.name}
                    </h4>
                    {/* Render elote custom options */}
                    {item.customizations && (
                      <div className="text-[10px] text-stone-500 space-y-0.5 mt-1 border-l-2 border-amber-300 pl-2">
                        <div className="flex flex-wrap gap-x-1 gap-y-0.5">
                          {item.customizations.mayonnaise && <span className="bg-stone-100 px-1 py-0.2 rounded text-stone-600">Mayo</span>}
                          {item.customizations.butter && <span className="bg-stone-100 px-1 py-0.2 rounded text-stone-600">Manteq</span>}
                          {item.customizations.cheese !== 'none' && (
                            <span className="bg-stone-100 px-1 py-0.2 rounded text-stone-600">
                              Q:{item.customizations.cheese === 'cotija' ? 'Cotija' : 'Cheddar'}
                            </span>
                          )}
                          <span className="bg-orange-50 text-orange-700 px-1 py-0.2 rounded font-medium">
                            {getChiliName(item.customizations.chili)}
                          </span>
                        </div>
                        {item.customizations.extras.length > 0 && (
                          <div className="text-[9px] text-stone-400">
                            + {item.customizations.extras.map(eId => EXTRA_TOPPINGS.find(ext => ext.id === eId)?.name).filter(Boolean).join(', ')}
                          </div>
                        )}
                        {item.customizations.notes && (
                          <div className="text-[9px] italic text-amber-700 mt-0.5 font-mono">
                            Nota: &quot;{item.customizations.notes}&quot;
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <span className="text-xs font-bold text-stone-900 shrink-0 font-mono">
                    ${item.finalPrice * item.quantity}
                  </span>
                </div>

                {/* Adjustments Row */}
                <div className="flex justify-between items-center pt-2 border-t border-stone-100">
                  <div className="flex items-center gap-1.5">
                    <button
                      id={`dec-qty-${item.id}`}
                      onClick={() => updateQuantity(item.id, -1)}
                      className="h-6 w-6 rounded-lg bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-700 hover:bg-stone-200 transition-colors"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="text-xs font-bold text-stone-900 w-5 text-center font-mono">{item.quantity}</span>
                    <button
                      id={`inc-qty-${item.id}`}
                      onClick={() => updateQuantity(item.id, 1)}
                      className="h-6 w-6 rounded-lg bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-700 hover:bg-stone-200 transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    id={`remove-item-${item.id}`}
                    onClick={() => removeFromCart(item.id)}
                    className="text-[10px] text-stone-400 hover:text-red-600 font-medium hover:underline transition-colors flex items-center"
                  >
                    Quitar
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pricing totals block */}
        <div className="border-t border-stone-100 pt-4 space-y-3 mt-auto" id="cart-footer">
          <div className="flex justify-between items-center text-xs text-stone-500">
            <span>Subtotal</span>
            <span className="font-mono">${cartSubtotal} MXN</span>
          </div>
          <div className="flex justify-between items-center pb-2">
            <span className="text-sm font-bold text-stone-800">Total a Pagar</span>
            <span className="text-xl font-black text-stone-950 font-mono">
              ${cartTotal < 0 ? 0 : cartTotal} <span className="text-xs font-bold">MXN</span>
            </span>
          </div>

          {/* Guías rápidas de teclado en comanda */}
          {cart.length > 0 && (
            <div className="bg-stone-50 border border-stone-200/50 rounded-xl p-2.5 flex flex-wrap gap-2.5 justify-center items-center text-[10px] text-stone-500 font-sans shadow-2xs select-none">
              <span className="flex items-center gap-1 font-medium">
                <kbd className="px-1.5 py-0.5 bg-white border border-stone-200 rounded font-mono font-bold text-stone-700 shadow-3xs text-[8px]">F1</kbd>
                <span>Cobro</span>
              </span>
              <span className="flex items-center gap-1 font-medium">
                <kbd className="px-1.5 py-0.5 bg-white border border-stone-200 rounded font-mono font-bold text-stone-700 shadow-3xs text-[8px]">F2</kbd>
                <span>Cerrar Venta</span>
              </span>
              <span className="flex items-center gap-1 font-medium">
                <kbd className="px-1.5 py-0.5 bg-white border border-stone-200 rounded font-mono font-bold text-stone-700 shadow-3xs text-[8px]">F7</kbd>
                <span>Nombre</span>
              </span>
              <span className="flex items-center gap-1 font-medium">
                <kbd className="px-1.5 py-0.5 bg-white border border-stone-200 rounded font-mono font-bold text-stone-700 shadow-3xs text-[8px]">Esc</kbd>
                <span>Salir</span>
              </span>
            </div>
          )}

          <button
            id="checkout-btn"
            disabled={cart.length === 0}
            onClick={() => {
              setCashAmount(0); // Reset cash input
              setPayMethod('cash');
              setShowCheckout(true);
            }}
            className={`w-full py-4 px-5 rounded-[16px] text-xs font-bold tracking-wider uppercase transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
              cart.length === 0
                ? 'bg-stone-100 text-stone-400 border border-stone-200 cursor-not-allowed'
                : 'bg-[#1c1917] hover:bg-stone-800 text-white font-extrabold shadow-sm'
            }`}
          >
            Proceder al Pago <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* CUSTOMIZATION DRAWER/MODAL FOR THE CURRENT PRODUCT */}
        {activeCustomProduct && (
          <div className="fixed inset-0 bg-stone-950/45 backdrop-blur-xs flex items-center justify-center z-50 p-4 transition-all" id="custom-modal-overlay">
            <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh] overflow-hidden" id="custom-modal-dialog">
              {/* Header */}
              <div className="p-5 border-b border-stone-100 flex items-center justify-between bg-amber-50/20">
                <div>
                  <span className="text-[10px] font-mono font-medium text-amber-700 bg-amber-100/50 px-2.5 py-1 rounded-full uppercase tracking-wider">
                    Preparando Elote/Esquite
                  </span>
                  <h3 className="font-black text-stone-900 text-base mt-2">{activeCustomProduct.name}</h3>
                </div>
                <button
                  id="close-custom-btn"
                  onClick={() => setActiveCustomProduct(null)}
                  className="p-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-500 transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Options scrolling part */}
              <div className="flex-1 overflow-y-auto p-5 md:p-6 space-y-5 text-stone-800" id="custom-modal-options">
                
                {/* Standard Bases (Mayo, Butter, Cream) */}
                <div className="space-y-2">
                  <h4 className="text-xs font-mono font-semibold text-stone-400 uppercase tracking-wider mb-2">Bases Tradicionales</h4>
                  <div className="grid grid-cols-3 gap-2.5">
                    <label className={`flex flex-col items-center p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                      customMayo ? 'border-amber-400 bg-amber-50/30' : 'border-stone-200 hover:bg-stone-50'
                    }`}>
                      <input type="checkbox" checked={customMayo} onChange={(e) => setCustomMayo(e.target.checked)} className="sr-only" />
                      <span className="text-xs font-semibold text-stone-800">Mayonesa</span>
                      <span className="text-[9px] text-stone-400 mt-0.5">{customMayo ? 'Sí, untada' : 'No'}</span>
                    </label>

                    <label className={`flex flex-col items-center p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                      customButter ? 'border-amber-400 bg-amber-50/30' : 'border-stone-200 hover:bg-stone-50'
                    }`}>
                      <input type="checkbox" checked={customButter} onChange={(e) => setCustomButter(e.target.checked)} className="sr-only" />
                      <span className="text-xs font-semibold text-stone-800">Mantequilla</span>
                      <span className="text-[9px] text-stone-400 mt-0.5">{customButter ? 'Sí' : 'No'}</span>
                    </label>

                    <label className={`flex flex-col items-center p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                      customCream ? 'border-amber-400 bg-amber-50/30' : 'border-stone-200 hover:bg-stone-50'
                    }`}>
                      <input type="checkbox" checked={customCream} onChange={(e) => setCustomCream(e.target.checked)} className="sr-only" />
                      <span className="text-xs font-semibold text-stone-800">Crema</span>
                      <span className="text-[9px] text-stone-400 mt-0.5">{customCream ? 'Sí' : 'No'}</span>
                    </label>
                  </div>
                </div>

                {/* Cheese options */}
                <div className="space-y-2">
                  <h4 className="text-xs font-mono font-semibold text-stone-400 uppercase tracking-wider mb-2">Selección del Queso</h4>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'cotija', name: 'Cotija Añejo' },
                      { id: 'cheddar', name: 'Melt Cheddar' },
                      { id: 'none', name: 'Sin Queso' }
                    ].map((cheese) => (
                      <button
                        id={`choose-cheese-${cheese.id}`}
                        key={cheese.id}
                        type="button"
                        onClick={() => setCustomCheese(cheese.id as 'cotija' | 'cheddar' | 'none')}
                        className={`py-2 px-3 rounded-xl border text-xs font-medium flex items-center justify-center transition-all cursor-pointer ${
                          customCheese === cheese.id
                            ? 'border-amber-400 bg-amber-400/10 text-amber-900 font-bold'
                            : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                        }`}
                      >
                        {cheese.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Chili Levels */}
                <div className="space-y-2">
                  <h4 className="text-xs font-mono font-semibold text-stone-400 uppercase tracking-wider flex items-center justify-between mb-2">
                    <span>Nivel de Chile Rociado</span>
                    <Flame className="h-3.5 w-3.5 text-orange-600" />
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" id="chili-options-grid">
                    {CHILI_OPTIONS.map((chili) => (
                      <button
                        id={`choose-chili-${chili.id}`}
                        key={chili.id}
                        type="button"
                        onClick={() => setCustomChili(chili.id)}
                        className={`w-full py-2.5 px-3 rounded-xl border text-left text-xs font-medium cursor-pointer flex items-center justify-between transition-all ${
                          customChili === chili.id
                            ? 'border-orange-500 bg-orange-50/20 font-bold text-stone-900 ring-1 ring-orange-500'
                            : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${chili.id === 'sin' ? 'bg-stone-400' : 'bg-red-500'}`} />
                          {chili.name}
                        </span>
                        {customChili === chili.id && <Check className="h-4 w-4 text-orange-600" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Extra Toppings (Adds surcharge!) */}
                <div className="space-y-2">
                  <h4 className="text-xs font-mono font-semibold text-stone-400 uppercase tracking-wider mb-2">Ingredientes Extras / Complementos</h4>
                  <div className="grid grid-cols-2 gap-2" id="extras-grid">
                    {EXTRA_TOPPINGS.map((topping) => {
                      const isSelected = customExtras.includes(topping.id);
                      return (
                        <button
                          id={`toggle-extra-${topping.id}`}
                          key={topping.id}
                          type="button"
                          onClick={() => handleToggleExtra(topping.id)}
                          className={`py-3 px-3.5 rounded-xl border text-left text-xs font-medium cursor-pointer flex items-center justify-between transition-all ${
                            isSelected
                              ? 'border-amber-400 bg-amber-400/5 text-stone-900 font-bold'
                              : 'border-stone-150 text-stone-600 bg-stone-50/50 hover:bg-stone-50'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span className={`w-4 h-4 rounded flex items-center justify-center border text-[9px] ${
                              isSelected ? 'bg-amber-400 border-amber-400 text-stone-900' : 'border-stone-300 bg-white'
                            }`}>
                              {isSelected && '✓'}
                            </span>
                            {topping.name}
                          </span>
                          <span className={`font-mono text-[10px] ${isSelected ? 'text-amber-700' : 'text-stone-400'}`}>
                            {topping.price === 0 ? 'Gratis' : `+$${topping.price}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Preparation Note */}
                <div className="space-y-1">
                  <label htmlFor="modal-note-input" className="block text-xs font-mono font-semibold text-stone-400 uppercase tracking-wider">
                    Instrucciones Especiales para Preparación
                  </label>
                  <textarea
                    id="modal-note-input"
                    rows={2}
                    placeholder="Ej. Servido con doble de limón, sin sal de ajo, bien caliente..."
                    value={customNotes}
                    onChange={(e) => setCustomNotes(e.target.value)}
                    className="w-full text-xs bg-stone-50 border border-stone-200 rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-amber-400 text-stone-800 focus:bg-white resize-none"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-5 border-t border-stone-100 bg-stone-50/60 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-stone-400 block font-mono">Total de la porción</span>
                  <p className="text-lg font-black text-stone-900 font-mono">${customProductTotal} MXN</p>
                </div>
                <button
                  id="add-custom-item-to-cart"
                  onClick={handleAddCustomizedToCart}
                  className="bg-amber-400 hover:bg-amber-500 text-stone-950 font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-2xl transition-all cursor-pointer shadow-sm hover:shadow-md"
                >
                  Agregar a Comanda
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CHECKOUT POPUP MODAL */}
        {showCheckout && (
          <div className="fixed inset-0 bg-stone-950/45 backdrop-blur-xs flex items-center justify-center z-50 p-4 transition-all" id="checkout-modal-overlay">
            <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden text-stone-800" id="checkout-modal-dialog">
              <div className="p-5 border-b border-stone-100 flex items-center justify-between">
                <h3 className="font-bold text-stone-900 text-sm">Resumen de Venta y Pago</h3>
                <button
                  id="close-checkout-btn"
                  onClick={() => setShowCheckout(false)}
                  className="p-1 px-2.5 hover:bg-stone-150 rounded-lg text-stone-400 hover:text-stone-700 text-sm font-medium cursor-pointer"
                >
                  Cerrar
                </button>
              </div>

              <div className="p-5 md:p-6 space-y-5">
                {/* Total box */}
                <div className="bg-amber-50/40 border border-amber-100 rounded-2xl p-4 text-center">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-amber-800">Total Neto</span>
                  <p className="text-3xl font-black text-stone-950 font-mono tracking-tight mt-1">
                    ${cartTotal} <span className="text-xs uppercase font-bold text-stone-500">MXN</span>
                  </p>
                  {customerName && (
                    <p className="text-xs text-stone-500 mt-2">
                       Cliente: <span className="font-bold text-stone-800">{customerName}</span>
                    </p>
                  )}
                </div>

                {/* Method selector */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono font-medium text-stone-400 uppercase tracking-wide">Método Recibido</span>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'cash', label: 'Efectivo', hint: 'F1' },
                      { id: 'card', label: 'Tarjeta', hint: 'F3' },
                      { id: 'transfer', label: 'Transf.', hint: 'F4' }
                    ].map(meth => (
                      <button
                        id={`pay-method-${meth.id}`}
                        key={meth.id}
                        onClick={() => {
                          setPayMethod(meth.id as any);
                          if (meth.id !== 'cash') {
                            setCashAmount(0);
                          }
                        }}
                        className={`py-3.5 px-1 rounded-2xl border text-xs font-bold flex flex-col justify-center items-center gap-1 cursor-pointer transition-all ${
                          payMethod === meth.id
                            ? 'border-amber-400 bg-amber-400/5 text-stone-900 ring-2 ring-amber-400/50'
                            : 'border-stone-200 text-stone-500 hover:bg-stone-50 hover:text-stone-700'
                        }`}
                      >
                        <span>{meth.label}</span>
                        <kbd className="px-1.5 py-0.2 bg-stone-100 border border-stone-200/60 rounded text-[8px] font-mono font-extrabold text-stone-400 select-none shadow-3xs uppercase">
                          {meth.hint}
                        </kbd>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Cash change dynamic helper */}
                {payMethod === 'cash' && (
                  <div className="space-y-3 p-3.5 bg-stone-50 rounded-2xl border border-stone-100" id="cash-helper-section">
                    <div className="flex justify-between items-center">
                      <label htmlFor="cash-amount-input" className="text-[10px] font-mono font-medium text-stone-500 uppercase">Monto Recibido</label>
                      <span className="text-[10px] font-mono text-amber-800 font-semibold">Calculadora de Cambio</span>
                    </div>

                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-stone-400 font-mono text-sm">$</span>
                      <input
                        id="cash-amount-input"
                        type="number"
                        placeholder="Monto de cobro"
                        value={cashAmount || ''}
                        onChange={(e) => setCashAmount(parseFloat(e.target.value) || 0)}
                        className="w-full pl-7 pr-3 py-2 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-amber-400 text-stone-800 font-mono font-bold"
                      />
                    </div>

                    {/* Fast payment suggestions */}
                    <div className="flex flex-wrap gap-1.5 pt-1.5" id="suggested-cash-values">
                      {suggestedCashPayments.map((amt) => (
                        <button
                          id={`pay-amt-${amt}`}
                          key={amt}
                          onClick={() => setCashAmount(amt)}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-mono font-medium cursor-pointer transition-all ${
                            cashAmount === amt
                              ? 'bg-stone-900 text-white border-stone-900'
                              : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-100'
                          }`}
                        >
                          ${amt}
                        </button>
                      ))}
                    </div>

                    {/* Change calculator display */}
                    <div className="flex justify-between items-center border-t border-stone-200/50 pt-2.5 mt-1">
                      <span className="text-xs text-stone-500">Cambio a entregar:</span>
                      <span className={`text-sm font-black font-mono ${changeDue > 0 ? 'text-emerald-600' : 'text-stone-400'}`}>
                        ${changeDue} MXN
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Action buttons */}
              <div className="p-5 border-t border-stone-100 bg-stone-50/70 flex gap-3">
                <button
                  id="cancel-payment-btn"
                  onClick={() => setShowCheckout(false)}
                  className="flex-1 py-3 text-xs font-bold text-stone-600 hover:text-stone-900 bg-white border border-stone-200 rounded-xl hover:bg-stone-100 uppercase tracking-wider cursor-pointer"
                >
                  Regresar
                </button>
                <button
                  id="confirm-checkout-btn"
                  onClick={handleCompleteOrder}
                  disabled={payMethod === 'cash' && cashAmount > 0 && cashAmount < cartTotal}
                  className={`flex-1 py-3 text-xs font-bold rounded-xl uppercase tracking-wide text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                    payMethod === 'cash' && cashAmount > 0 && cashAmount < cartTotal
                      ? 'bg-stone-200 text-stone-400 cursor-not-allowed border border-stone-300'
                      : 'bg-amber-400 hover:bg-amber-500 text-stone-950 font-black shadow-sm'
                  }`}
                >
                  <span className="font-extrabold text-xs">Cobrar Venta</span>
                  <span className="text-[8px] lowercase opacity-80 normal-case flex items-center gap-0.5 justify-center tracking-normal">
                    o presiona <kbd className="bg-white/40 px-1 py-0.2 rounded text-stone-950 font-bold border border-white/30 shadow-3xs">F2</kbd> para cerrar
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Minimal fallback inline icon
function UtensilsIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 2v20" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  );
}
