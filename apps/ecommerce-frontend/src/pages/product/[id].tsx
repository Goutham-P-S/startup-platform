import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { api } from '../../services/api';

interface Product {
    id: string;
    name: string;
    price: string;
    description: string;
}

export default function ProductDetail() {
    const router = useRouter();
    const { id } = router.query;
    const [product, setProduct] = useState<Product | null>(null);

    useEffect(() => {
        if (id) {
            // In a real app we'd have a specific GET /products/:id endpoint.
            // For this demo, let's just fetch all and filter or assume backend supports it.
            // Let's implement client-side filter for simplicity if backend doesn't show detail route in my previous step.
            // Wait, I didn't implement GET /products/:id in backend. 
            // Startups are small, fetching all is fine for MVP or I can add it.
            // I'll stick to fetching list and finding it for MVP strictness or add logic.
            api.get('/products').then(res => {
                const found = res.data.find((p: Product) => p.id === id);
                setProduct(found || null);
            });
        }
    }, [id]);

    const addToCart = () => {
        // Simple alert for demo
        alert(`Added ${product?.name} to cart!`);
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        cart.push({ ...product, quantity: 1 });
        localStorage.setItem('cart', JSON.stringify(cart));
    };

    if (!product) return <div>Loading...</div>;

    return (
        <div>
            <h2>{product.name}</h2>
            <p>{product.description}</p>
            <p>${product.price}</p>
            <button onClick={addToCart} style={{ padding: '10px 20px', background: 'blue', color: 'white' }}>
                Add to Cart
            </button>
        </div>
    );
}
