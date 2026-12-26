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
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F3EF] px-6 text-center text-[#171615]">
        <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
          Algo salió mal al cargar la tienda
        </h1>
        <p className="mt-3 max-w-md text-base text-[#5B564F]">
          Recarga la página para restaurar tu bolsa o escríbenos directo por WhatsApp.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="h-11 rounded-[3px] bg-[#9E1F28] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#7E171F]"
          >
            Recargar tienda
          </button>
          <a
            href={`https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
              'Hola KINETIX, necesito ayuda para hacer un pedido.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center rounded-[3px] border border-[#171615] px-6 text-sm font-semibold text-[#171615]"
          >
            Pedir por WhatsApp
          </a>
        </div>
      </div>
    );
  }
}
