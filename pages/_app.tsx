import '../styles/globals.css'
import '../styles/cyan-theme.css'
import type { AppProps } from 'next/app'
import Head from 'next/head'

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <title>Luxury Hotel - Experience Beyond Imagination</title>
        <meta name="description" content="Experience luxury beyond imagination at our premium hotel. Book your perfect stay with world-class amenities and exceptional service." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
        <meta property="og:title" content="Luxury Hotel - Experience Beyond Imagination" />
        <meta property="og:description" content="Experience luxury beyond imagination at our premium hotel." />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>
      <Component {...pageProps} />
    </>
  )
}