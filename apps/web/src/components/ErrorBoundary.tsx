import { Component, type ReactNode } from 'react';
type Props = { children: ReactNode };
type State = { hasError: boolean };
export class ErrorBoundary extends Component<Props, State> {
  override state: State = { hasError: false };
  static getDerivedStateFromError(): State { return { hasError: true }; }
  override render() {
    if (this.state.hasError) return <main className="fatal-screen">
      <p className="eyebrow">Pixel</p><h1>No pudimos abrir este espacio.</h1>
      <p>Recarga la página para volver a intentarlo.</p>
      <button className="reload-button" onClick={() => window.location.reload()}>Recargar</button>
    </main>;
    return this.props.children;
  }
}
