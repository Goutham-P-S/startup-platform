import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useRouter } from 'next/router';

export default function Checkout() {
    const router = useRouter();
    const [cart, setCart] = useState<any[]>([]);
    const [customer, setCustomer] = useState('');

    useEffect(() => {
        const saved = localStorage.getItem('cart');
        if (saved) setCart(JSON.parse(saved));
    }, []);

    const handleCheckout = async () => {
        if (cart.length === 0) return;

        const total = cart.reduce((sum, item) => sum + (Number(item.price) * item.quantity), 0);

        try {
            await api.post('/orders', {
                customer,
                total,
                items: cart.map(i => ({
                    productId: i.id,
                    quantity: i.quantity,
                    price: i.price
                }))
            });
            alert('Order placed successfully!');
            localStorage.removeItem('cart');
            router.push('/');
        } catch (err) {
            console.error(err);
            alert('Failed to place order');
        }
    };

    return (
        <div>
            <h2>Checkout</h2>
            {cart.map((item, idx) => (
                <div key={idx}>
                    {item.name} - ${item.price}
                </div>
            ))}
            <div style={{ marginTop: '20px' }}>
                <input
                    placeholder="Customer Name"
                    value={customer}
                    onChange={e => setCustomer(e.target.value)}
                    style={{ padding: '5px' }}
                />
                <button onClick={handleCheckout} style={{ marginLeft: '10px', padding: '5px 10px' }}>
                    Place Order
                </button>
            </div>
        </div>
    );
}
