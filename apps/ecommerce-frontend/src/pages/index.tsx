import { useEffect, useState } from 'react';
import { api } from '../services/api';
import Link from 'next/link';

interface Product {
    id: string;
    name: string;
    price: string;
    description: string;
}

export default function Home() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/products')
            .then(res => {
                setProducts(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    if (loading) return <div>Loading products...</div>;

    return (
        <main>
            <h2>Products</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px' }}>
                {products.map(p => (
                    <div key={p.id} style={{ border: '1px solid #ddd', padding: '10px', borderRadius: '4px' }}>
                        <h3>{p.name}</h3>
                        <p>{p.description}</p>
                        <p style={{ fontWeight: 'bold' }}>${p.price}</p>
                        <Link href={`/product/${p.id}`}>View Details</Link>
                    </div>
                ))}
            </div>
        </main>
    );
}
