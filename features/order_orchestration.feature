# language: es
Característica: Orquestación de Pedidos Event-Driven en NestJS y Renderizado Next.js

  Escenario: Generación de Pedido e Ingesta de Evento Canonical
    Dado que se envía un Payload JSON de Shopify a NestJS
    Cuando el adaptador de integración normaliza el evento a "CanonicalOrderCreated"
    Entonces el Command Bus de NestJS debe procesar la instrucción de forma idempotente
    Y Next.js App Router debe recibir la actualización mediante Server-Sent Events (SSE)
    Y la vista de Next.js debe actualizar la línea de tiempo transaccional en tiempo real

  Escenario: Rechazo de un pedido sin productos
    Dado que un comprador prepara un pedido sin productos
    Cuando el comprador confirma el pedido
    Entonces el pedido se rechaza con el mensaje "El pedido no tiene productos"
