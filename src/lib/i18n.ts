// Central message catalog. Spanish only for now; an `en.ts` sibling and a
// locale switch can be added later without touching templates.

export const messages = {
  brand: "bambooblooms",
  tagline: "Piezas bordadas a mano para los momentos que más importan.",

  nav: {
    shop: "Tienda",
    cart: "Carrito",
  },

  home: {
    heroTitle: "Tradición y diseño, hechos a mano.",
    heroBody:
      "Bordados, lazos y detalles para bodas, bautizos y nacimientos. Pedido online, pago en efectivo a la entrega.",
    cta: "Ver la tienda",
    featured: "Destacados",
  },

  shop: {
    title: "Tienda",
    empty: "Aún no hay productos. Vuelve pronto.",
    outOfStock: "Agotado",
    back: "← Volver a la tienda",
    addToCart: "Añadir al carrito",
    added: "Añadido.",
  },

  cart: {
    title: "Carrito",
    empty: "Tu carrito está vacío.",
    browse: "Explora la tienda",
    total: "Total",
    checkout: "Continuar al pago",
    each: "cada uno",
    remove: "Quitar",
  },

  checkout: {
    title: "Finalizar pedido",
    cashNotice:
      "El pago se realiza en efectivo a la entrega. Te contactaremos para confirmar tu pedido y acordar una fecha.",
    name: "Nombre completo",
    email: "Correo electrónico",
    phone: "Teléfono",
    address: "Dirección de envío",
    notes: "Notas (opcional)",
    summary: "Resumen del pedido",
    total: "Total",
    place: "Realizar pedido",
    placing: "Procesando…",
    error: "Algo salió mal.",
  },

  success: {
    title: "¡Gracias por tu pedido!",
    ref: "Referencia del pedido",
    body:
      "Hemos registrado tu pedido y te escribiremos en breve para confirmar los detalles y acordar el pago en efectivo a la entrega.",
    keepShopping: "Seguir comprando",
  },

  admin: {
    brand: "bambooblooms · admin",
    signOut: "Cerrar sesión",
    signIn: "Iniciar sesión",
    password: "Contraseña",
    invalidPassword: "Contraseña incorrecta.",

    products: "Productos",
    orders: "Pedidos",

    newProduct: "Nuevo producto",
    editProduct: "Editar producto",
    productName: "Nombre",
    productSlug: "Slug",
    productSlugHelp: "Solo letras minúsculas, números y guiones.",
    productDescription: "Descripción",
    productPrice: "Precio (EUR)",
    productStock: "Stock",
    productActive: "Activo (visible en la tienda)",
    productImage: "URL de la imagen",
    productImageHelp:
      "Pega cualquier URL pública (R2, Unsplash, etc.). La carga directa llegará más adelante.",
    create: "Crear producto",
    save: "Guardar cambios",
    deleteProduct: "Eliminar producto",
    confirmDelete: "¿Eliminar este producto? Esta acción no se puede deshacer.",
    noProducts: "Aún no hay productos. Crea el primero.",

    columnName: "Nombre",
    columnSlug: "Slug",
    columnPrice: "Precio",
    columnStock: "Stock",
    columnStatus: "Estado",
    statusActive: "Activo",
    statusHidden: "Oculto",
    edit: "Editar",

    noOrders: "Aún no hay pedidos.",
    columnDate: "Fecha",
    columnCustomer: "Cliente",
    columnTotal: "Total",
    columnPayment: "Pago",
    view: "Ver",

    backToProducts: "← Productos",
    backToOrders: "← Pedidos",
    items: "Artículos",
    customer: "Cliente",
    status: "Estado",
    payment: "Pago",
    update: "Actualizar",
    notesLabel: "Notas:",

    statuses: {
      pending: "pendiente",
      confirmed: "confirmado",
      delivered: "entregado",
      cancelled: "cancelado",
    } as Record<string, string>,
    paymentMethods: {
      cash: "efectivo",
      stripe: "tarjeta",
    } as Record<string, string>,
  },

  errors: {
    required: "Faltan campos obligatorios",
    invalidEmail: "Correo electrónico inválido",
    invalidItems: "Artículos inválidos",
    emptyCart: "Carrito vacío",
    productUnavailable: (name: string) => `${name} no está disponible`,
    notEnoughStock: (name: string) => `No hay suficiente stock de ${name}`,
  },
} as const;

export type Messages = typeof messages;
export const t = messages;
