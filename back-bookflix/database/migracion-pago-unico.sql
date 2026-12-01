-- Migracion: de suscripcion recurrente a pago unico (PayPal Orders v2).
-- Ejecutar una sola vez sobre una base de datos que ya existe.

-- 1. Las suscripciones canceladas pasan a expiradas antes de quitar 'cancelada' del ENUM
UPDATE suscripciones SET estado = 'expirada' WHERE estado = 'cancelada';

ALTER TABLE suscripciones
  MODIFY estado ENUM('pendiente','activa','pago_fallido','expirada') NOT NULL DEFAULT 'pendiente';

-- 2. La columna guarda el ID de la orden de PayPal
ALTER TABLE suscripciones
  CHANGE paypal_subscription_id paypal_order_id VARCHAR(100) NOT NULL;

-- 3. Ya no hay renovacion automatica
ALTER TABLE suscripciones DROP COLUMN fecha_proxima_renovacion;

-- 4. Ya no se usan webhooks
DROP TABLE IF EXISTS eventos_webhook;
