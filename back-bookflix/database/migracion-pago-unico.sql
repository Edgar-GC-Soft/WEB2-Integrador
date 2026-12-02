
-- Ejecuta una vez en una base existente para guardar las órdenes de pago único.
UPDATE suscripciones SET estado = 'expirada' WHERE estado = 'cancelada';

ALTER TABLE suscripciones
  MODIFY estado ENUM('pendiente','activa','pago_fallido','expirada') NOT NULL DEFAULT 'pendiente';

ALTER TABLE suscripciones
  CHANGE paypal_subscription_id paypal_order_id VARCHAR(100) NOT NULL;

ALTER TABLE suscripciones DROP COLUMN fecha_proxima_renovacion;

DROP TABLE IF EXISTS eventos_webhook;
