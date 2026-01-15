import type { AppProps } from 'next/app';
import Head from 'next/head';

function MyApp({ Component, pageProps }: AppProps) {
    return (
        <>
            <Head>
                <title>Startup E-commerce</title>
            </Head>
            <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
                <header style={{ marginBottom: '20px', borderBottom: '1px solid #ccc' }}>
                    <h1>My Store</h1>
                    <nav>
                        <a href="/" style={{ marginRight: '10px' }}>Home</a>
                        <a href="/checkout">Checkout</a>
                    </nav>
                </header>
                <Component {...pageProps} />
            </div>
        </>
    );
}

export default MyApp;
