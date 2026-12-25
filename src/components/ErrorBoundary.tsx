import React from 'react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Terjadi gangguan tak terduga.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-[#fff5c8] to-[#ffe6ef]">
          <div className="max-w-md w-full cicim-card rounded-3xl p-8 text-center">
            <p className="text-4xl mb-3">🥺</p>
            <h1 className="font-display text-2xl text-berry mb-2">
              Oops, ada sedikit gangguan!
            </h1>
            <p className="text-sm text-cocoa-soft mb-5 leading-relaxed">
              Jangan khawatir ya, coba muat ulang halaman ini. Kalau masih muncul,
              kabari admin TOKO CICIM lewat WhatsApp!
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] px-6 py-2.5 rounded-full bg-berry text-white font-bold text-sm shadow-md hover:bg-sakura-deep transition-colors cursor-pointer"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
