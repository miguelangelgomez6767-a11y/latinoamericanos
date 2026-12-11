import os
import unittest
from unittest.mock import MagicMock, patch

os.environ.setdefault("DATABASE_URL", "postgresql://user:password@localhost/test")
os.environ.setdefault("SECRET_KEY", "test-secret-key")

from app.core.config import settings
from app.models.models import Pago, Pedido
from app.routers.payments import _payment_state, _sync_wompi_payment


class PaymentStateTests(unittest.TestCase):
    def test_maps_wompi_states(self):
        cases = {
            "APPROVED": "aprobada",
            "DECLINED": "rechazada",
            "VOIDED": "cancelada",
            "ERROR": "rechazada",
            "PENDING": "pendiente",
        }
        for wompi_state, expected in cases.items():
            with self.subTest(wompi_state=wompi_state):
                self.assertEqual(_payment_state(wompi_state), expected)


class PaymentSyncTests(unittest.TestCase):
    @patch("app.routers.payments.urlopen")
    def test_updates_pending_payment_from_wompi(self, mocked_urlopen):
        response = MagicMock()
        response.__enter__.return_value = response
        response.read.return_value = (
            b'{"data":[{"id":"txn-test","status":"APPROVED"}]}'
        )
        mocked_urlopen.return_value = response

        payment = Pago(referencia="LAT-1-test", estado="pendiente")
        payment.pedido = Pedido(total=25000, estado="pendiente")
        db = MagicMock()

        with patch.object(settings, "WOMPI_PUBLIC_KEY", "pub_test_key"):
            _sync_wompi_payment(payment, db)

        self.assertEqual(payment.estado, "aprobada")
        self.assertEqual(payment.transaccion_id, "txn-test")
        self.assertEqual(payment.pedido.estado, "confirmado")
        db.commit.assert_called_once()

    @patch("app.routers.payments.urlopen")
    def test_does_not_call_wompi_for_finished_payment(self, mocked_urlopen):
        payment = Pago(referencia="LAT-1-test", estado="aprobada")
        payment.pedido = Pedido(total=25000, estado="confirmado")

        _sync_wompi_payment(payment, MagicMock())

        mocked_urlopen.assert_not_called()


if __name__ == "__main__":
    unittest.main()
