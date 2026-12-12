/* =====================================================================
   BANCO DE PREGUNTAS DEL RETO EXPRÉS
   ---------------------------------------------------------------------
   Formato: [pregunta, respuesta correcta, incorrecta, incorrecta]
   (las opciones se barajan al mostrarse).
   Bancos: general (comercio para todos), basica (FPB Servicios
   Comerciales), medio (GM Actividades Comerciales) y superior (mezcla de
   Gestión de Ventas y Espacios Comerciales, Transporte y Logística,
   Comercio Internacional y Marketing y Publicidad).
   Qué banco usa cada nivel:  básica = general + basica
                              medio  = general + medio
                              superior = medio + superior
   Cada día lectivo usa 6 preguntas (3 del 1.er intento y 3 de la
   revancha), las mismas para todo el nivel. Al acabar el banco vuelve a
   empezar con otro orden. Se pueden añadir preguntas sin tocar nada más.
   ===================================================================== */
window.PREGUNTAS = window.PREGUNTAS || {};
window.PREGUNTAS.general = [
  // ---------- almacén y logística ----------
  ["¿Qué significa FIFO en un almacén?", "Lo primero que entra, sale primero", "Lo último que entra, sale primero", "Lo más caro sale antes"],
  ["¿Qué es el picking?", "Preparar pedidos cogiendo productos", "Hacer inventario", "Montar el escaparate"],
  ["¿Para qué sirve el stock de seguridad?", "Para no quedarte sin producto", "Para guardar lo que no se vende", "Para las devoluciones"],
  ["¿Qué es un inventario?", "Contar lo que hay en el almacén", "Una lista de clientes", "Un tipo de factura"],
  ["Un palé es…", "Una plataforma para mover mercancía", "Un tipo de estantería", "Un camión pequeño"],
  ["¿Qué es la rotura de stock?", "Quedarse sin producto para vender", "Que se rompa una caja", "Tener demasiado producto"],
  ["¿Qué hace una transpaleta?", "Mover palés", "Imprimir etiquetas", "Contar billetes"],
  ["¿Qué es un albarán?", "El documento que acompaña a la mercancía", "Un tipo de descuento", "Una caja de cartón"],
  ["¿Qué es la logística inversa?", "Gestionar devoluciones y retornos", "Enviar pedidos al revés", "Comprar al proveedor"],
  ["Si un producto caduca, conviene usar…", "FIFO", "LIFO", "El que esté más cerca"],
  ["¿Qué es el stock máximo?", "Lo máximo que conviene tener guardado", "Lo que cabe en un camión", "El precio más alto"],
  ["¿Qué es el plazo de entrega?", "El tiempo hasta que llega el pedido", "La fecha de caducidad", "El horario de la tienda"],
  ["Un código de barras sirve para…", "Identificar el producto", "Decorar el envase", "Calcular el IVA"],
  ["¿Qué es el packing?", "Embalar el pedido para enviarlo", "Elegir el proveedor", "Colocar el lineal"],
  ["La zona de recepción del almacén es donde…", "Llega la mercancía", "Se cobra", "Se hacen las rebajas"],
  ["¿Qué es un proveedor?", "Quien vende o suministra a la tienda", "Quien compra en la tienda", "Quien reparte publicidad"],
  ["¿Qué es el pedido mínimo?", "La cantidad mínima que te vende el proveedor", "El pedido más barato", "Un pedido sin IVA"],
  ["El último eslabón del reparto hasta el cliente se llama…", "Última milla", "Primera línea", "Logística de entrada"],
  ["¿Qué mide la rotación de stock?", "Lo rápido que se vende la mercancía", "Las vueltas que da el palé", "Los empleados del almacén"],
  ["¿Qué es un muelle de carga?", "La zona donde cargan y descargan camiones", "Una estantería alta", "Un tipo de carretilla"],

  // ---------- punto de venta y merchandising ----------
  ["En el súper, ¿por qué lo caro está a la altura de los ojos?", "Porque es donde más se mira", "Porque pesa menos", "Por orden alfabético"],
  ["¿Qué es un lineal?", "Las estanterías donde se expone el producto", "Una fila de clientes", "Un tipo de etiqueta"],
  ["¿Dónde suele estar la leche en un súper?", "Al fondo, para que recorras la tienda", "Junto a la caja", "En la entrada"],
  ["¿Qué es un producto de compra por impulso?", "Uno que compras sin haberlo pensado", "Uno que planeas comprar", "Uno muy caro"],
  ["¿Para qué sirven los chicles junto a la caja?", "Para la compra por impulso", "Porque no caben en otro sitio", "Para que no caduquen"],
  ["¿Qué es el merchandising?", "Técnicas para vender más en el punto de venta", "Un tipo de transporte", "La contabilidad de la tienda"],
  ["Una cabecera de góndola es…", "El extremo de la estantería, muy visible", "El techo de la tienda", "La puerta del almacén"],
  ["¿Qué es una zona caliente en una tienda?", "Una zona por la que pasa mucha gente", "La zona de la calefacción", "La zona de congelados"],
  ["¿Qué es una zona fría?", "Una zona por la que pasa poca gente", "La de los congelados", "La entrada"],
  ["La música en una tienda sirve para…", "Crear ambiente e influir en la compra", "Tapar el ruido de la calle", "Nada, es decoración"],
  ["¿Qué es el escaparate?", "La primera impresión de la tienda", "El almacén", "La caja"],
  ["¿Por qué muchas tiendas huelen siempre igual?", "Marketing olfativo: recuerdas la marca", "Por limpieza", "Por casualidad"],
  ["¿Qué es el facing?", "Las caras de producto visibles en el lineal", "La sonrisa del vendedor", "La fachada de la tienda"],
  ["Un expositor junto a la caja busca…", "Ventas por impulso de última hora", "Que esperes menos", "Guardar el producto"],
  ["¿Qué es la circulación en una tienda?", "El recorrido que hacen los clientes", "El tráfico de la calle", "El dinero que entra"],
  ["Los carros grandes en el súper hacen que…", "Compres más", "Vayas más rápido", "Gastes menos"],
  ["¿Qué es la señalética?", "Carteles que orientan al cliente", "La firma del ticket", "El logo de la marca"],
  ["El nivel del suelo en un lineal suele tener…", "Productos pesados o de gran volumen", "Los más caros", "Los de oferta flash"],
  ["¿Para qué sirve un probador bonito?", "Para que el cliente se vea bien y compre", "Para guardar ropa", "Para descansar"],
  ["Una isla en el pasillo del súper sirve para…", "Destacar promociones", "Separar pasillos", "Guardar cajas vacías"],

  // ---------- precios, descuentos y cuentas ----------
  ["¿Qué es el PVP?", "El precio que pagas en caja", "Lo que paga la tienda al proveedor", "Un tipo de descuento"],
  ["Costaba 50 € y ahora 40 €. ¿Qué descuento es?", "20 %", "10 %", "25 %"],
  ["Un 3x2 significa…", "Te llevas 3 y pagas 2", "Pagas 3 y te llevas 2", "3 € el par"],
  ["El IVA general en España es del…", "21 %", "10 %", "16 %"],
  ["Un 2.ª unidad al 50 % equivale a un descuento total de…", "25 %", "50 %", "100 %"],
  ["¿Por qué tantos precios acaban en ,99?", "Parecen más baratos", "Por ley", "Para dar cambio"],
  ["Precio de compra 10 €, de venta 15 €. ¿Cuánto ganas?", "5 €", "15 €", "25 €"],
  ["¿Qué es el margen?", "La diferencia entre lo que vendes y lo que te cuesta", "El borde de la estantería", "El IVA"],
  ["Un 20 % de 80 € es…", "16 €", "20 €", "8 €"],
  ["¿Qué es el precio por kilo en la etiqueta?", "Sirve para comparar precios de verdad", "El peso del envase", "El precio sin IVA"],
  ["El IVA reducido (10 %) se aplica, por ejemplo, a…", "Muchos alimentos y la hostelería", "La ropa", "Los móviles"],
  ["En las rebajas, la etiqueta debe mostrar…", "El precio anterior y el rebajado", "Solo el nuevo precio", "Solo el porcentaje"],
  ["Comprar 2 por 3 € o 1 por 1,60 €. ¿Qué sale más barato por unidad?", "2 por 3 €", "1 por 1,60 €", "Es igual"],
  ["Un ticket es…", "El justificante de tu compra", "Una entrada de cine siempre", "Un cupón de descuento"],
  ["¿Qué es una factura simplificada?", "El ticket de caja", "Una factura sin IVA", "Un presupuesto"],
  ["Si devuelves algo, ¿qué te suelen pedir?", "El ticket", "El DNI de tu madre", "La bolsa"],
  ["Pagas 20 € por algo de 13,50 €. ¿Cuánto te devuelven?", "6,50 €", "7,50 €", "6 €"],
  ["¿Qué es un cupón descuento?", "Un vale que rebaja el precio", "Una tarjeta de crédito", "Un ticket regalo"],
  ["El Black Friday se celebra en…", "Noviembre", "Enero", "Septiembre"],
  ["Las rebajas de invierno empiezan normalmente…", "Tras Reyes, en enero", "En diciembre", "En marzo"],

  // ---------- clientes, venta y atención ----------
  ["Lo primero al atender a un cliente es…", "Saludar y sonreír", "Enseñarle lo más caro", "Esperar a que hable"],
  ["¿Qué es la escucha activa?", "Escuchar de verdad y mostrar interés", "Hablar mucho", "Escuchar música en el trabajo"],
  ["Un cliente se queja. ¿Qué haces primero?", "Escucharle sin interrumpir", "Darle la razón en todo", "Llamar al jefe"],
  ["¿Qué es la fidelización?", "Conseguir que el cliente vuelva", "Hacer una factura", "Subir los precios"],
  ["Una tarjeta de puntos sirve para…", "Fidelizar al cliente", "Pagar a plazos", "Identificar al dependiente"],
  ["¿Qué es la venta cruzada?", "Ofrecer un producto complementario", "Vender a otra tienda", "Vender por internet"],
  ["Ofrecer funda al que compra un móvil es…", "Venta cruzada", "Venta inversa", "Una devolución"],
  ["¿Qué es el upselling?", "Ofrecer una versión mejor del producto", "Subir el producto a la estantería", "Vender barato"],
  ["La hoja de reclamaciones…", "La tienda debe tenerla a disposición", "Es opcional", "Solo existe en bancos"],
  ["¿Qué es el target de una marca?", "El público al que se dirige", "Su logo", "Su precio"],
  ["El lenguaje no verbal es…", "Gestos, mirada y postura", "Hablar en otro idioma", "Escribir mensajes"],
  ["¿Qué es un cliente potencial?", "Alguien que podría comprarte", "El que más gasta", "El que se queja"],
  ["¿Qué es el servicio posventa?", "La atención después de la compra", "La venta en rebajas", "El almacén"],
  ["Si no tienes lo que pide un cliente, lo mejor es…", "Ofrecer alternativas o pedirlo", "Decir que no y ya", "Mandarle a otra tienda"],
  ["¿Qué es una objeción en una venta?", "Una duda o pega del cliente", "Un descuento", "Un error de caja"],

  // ---------- marketing y comercio digital ----------
  ["¿Qué es el marketing?", "Conocer al cliente y darle lo que necesita", "Solo hacer anuncios", "Vender a cualquier precio"],
  ["Las 4 P del marketing son producto, precio, distribución y…", "Promoción", "Personal", "Paciencia"],
  ["¿Qué es un influencer en marketing?", "Alguien que influye en decisiones de compra", "Un tipo de anuncio", "Un vendedor de tienda"],
  ["¿Qué es el e-commerce?", "El comercio por internet", "Un comercio ecológico", "Una tienda de móviles"],
  ["¿Qué es un marketplace?", "Una web donde venden muchas tiendas", "Un mercado de barrio", "Una red social"],
  ["¿Qué significa omnicanal?", "Vender y atender por todos los canales a la vez", "Tener muchas tiendas", "Hacer muchos anuncios"],
  ["Recoger en tienda lo comprado online se llama…", "Click & collect", "Drop shipping", "Outlet"],
  ["¿Qué es un outlet?", "Tienda con producto de otras temporadas más barato", "Una tienda online", "Un almacén cerrado"],
  ["El logo de una marca forma parte de su…", "Identidad visual", "Contabilidad", "Logística"],
  ["¿Qué es una promoción?", "Una acción para animar la compra", "Un ascenso", "Un tipo de factura"],
  ["Una reseña de cliente en internet…", "Influye mucho en otros clientes", "No le importa a nadie", "Solo la ve la tienda"],
  ["¿Qué es el branding?", "Construir la imagen de una marca", "Poner etiquetas de precio", "Hacer inventario"],
  ["Un producto de marca blanca es…", "El de la propia cadena de tiendas", "Uno de color blanco", "Uno sin envase"],
  ["¿Qué es una campaña de marketing?", "Acciones planificadas para un objetivo", "Un anuncio suelto", "Una oferta de empleo"],
  ["El packaging de un producto sirve para…", "Protegerlo y venderlo", "Solo protegerlo", "Pesar más"]
];
