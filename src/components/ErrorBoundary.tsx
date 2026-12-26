import { Component, type ErrorInfo, type ReactNode } from 'react';
import { WHATSAPP_PHONE } from '../utils/format';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[KINETIX Pro ErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F4F3EF] px-6 text-center text-[#141414]">
        <p className="font-mono text-xs font-bold tracking-[0.14em] text-[#EA580C] uppercase">
          KINETIX RD
        </p>
        <h1 className="kx-display mt-3 text-3xl sm:text-4xl">Algo salió mal al cargar la tienda</h1>
        <p className="mt-3 max-w-md text-sm text-[#5E5B56]">
          Recarga la página para restaurar tu bolsa o escríbenos directo por WhatsApp.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="h-11 rounded-full bg-[#EA580C] px-6 text-xs font-bold text-white uppercase"
          >
            Recargar tienda
          </button>
          <a
            href={`https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
              'Hola KINETIX, necesito ayuda para hacer un pedido.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center rounded-full border border-[#141414] px-6 text-xs font-bold text-[#141414] uppercase"
          >
            Pedir por WhatsApp
          </a>
        </div>
      </div>
    );
  }
}
