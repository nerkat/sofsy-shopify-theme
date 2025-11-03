var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
const listeners = {
  "cart:updated": [],
  "cart:item-added": [],
  "cart:item-removed": []
};
function subscribe(event, callback) {
  if (!listeners[event]) {
    console.warn(`[Cart Core] Unknown event: ${event}`);
    return () => {
    };
  }
  listeners[event].push(callback);
  return () => {
    const index = listeners[event].indexOf(callback);
    if (index > -1) {
      listeners[event].splice(index, 1);
    }
  };
}
__name(subscribe, "subscribe");
function publish(event, data) {
  if (!listeners[event]) {
    console.warn(`[Cart Core] Unknown event: ${event}`);
    return;
  }
  listeners[event].forEach((callback) => {
    try {
      callback(data);
    } catch (err) {
      console.error("[Cart Core] Error in event listener:", err);
    }
  });
}
__name(publish, "publish");
async function getCart() {
  try {
    const response = await fetch("/cart.json");
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (err) {
    console.error("[Cart Core] Failed to fetch cart:", err);
    throw err;
  }
}
__name(getCart, "getCart");
function init() {
  console.log("[Cart Core] Initialized");
  if (typeof Shopify !== "undefined" && Shopify.onCartUpdate) {
    const original = Shopify.onCartUpdate;
    Shopify.onCartUpdate = function(...args) {
      publish("cart:updated", args[0]);
      if (original) {
        original.apply(this, args);
      }
    };
  }
  if (!window.cartCore) {
    window.cartCore = {
      subscribe,
      publish,
      getCart
    };
  }
}
__name(init, "init");
export {
  getCart,
  init,
  publish,
  subscribe
};
