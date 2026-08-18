import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../utils/format';

const WHATSAPP_NUMBER = '911234567890';
const ORDER_EMAIL = 'orders@trendcart.example';

function buildOrderSummary(cartLines, totalPrice, customer) {
  const lines = cartLines
    .map(
      (l) =>
        `• ${l.product.name} × ${l.qty} = ${formatINR(
          l.product.price * l.qty
        )}`
    )
    .join('\n');

  return `New order from ${customer.name} (${customer.contact})

${lines}

Total: ${formatINR(totalPrice)}

Delivery details:
Address: ${customer.address}
Landmark: ${customer.landmark}
City: ${customer.city}
State: ${customer.state}
Pincode: ${customer.pincode}
Alternate number: ${customer.alternateNumber || 'Not provided'}`;
}

function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
}

export default function CheckoutModal({ show, onClose }) {
  const {
    user,
    createOrder,
    createRazorpayOrder,
    verifyRazorpayPayment,
  } = useAuth();

  const { cartLines, totalPrice, clearCart } = useCart();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [contact, setContact] = useState('');

  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [alternateNumber, setAlternateNumber] = useState('');

  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (show) {
      setName(user?.name || '');
      setContact(user?.identifier || '');

      setAddress('');
      setLandmark('');
      setCity('');
      setState('');
      setPincode('');
      setAlternateNumber('');
    }
  }, [show, user]);

  if (!show) return null;

  const customer = {
    name,
    contact,
    address,
    landmark,
    city,
    state,
    pincode,
    alternateNumber,
  };

  const canSubmit =
    name.trim() &&
    contact.trim() &&
    address.trim() &&
    landmark.trim() &&
    city.trim() &&
    state.trim() &&
    pincode.trim() &&
    cartLines.length > 0;

  const handleWhatsAppOrder = () => {
    if (!canSubmit) return;

    const text = encodeURIComponent(
      buildOrderSummary(cartLines, totalPrice, customer)
    );

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`,
      '_blank',
      'noopener'
    );

    showToast('Order details opened in WhatsApp');
  };

  const handleEmailOrder = () => {
    if (!canSubmit) return;

    const subject = encodeURIComponent(`TrendCart order — ${name}`);

    const body = encodeURIComponent(
      buildOrderSummary(cartLines, totalPrice, customer)
    );

    window.location.href = `mailto:${ORDER_EMAIL}?subject=${subject}&body=${body}`;
  };

  const handlePay = async () => {
    if (!canSubmit) return;

    setPlacing(true);

    try {
      const items = cartLines.map(({ product, qty }) => ({
        productId: product.id,
        qty,
      }));

      // IMPORTANT:
      // createOrder ko ab delivery object pass kiya ja raha hai.
      const { order } = await createOrder(items, {
        address,
        landmark,
        city,
        state,
        pincode,
        alternateNumber,
      });

      const payment = await createRazorpayOrder(order.id);

      if (payment.demo) {
        showToast(
          'Backend connected — demo payment successful 🎉',
          'success'
        );

        clearCart();
        onClose();
        return;
      }

      const loaded = await loadRazorpay();

      if (!loaded) {
        throw new Error('Razorpay Checkout could not be loaded.');
      }

      await new Promise((resolve, reject) => {
        const rzp = new window.Razorpay({
          key: payment.keyId,
          amount: payment.amount,
          currency: payment.currency,
          name: 'TrendCart',
          description: `Order ${order.id}`,
          order_id: payment.razorpayOrderId,

          prefill: {
            name,
            email: contact.includes('@') ? contact : '',
            contact: /^\d{10}$/.test(contact) ? contact : '',
          },

          handler: async (response) => {
            try {
              await verifyRazorpayPayment({
                orderId: order.id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });

              showToast(
                'Payment successful — order placed 🎉',
                'success'
              );

              clearCart();
              onClose();
              resolve();
            } catch (err) {
              reject(err);
            }
          },

          modal: {
            ondismiss: () =>
              reject(new Error('Payment cancelled.')),
          },

          theme: {
            color: '#111111',
          },
        });

        rzp.open();
      });
    } catch (err) {
      showToast(
        err.message || 'Could not place the order',
        'error'
      );
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="tc-modal-backdrop" onClick={onClose}>
      <div
        className="tc-modal tc-modal--wide"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="tc-modal__close"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>

        <h2 className="tc-modal__title">Checkout</h2>

        <div className="tc-checkout">
          <form
            className="tc-form"
            onSubmit={(e) => {
              e.preventDefault();
              handlePay();
            }}
          >
            <label className="tc-field">
              <span>Full name</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </label>

            <label className="tc-field">
              <span>Mobile number / email</span>
              <input
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                required
              />
            </label>

            <label className="tc-field">
              <span>Delivery address</span>
              <textarea
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House no., street, area"
                required
              />
            </label>

            <label className="tc-field">
              <span>Landmark</span>
              <input
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="Near school, temple, mall etc."
                required
              />
            </label>

            <label className="tc-field">
              <span>City</span>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
              />
            </label>

            <label className="tc-field">
              <span>State</span>
              <input
                value={state}
                onChange={(e) => setState(e.target.value)}
                required
              />
            </label>

            <label className="tc-field">
              <span>Pincode</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) =>
                  setPincode(e.target.value.replace(/\D/g, ''))
                }
                required
              />
            </label>

            <label className="tc-field">
              <span>Alternate mobile number (optional)</span>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={alternateNumber}
                onChange={(e) =>
                  setAlternateNumber(
                    e.target.value.replace(/\D/g, '')
                  )
                }
                placeholder="10-digit mobile number"
              />
            </label>

            <button
              type="submit"
              className="btn tc-btn tc-btn--primary w-100"
              disabled={!canSubmit || placing}
            >
              {placing
                ? 'Processing…'
                : `Pay ${formatINR(totalPrice)} with Razorpay`}
            </button>

            <p className="tc-modal__demo-note">
              For local testing, if Razorpay keys are empty, the backend
              uses demo payment mode.
            </p>
          </form>

          <div className="tc-checkout__divider">
            <span>or book directly with</span>
          </div>

          <div className="tc-checkout__alt">
            <button
              type="button"
              className="btn tc-btn tc-btn--whatsapp"
              onClick={handleWhatsAppOrder}
              disabled={!canSubmit}
            >
              💬 Order via WhatsApp
            </button>

            <button
              type="button"
              className="btn tc-btn tc-btn--outline"
              onClick={handleEmailOrder}
              disabled={!canSubmit}
            >
              ✉️ Order via Email
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}